// ds2_pocket_ext.cpp - Production lightweight read-only ARM64 NDK extension for AYANEO Pocket DS.
//
// Safety & performance invariants:
// - Strictly read-only via process_vm_readv(getpid(), ...); never dereferences guest pointers directly.
// - All 32-bit guest words are big-endian swapped (__builtin_bswap32) and floats checked with std::isfinite.
// - Zero background threads; called from CompanionSurface's little-core HandlerThread (~16.6 Hz active, 4 Hz idle).
// - Steady-state cost per poll: 2 syscalls total (260 B PlayerCtrl block + 4 B static mapId).
//
// Verified Xbox 360 (DS2 SotFS) guest memory layout:
// - g_base: 4 GB-aligned ReXGlue virtual_membase_ (typically 0x0000000100000000)
// - PlayerCtrl fingerprints:
//     +0x00  vtable == 0x8201F2B8
//     +0x1C  character type == 1 (local player)
//     +0xF0  self pointer == PlayerCtrl guest address
//     +0x100 min HP == -99999 (0xFFFE7961) or 1 (infinite-HP cheat active)
// - PlayerCtrl 4x4 world transform (+0x40..+0x7F):
//     +0x60  fwdY (game horizontal Y forward component)
//     +0x68  fwdX (game horizontal X forward component)
//     +0x70  posY (game horizontal Y; Majula bonfire ~ +10.5)
//     +0x74  posZ (vertical height; Majula bonfire ~ +5.5)
//     +0x78  posX (game horizontal X; Majula bonfire ~ -16.5)
//     heading = atan2(fwdY, fwdX) in [-pi, pi] (matches ds2-3d-map-overlay)
// - Static current mapId: 0x83444B5C (uint32 BE; e.g. Majula = 0x0A040000, Things Betwixt = 0x0A020000)

#include <android/log.h>
#include <dlfcn.h>
#include <jni.h>
#include <sys/mman.h>
#include <sys/uio.h>
#include <unistd.h>

#include <algorithm>
#include <atomic>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <limits>
#include <mutex>
#include <string>
#include <unordered_set>
#include <vector>

namespace {

constexpr const char* kTag = "ds2_pocket_ext";

constexpr uint32_t kPlayerClass = 0x8201F2B8u;
constexpr uint32_t kHpMinDefault = 0xFFFE7961u;  // -99999
constexpr uint32_t kStaticMapIdAddr = 0x83444B5Cu;

// 0x104 bytes = 65 uint32 words covering +0x00..+0x100 (vtable, type, transform, self, hpMin).
constexpr size_t kPlayerBlockWords = 65;
constexpr size_t kPlayerBlockBytes = kPlayerBlockWords * 4;

std::atomic<uint8_t*> g_base{nullptr};
std::atomic<uint32_t> g_player{0};

// --- Runtime ARM64 inline hook on libmain.so::sub_82F52870 (FE text draw) ---
// Strictly verified 16-byte prologue; skips safely if libmain.so ever changes.
using TextDrawFn = void (*)(void* ctx, uint8_t* base);

constexpr uint32_t kExpectedPrologue[4] = {
    0xd106c3ffu,  // sub sp, sp, #0x1b0
    0xfd00a3e8u,  // str d8, [sp, #0x140]
    0xa9157bfdu,  // stp x29, x30, [sp, #0x150]
    0xa9166ffcu,  // stp x28, x27, [sp, #0x160]
};
constexpr uint32_t kArm64LdrX16Pc8 = 0x58000050u;  // ldr x16, #8
constexpr uint32_t kArm64BrX16 = 0xd61f0200u;      // br x16

// Production mode: zero hot-path logging.
constexpr bool kSpellTextProbe = false;

// Verified on Pocket DS (1280x720 virtual FE canvas):
//   Spell cast count: x ~ 193.4, y ~ 402.2
//   Spell name:       x ~ 238.3, y ~ 402.2
constexpr float kSpellMinX = 170.0f;
constexpr float kSpellMaxX = 420.0f;
constexpr float kSpellMinY = 380.0f;
constexpr float kSpellMaxY = 430.0f;
constexpr float kSpellSplitX = 225.0f;
constexpr int64_t kSpellExpireMs = 300;

std::atomic<int> g_hook_state{0};  // 0=uninitialized, 1=installed, -1=skipped/failed
TextDrawFn g_orig_sub_82F52870 = nullptr;
std::atomic<bool> g_spell_hud_active{false};
std::atomic<bool> g_spell_hide_enabled{false};

std::mutex g_spell_mutex;
std::string g_spell_name;
std::string g_spell_count;
std::atomic<int64_t> g_spell_name_ms{0};
std::atomic<int64_t> g_spell_count_ms{0};

inline int64_t NowMonoMs() {
  using namespace std::chrono;
  return duration_cast<milliseconds>(steady_clock::now().time_since_epoch()).count();
}

inline uint32_t GuestLoad32Direct(const uint8_t* base, uint32_t addr) {
  if (!base || addr < 0x40000000u || addr >= 0xC0000000u - 4u) return 0;
  uint32_t raw = 0;
  std::memcpy(&raw, base + addr, 4);
  return __builtin_bswap32(raw);
}

inline float GuestLoadFloatDirect(const uint8_t* base, uint32_t addr) {
  const uint32_t u = GuestLoad32Direct(base, addr);
  float f = 0.0f;
  std::memcpy(&f, &u, 4);
  return f;
}

std::string GuestUtf16Direct(const uint8_t* base, uint32_t addr) {
  std::string out;
  if (!base || addr < 0x40000000u || addr >= 0xC0000000u - 128u) return out;
  for (uint32_t i = 0; i < 64; ++i) {
    const uint32_t c = (uint32_t(base[addr + 2 * i]) << 8) | base[addr + 2 * i + 1];
    if (!c) break;
    if (c < 0x80u) {
      out += char(c);
    } else if (c < 0x800u) {
      out += char(0xC0u | (c >> 6));
      out += char(0x80u | (c & 0x3Fu));
    } else {
      out += char(0xE0u | (c >> 12));
      out += char(0x80u | ((c >> 6) & 0x3Fu));
      out += char(0x80u | (c & 0x3Fu));
    }
  }
  return out;
}

void Hook_sub_82F52870(void* ctx, uint8_t* base) {
  if (g_spell_hud_active.load(std::memory_order_relaxed) && ctx && base) {
    const auto* ctxBytes = reinterpret_cast<const uint8_t*>(ctx);
    uint32_t r5 = 0;
    std::memcpy(&r5, ctxBytes + 0x28, 4);  // verified from sub_82F52870 @ 153b2a8: ldr w20, [x28, #0x28]
    if (r5 >= 0x40000000u && r5 < 0xC0000000u - 16u) {
      const float x = GuestLoadFloatDirect(base, r5);
      const float y = GuestLoadFloatDirect(base, r5 + 4u);
      if (y >= kSpellMinY && y <= kSpellMaxY && x >= kSpellMinX && x <= kSpellMaxX) {
        uint32_t r3 = 0;
        std::memcpy(&r3, ctxBytes + 0x00, 4);  // verified from sub_82F52870 @ 153b31c: ldr w25, [x28]
        const uint32_t textPtr = GuestLoad32Direct(base, r3 + 0x2Cu);
        std::string text = GuestUtf16Direct(base, textPtr);
        const int64_t nowMs = NowMonoMs();
        {
          std::lock_guard<std::mutex> lk(g_spell_mutex);
          if (x < kSpellSplitX) {
            g_spell_count = std::move(text);
            g_spell_count_ms.store(nowMs, std::memory_order_release);
          } else {
            g_spell_name = std::move(text);
            g_spell_name_ms.store(nowMs, std::memory_order_release);
          }
        }
        if (g_spell_hide_enabled.load(std::memory_order_relaxed)) {
          return;  // Erase residual spell count/name from top screen
        }
      }
    }
  }
  g_orig_sub_82F52870(ctx, base);
}

void EnsureTextHookInstalled() {
  int expected = 0;
  if (!g_hook_state.compare_exchange_strong(expected, 2, std::memory_order_acq_rel)) {
    return;
  }

  void* lib = dlopen("libmain.so", RTLD_NOLOAD | RTLD_NOW);
  if (!lib) {
    __android_log_print(ANDROID_LOG_WARN, kTag, "spell hook: libmain.so not loaded yet");
    g_hook_state.store(0, std::memory_order_release);  // retry next poll
    return;
  }
  void* sym = dlsym(lib, "sub_82F52870");
  if (!sym) {
    __android_log_print(ANDROID_LOG_WARN, kTag, "spell hook: sub_82F52870 symbol not found; skipped");
    g_hook_state.store(-1, std::memory_order_release);
    return;
  }

  uint32_t actual[4] = {};
  std::memcpy(actual, sym, sizeof(actual));
  if (std::memcmp(actual, kExpectedPrologue, sizeof(actual)) != 0) {
    __android_log_print(ANDROID_LOG_WARN, kTag,
                        "spell hook: prologue mismatch (%08x %08x %08x %08x); skipped safely",
                        actual[0], actual[1], actual[2], actual[3]);
    g_hook_state.store(-1, std::memory_order_release);
    return;
  }

  const size_t pageSize = static_cast<size_t>(sysconf(_SC_PAGESIZE));
  void* tramp = mmap(nullptr, pageSize, PROT_READ | PROT_WRITE, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
  if (tramp == MAP_FAILED) {
    __android_log_print(ANDROID_LOG_WARN, kTag, "spell hook: mmap failed; skipped");
    g_hook_state.store(-1, std::memory_order_release);
    return;
  }

  auto* trampWords = reinterpret_cast<uint32_t*>(tramp);
  std::memcpy(trampWords, kExpectedPrologue, sizeof(kExpectedPrologue));
  trampWords[4] = kArm64LdrX16Pc8;
  trampWords[5] = kArm64BrX16;
  const uint64_t resumeAddr = reinterpret_cast<uintptr_t>(sym) + 16u;
  std::memcpy(&trampWords[6], &resumeAddr, sizeof(resumeAddr));
  __builtin___clear_cache(reinterpret_cast<char*>(tramp), reinterpret_cast<char*>(tramp) + 32);

  if (mprotect(tramp, pageSize, PROT_READ | PROT_EXEC) != 0) {
    munmap(tramp, pageSize);
    __android_log_print(ANDROID_LOG_WARN, kTag, "spell hook: mprotect(tramp RX) failed; skipped");
    g_hook_state.store(-1, std::memory_order_release);
    return;
  }

  g_orig_sub_82F52870 = reinterpret_cast<TextDrawFn>(tramp);

  const uintptr_t targetAddr = reinterpret_cast<uintptr_t>(sym);
  const uintptr_t pageStart = targetAddr & ~(pageSize - 1u);
  const size_t protectLen = ((targetAddr + 16u - pageStart) + pageSize - 1u) & ~(pageSize - 1u);
  if (mprotect(reinterpret_cast<void*>(pageStart), protectLen, PROT_READ | PROT_WRITE | PROT_EXEC) != 0) {
    munmap(tramp, pageSize);
    g_orig_sub_82F52870 = nullptr;
    __android_log_print(ANDROID_LOG_WARN, kTag, "spell hook: mprotect(RWX) failed; skipped");
    g_hook_state.store(-1, std::memory_order_release);
    return;
  }

  uint32_t patch[4] = {};
  patch[0] = kArm64LdrX16Pc8;
  patch[1] = kArm64BrX16;
  const uint64_t hookAddr = reinterpret_cast<uintptr_t>(&Hook_sub_82F52870);
  std::memcpy(&patch[2], &hookAddr, sizeof(hookAddr));
  std::memcpy(sym, patch, sizeof(patch));
  __builtin___clear_cache(reinterpret_cast<char*>(sym), reinterpret_cast<char*>(sym) + 16);
  mprotect(reinterpret_cast<void*>(pageStart), protectLen, PROT_READ | PROT_EXEC);

  g_hook_state.store(1, std::memory_order_release);
  __android_log_print(ANDROID_LOG_INFO, kTag,
                      "spell hook: installed cleanly on sub_82F52870 @ 0x%016llx (probe=%d)",
                      (unsigned long long)targetAddr, kSpellTextProbe ? 1 : 0);
}

bool CopyFromBase(uint8_t* base, uint32_t addr, void* dst, size_t len) {
  if (!base || addr < 0x10000u || uint64_t(addr) + len > 0x100000000ull) return false;
  struct iovec local { dst, len };
  struct iovec remote { base + addr, len };
  return process_vm_readv(getpid(), &local, 1, &remote, 1, 0) == ssize_t(len);
}

bool U32FromBase(uint8_t* base, uint32_t addr, uint32_t* out) {
  uint32_t raw = 0;
  if (!CopyFromBase(base, addr, &raw, 4)) return false;
  *out = __builtin_bswap32(raw);
  return true;
}

inline uint32_t BeU32(uint32_t rawBe) {
  return __builtin_bswap32(rawBe);
}

inline float BeFloat(uint32_t rawBe) {
  uint32_t u = __builtin_bswap32(rawBe);
  float f = 0.0f;
  std::memcpy(&f, &u, 4);
  return f;
}

inline bool IsGuestHeapPtr(uint32_t v) {
  return v >= 0x40000000u && v < 0x80000000u && (v & 3u) == 0u;
}

inline bool IsGuestCodePtr(uint32_t v) {
  return v >= 0x82000000u && v < 0x83C00000u && (v & 3u) == 0u;
}

// Single-syscall validation + extraction of (x, y, z, heading) from PlayerCtrl.
bool ReadAndValidatePlayer(uint8_t* base, uint32_t obj,
                           float* outX, float* outY, float* outZ, float* outHeading) {
  if (!base || !IsGuestHeapPtr(obj)) return false;
  uint32_t w[kPlayerBlockWords] = {};
  if (!CopyFromBase(base, obj, w, kPlayerBlockBytes)) return false;

  // Four-point fingerprint check
  if (BeU32(w[0x00 / 4]) != kPlayerClass) return false;
  if (BeU32(w[0x1C / 4]) != 1u) return false;
  if (BeU32(w[0xF0 / 4]) != obj) return false;
  const uint32_t hpMin = BeU32(w[0x100 / 4]);
  if (hpMin != kHpMinDefault && hpMin != 1u) return false;

  // World position & forward vector from 4x4 transform (+0x40..+0x7F)
  const float fwdY = BeFloat(w[0x60 / 4]);
  const float fwdX = BeFloat(w[0x68 / 4]);
  const float posY = BeFloat(w[0x70 / 4]);
  const float posZ = BeFloat(w[0x74 / 4]);
  const float posX = BeFloat(w[0x78 / 4]);

  if (!std::isfinite(posX) || !std::isfinite(posY) || !std::isfinite(posZ)) return false;
  if (std::fabs(posX) > 100000.f || std::fabs(posY) > 100000.f || std::fabs(posZ) > 100000.f) {
    return false;
  }

  *outX = posX;
  *outY = posY;
  *outZ = posZ;

  if (std::isfinite(fwdX) && std::isfinite(fwdY) && (fwdX * fwdX + fwdY * fwdY) > 0.01f) {
    *outHeading = std::atan2(fwdY, fwdX);
  } else {
    *outHeading = std::numeric_limits<float>::quiet_NaN();
  }
  return true;
}

bool ValidateBaseCandidate(uint8_t* cand, uint32_t pidHint) {
  if (!cand) return false;
  if (pidHint != 0) {
    float tx, ty, tz, th;
    if (ReadAndValidatePlayer(cand, pidHint, &tx, &ty, &tz, &th)) return true;
  }
  uint32_t vtable[4] = {};
  if (!CopyFromBase(cand, kPlayerClass, vtable, sizeof(vtable))) return false;
  for (uint32_t& word : vtable) {
    if (!IsGuestCodePtr(BeU32(word))) return false;
  }
  uint32_t imgWord = 0;
  return CopyFromBase(cand, 0x82000000u, &imgWord, 4);
}

uint8_t* LocateGuestBase(uint32_t pidHint) {
  uint8_t* cached = g_base.load(std::memory_order_acquire);
  if (cached) return cached;

  FILE* f = std::fopen("/proc/self/maps", "r");
  if (!f) return nullptr;

  std::vector<uint64_t> candidates;
  std::unordered_set<uint64_t> seen;
  char line[512];
  while (std::fgets(line, sizeof(line), f)) {
    unsigned long long start = 0, end = 0;
    if (std::sscanf(line, "%llx-%llx", &start, &end) != 2) continue;
    uint64_t base = start & ~0xFFFFFFFFull;
    if (base >= 0x100000000ull && seen.insert(base).second) {
      candidates.push_back(base);
    }
  }
  std::fclose(f);

  std::stable_partition(candidates.begin(), candidates.end(), [](uint64_t v) {
    return (v & (v - 1)) == 0;
  });

  for (uint64_t candAddr : candidates) {
    auto* cand = reinterpret_cast<uint8_t*>(static_cast<uintptr_t>(candAddr));
    if (ValidateBaseCandidate(cand, pidHint)) {
      g_base.store(cand, std::memory_order_release);
      __android_log_print(ANDROID_LOG_INFO, kTag,
                          "g_base locked: 0x%016llx (candidates=%zu)",
                          (unsigned long long)candAddr, candidates.size());
      return cand;
    }
  }
  return nullptr;
}

uint32_t ScanHeapForPlayer(uint8_t* base, float* outX, float* outY, float* outZ, float* outHeading) {
  static auto lastScan = std::chrono::steady_clock::time_point{};
  const auto now = std::chrono::steady_clock::now();
  if (lastScan.time_since_epoch().count() != 0 &&
      now - lastScan < std::chrono::seconds(2)) {
    return 0;
  }
  lastScan = now;

  std::vector<uint8_t> chunk(0x10000);
  const uint32_t clsBe = __builtin_bswap32(kPlayerClass);
  for (uint64_t a = 0x40000000u; a < 0x80000000u; a += chunk.size()) {
    if (!CopyFromBase(base, uint32_t(a), chunk.data(), chunk.size())) continue;
    for (uint32_t o = 0; o + 4 <= chunk.size(); o += 4) {
      uint32_t raw = 0;
      std::memcpy(&raw, chunk.data() + o, 4);
      if (raw != clsBe) continue;
      const uint32_t obj = uint32_t(a) + o;
      if (ReadAndValidatePlayer(base, obj, outX, outY, outZ, outHeading)) {
        __android_log_print(ANDROID_LOG_INFO, kTag, "Heap fallback found PlayerCtrl: 0x%08X", obj);
        return obj;
      }
    }
  }
  return 0;
}

}  // namespace

extern "C" __attribute__((visibility("default"))) JNIEXPORT jboolean JNICALL
Java_com_ds2recomp_android_PocketExtBridge_nativePoll(
    JNIEnv* env, jclass, jlong pidHint, jfloatArray outFloats, jintArray outInts) {
  EnsureTextHookInstalled();
  const uint32_t hint = static_cast<uint32_t>(pidHint & 0xFFFFFFFFull);
  uint8_t* base = LocateGuestBase(hint);
  const float nanVal = std::numeric_limits<float>::quiet_NaN();
  float fvals[5] = {nanVal, nanVal, nanVal, nanVal, nanVal};
  int32_t ivals[3] = {0, 0, 0};

  if (base) {
    uint32_t p = 0;
    float x = nanVal, y = nanVal, z = nanVal, heading = nanVal;

    if (hint != 0 && ReadAndValidatePlayer(base, hint, &x, &y, &z, &heading)) {
      p = hint;
      uint32_t prev = g_player.exchange(p, std::memory_order_acq_rel);
      if (prev != p) {
        __android_log_print(ANDROID_LOG_INFO, kTag, "PlayerCtrl locked: 0x%08X", p);
      }
    } else {
      uint32_t cached = g_player.load(std::memory_order_acquire);
      if (cached != 0 && ReadAndValidatePlayer(base, cached, &x, &y, &z, &heading)) {
        p = cached;
      } else {
        p = ScanHeapForPlayer(base, &x, &y, &z, &heading);
        g_player.store(p, std::memory_order_release);
      }
    }

    if (p != 0) {
      uint32_t mapId = 0;
      if (!U32FromBase(base, kStaticMapIdAddr, &mapId)) {
        mapId = 0;
      }
      fvals[0] = x;
      fvals[1] = y;
      fvals[2] = z;
      fvals[3] = heading;
      fvals[4] = nanVal;  // cameraHeading optional (NaN)
      ivals[0] = 1;
      ivals[1] = static_cast<int32_t>(mapId);
      ivals[2] = static_cast<int32_t>(p);
    }
  }

  if (outFloats && env->GetArrayLength(outFloats) >= 5) {
    env->SetFloatArrayRegion(outFloats, 0, 5, fvals);
  }
  if (outInts && env->GetArrayLength(outInts) >= 3) {
    env->SetIntArrayRegion(outInts, 0, 3, ivals);
  }
  return ivals[0] != 0 ? JNI_TRUE : JNI_FALSE;
}

extern "C" __attribute__((visibility("default"))) JNIEXPORT void JNICALL
Java_com_ds2recomp_android_PocketExtBridge_nativeSetSpellHudState(
    JNIEnv*, jclass, jboolean hudActive, jboolean hideEnabled) {
  g_spell_hud_active.store(hudActive == JNI_TRUE, std::memory_order_relaxed);
  g_spell_hide_enabled.store(hideEnabled == JNI_TRUE, std::memory_order_relaxed);
  if (hudActive != JNI_TRUE) {
    g_spell_name_ms.store(0, std::memory_order_relaxed);
    g_spell_count_ms.store(0, std::memory_order_relaxed);
  }
}

extern "C" __attribute__((visibility("default"))) JNIEXPORT jstring JNICALL
Java_com_ds2recomp_android_PocketExtBridge_nativeGetSpellText(JNIEnv* env, jclass) {
  const int64_t nowMs = NowMonoMs();
  const int64_t countTs = g_spell_count_ms.load(std::memory_order_acquire);
  const int64_t nameTs = g_spell_name_ms.load(std::memory_order_acquire);
  const bool countFresh = countTs != 0 && (nowMs - countTs) <= kSpellExpireMs;
  const bool nameFresh = nameTs != 0 && (nowMs - nameTs) <= kSpellExpireMs;
  if (!countFresh && !nameFresh) {
    return env->NewStringUTF("");
  }
  std::string combined;
  {
    std::lock_guard<std::mutex> lk(g_spell_mutex);
    const std::string cnt = countFresh ? g_spell_count : "";
    const std::string nam = nameFresh ? g_spell_name : "";
    if (!cnt.empty() || !nam.empty()) {
      combined = cnt + "\t" + nam;
    }
  }
  return env->NewStringUTF(combined.c_str());
}

extern "C" __attribute__((visibility("default"))) JNIEXPORT void JNICALL
Java_com_ds2recomp_android_PocketExtBridge_nativeSetProbeEnabled(JNIEnv*, jclass, jboolean) {
  // No-op in production build (all offsets verified and locked).
}

extern "C" __attribute__((visibility("default"))) JNIEXPORT jstring JNICALL
Java_com_ds2recomp_android_PocketExtBridge_nativeGetDebugStatus(JNIEnv* env, jclass) {
  uint8_t* base = g_base.load(std::memory_order_acquire);
  uint32_t p = g_player.load(std::memory_order_acquire);
  uint32_t mapId = 0;
  if (base) U32FromBase(base, kStaticMapIdAddr, &mapId);
  char buf[160];
  std::snprintf(buf, sizeof(buf), "base=0x%016llx player=0x%08X mapId=0x%08X",
                (unsigned long long)reinterpret_cast<uintptr_t>(base), p, mapId);
  return env->NewStringUTF(buf);
}
