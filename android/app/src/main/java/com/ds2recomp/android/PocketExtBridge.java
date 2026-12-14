package com.ds2recomp.android;

import android.util.Log;

import java.util.HashMap;
import java.util.Map;

/**
 * Lightweight JNI bridge to libds2_pocket_ext.so.
 * Provides lock-free, read-only snapshots of player world coordinates, heading,
 * optional camera heading, and current DS2 mapId.
 */
final class PocketExtBridge {
    private static final String TAG = "ds2_pocket_ext";

    static final class Snapshot {
        boolean valid;
        int mapId;
        int playerAddr;
        float x = Float.NaN;
        float y = Float.NaN;
        float z = Float.NaN;
        float heading = Float.NaN;
        float cameraHeading = Float.NaN;
        long updatedMs;

        void reset() {
            valid = false;
            mapId = 0;
            playerAddr = 0;
            x = Float.NaN;
            y = Float.NaN;
            z = Float.NaN;
            heading = Float.NaN;
            cameraHeading = Float.NaN;
        }

        void copyFrom(Snapshot src) {
            this.valid = src.valid;
            this.mapId = src.mapId;
            this.playerAddr = src.playerAddr;
            this.x = src.x;
            this.y = src.y;
            this.z = src.z;
            this.heading = src.heading;
            this.cameraHeading = src.cameraHeading;
            this.updatedMs = src.updatedMs;
        }
    }

    private static volatile boolean loaded;
    private static final Map<Integer, String> MAP_NAMES_ZH = new HashMap<>();

    static {
        MAP_NAMES_ZH.put(167903232, "一线天森林");
        MAP_NAMES_ZH.put(168034304, "如蜜");
        MAP_NAMES_ZH.put(168427520, "巨人陨落之森");
        MAP_NAMES_ZH.put(169803776, "海德巨火塔 / 青教圣堂");
        MAP_NAMES_ZH.put(168951808, "密港");
        MAP_NAMES_ZH.put(168820736, "遗忘囚笼 / 罪人塔 / 月亮钟楼");
        MAP_NAMES_ZH.put(169279488, "狩猎森林 / 不死人刑场");
        MAP_NAMES_ZH.put(168886272, "流油谷 / 堆土塔");
        MAP_NAMES_ZH.put(170000384, "圣人墓地");
        MAP_NAMES_ZH.put(169410560, "废渊 / 黑溪谷");
        MAP_NAMES_ZH.put(169672704, "虚影森林（入口）");
        MAP_NAMES_ZH.put(169869312, "虚影森林 / 冬之庙");
        MAP_NAMES_ZH.put(169934848, "法洛斯门径");
        MAP_NAMES_ZH.put(168689664, "辉石镇盖多勒");
        MAP_NAMES_ZH.put(169017344, "熔铁城 / 太阳钟楼");
        MAP_NAMES_ZH.put(336920576, "王城多兰古雷格 / 渴望王座");
        MAP_NAMES_ZH.put(336265216, "阿玛纳祭坛");
        MAP_NAMES_ZH.put(337117184, "不死灵庙");
        MAP_NAMES_ZH.put(168755200, "安第尔之馆");
        MAP_NAMES_ZH.put(169541632, "龙之巢穴 / 龙祭坛");
        MAP_NAMES_ZH.put(671285248, "远古暗穴");
        MAP_NAMES_ZH.put(336199680, "巨人记忆");
        MAP_NAMES_ZH.put(841351168, "国王的回忆");
        MAP_NAMES_ZH.put(841154560, "圣壁之都萨尔瓦");
        MAP_NAMES_ZH.put(841220096, "黑雾之塔");
        MAP_NAMES_ZH.put(841285632, "冰冻的埃斯·洛耶斯");

        try {
            System.loadLibrary("ds2_pocket_ext");
            loaded = true;
            Log.i(TAG, "libds2_pocket_ext.so loaded successfully");
        } catch (UnsatisfiedLinkError e) {
            loaded = false;
            Log.e(TAG, "Failed to load libds2_pocket_ext.so", e);
        }
    }

    private PocketExtBridge() {}

    static boolean isLoaded() {
        return loaded;
    }

    static String mapNameZh(int mapId) {
        if (mapId == 0) return "未知区域";
        String name = MAP_NAMES_ZH.get(mapId);
        return name != null ? name : String.format(java.util.Locale.US, "未知区域 (0x%08X)", mapId);
    }

    static boolean poll(long pidHint, float[] tmpFloats, int[] tmpInts, Snapshot out) {
        if (!loaded) {
            out.reset();
            return false;
        }
        try {
            boolean ok = nativePoll(pidHint, tmpFloats, tmpInts);
            out.valid = ok && tmpInts[0] != 0;
            out.mapId = tmpInts[1];
            out.playerAddr = tmpInts[2];
            out.x = tmpFloats[0];
            out.y = tmpFloats[1];
            out.z = tmpFloats[2];
            out.heading = tmpFloats[3];
            out.cameraHeading = tmpFloats[4];
            out.updatedMs = android.os.SystemClock.uptimeMillis();
            return out.valid;
        } catch (Throwable t) {
            Log.w(TAG, "nativePoll failed", t);
            out.reset();
            return false;
        }
    }

    static void setSpellHudState(boolean hudActive, boolean hideEnabled) {
        if (!loaded) return;
        try {
            nativeSetSpellHudState(hudActive, hideEnabled);
        } catch (Throwable ignored) {
        }
    }

    static String getSpellText() {
        if (!loaded) return "";
        try {
            String s = nativeGetSpellText();
            return s != null ? s : "";
        } catch (Throwable ignored) {
            return "";
        }
    }

    static void setProbeEnabled(boolean enabled) {
        if (!loaded) return;
        try {
            nativeSetProbeEnabled(enabled);
        } catch (Throwable ignored) {
        }
    }

    static String getDebugStatus() {
        if (!loaded) return "not_loaded";
        try {
            return nativeGetDebugStatus();
        } catch (Throwable t) {
            return "error:" + t.getMessage();
        }
    }

    private static native boolean nativePoll(long pidHint, float[] outFloats, int[] outInts);
    private static native void nativeSetSpellHudState(boolean hudActive, boolean hideEnabled);
    private static native String nativeGetSpellText();
    private static native void nativeSetProbeEnabled(boolean enabled);
    private static native String nativeGetDebugStatus();
}
