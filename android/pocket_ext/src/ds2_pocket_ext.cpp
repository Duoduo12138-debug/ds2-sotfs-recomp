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
#include <jni.h>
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
