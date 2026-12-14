package com.ds2recomp.android;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.Process;
import android.os.SystemClock;
import android.util.Log;
import android.view.SurfaceHolder;
import android.view.SurfaceView;

/**
 * The bottom screen's drawing, kept away from the game (the Lightning Returns port's measured design): its own thread,
 * pinned to the little cores (the game's threads run on the middle and prime cores), Android's hardware canvas (a
 * dozen textured quads; the bitmaps upload once). It polls the game's state every POLL_MS (POLL_IDLE_MS without a
 * player) and redraws only when what is shown changed, plus ~30 fps while a bar eases. Scene changes (no player /
 * in game) dip through dark. A tap on an effect icon names it (CompanionView.tap).
 */
final class CompanionSurface extends SurfaceView implements SurfaceHolder.Callback {
    interface OverlaySyncListener {
        void onMapSlotLayout(int left, int top, int width, int height, int fullWidth, int fullHeight);
        void onOverlayState(boolean inGame, int dimAlpha);
        void onPositionUpdated(boolean valid, int mapId, float x, float y, float z, float heading, float cameraHeading);
        void onBloodstainUpdated(boolean active, int mapId, float x, float y, float z, long souls);
        void onPauseToggleRequested();
        void onMenuRequested();
        boolean isGamePaused();
    }

    private static final String TAG = "ds2recomp";
    private static final long POLL_MS = 100;
    private static final long POLL_IDLE_MS = 250;
    private static final long POS_POLL_MS = 60;      // ~16.6 Hz on little-core thread while active
    private static final long POS_IDLE_MS = 250;     // 4 Hz while idle / no player
    private static final long FRAME_MS = 33;
    private static final long FADE_MS = 320;

    private final CompanionView renderer;
    private final OverlaySyncListener syncListener;
    private final HandlerThread thread;
    private final Handler worker;
    private final String demo;
    private final long demoStart = SystemClock.uptimeMillis();
    private final Object surfaceLock = new Object();
    private boolean hasSurface;  // under surfaceLock
    private boolean running, dirty = true, animating;  // worker thread only
    private Boolean lastInGame;
    private int lastSyncedDim = -1;
    private final int[] mapRectTmp = new int[4];
    private final float[] extFloatsTmp = new float[5];
    private final int[] extIntsTmp = new int[3];
    private final PocketExtBridge.Snapshot extSnapshot = new PocketExtBridge.Snapshot();
    private volatile boolean lastPlayerActive;
    private volatile long lastPidHint;
    private boolean lastPosValid;
    private int lastPosMapId;
    private float lastPosX = Float.NaN, lastPosY = Float.NaN, lastPosZ = Float.NaN, lastPosHeading = Float.NaN;
    // Recent position history (ring buffer) for accurate cliff-fall bloodstain placement
    private static final int HIST_SIZE = 24;
    private final long[] histTime = new long[HIST_SIZE];
    private final int[] histMap = new int[HIST_SIZE];
    private final float[] histX = new float[HIST_SIZE];
    private final float[] histY = new float[HIST_SIZE];
    private final float[] histZ = new float[HIST_SIZE];
    private int histHead, histCount;
    // Death / bloodstain tracking (worker thread only)
    private boolean wasAlive;
    private boolean deathRecorded;
    private long prevSouls = -1;
    private long lastAliveSouls = 0;
    private long lastNonZeroSouls = 0;
    private long lastNonZeroSoulsMs = 0;
    private boolean bloodstainActive;
    private long bloodstainCreatedMs;
    private int bloodstainMapId;
    private float bloodstainX, bloodstainY, bloodstainZ;
    private long bloodstainSouls;
    private long fadeStart;
    private final Paint fadePaint = new Paint();
    // A touch that may be a tap (UI thread).
    private float downX, downY;
    private long downAt;
    // Draw-time statistics for the log (every 10 s while drawing).
    private long statSince, statNanos, statMax;
    private int statFrames;

    CompanionSurface(Context context, String demo, OverlaySyncListener syncListener) {
        super(context);
        this.demo = demo;
        this.syncListener = syncListener;
        setFocusable(false);
        setFocusableInTouchMode(false);
        renderer = new CompanionView(context);
        getHolder().setFormat(PixelFormat.OPAQUE);
        getHolder().addCallback(this);
        // Normal priority, pinned to the little cores: Android's background priority also put the LR port's thread in
        // a power-limited group whose cores stayed at a low clock.
        thread = new HandlerThread("DS2 companion", Process.THREAD_PRIORITY_DEFAULT);
        thread.start();
        worker = new Handler(thread.getLooper());
        worker.post(() -> Log.i(TAG, "companion: drawing thread " + RuntimeActivity.nativeCompanionPinLittleCores()));
    }

    private final Runnable tick = new Runnable() {
        @Override
        public void run() {
            if (!running) return;
            String line = demo != null ? CompanionState.demoLine(SystemClock.uptimeMillis() - demoStart, demo)
                                       : RuntimeActivity.nativeCompanionState();
            CompanionState st = CompanionState.parse(line);
            lastPlayerActive = st.player;
            lastPidHint = st.player ? st.pid : 0L;
            boolean hideMain = CompanionScreen.hideOnMain(RuntimeActivity.renderPrefs(getContext()));
            boolean paused = syncListener != null && syncListener.isGamePaused();
            PocketExtBridge.setSpellHudState(st.player && st.hud && !paused, hideMain);
            updateBloodstainState(st);
            if (renderer.setState(st)) dirty = true;
            if (renderer.setSpellText((st.player && st.hud) ? PocketExtBridge.getSpellText() : "")) dirty = true;
            if (syncListener != null && renderer.setGamePaused(syncListener.isGamePaused())) dirty = true;
            boolean inGame = renderer.inGame();  // what is drawn: a short gap without a player keeps the HUD
            if (lastInGame == null || lastInGame != inGame) {
                if (lastInGame != null) fadeStart = SystemClock.uptimeMillis();
                lastInGame = inGame;
                dirty = true;
                notifyOverlayState(inGame, renderer.getDimAlpha());
            }
            if (!animating) frame.run();
            worker.postDelayed(this, st.player ? POLL_MS : POLL_IDLE_MS);
        }
    };

    // Eases the bars and draws; reschedules itself at FRAME_MS while anything moves or a fade runs.
    private final Runnable frame = new Runnable() {
        @Override
        public void run() {
            if (!running) {
                animating = false;
                return;
            }
            long now = SystemClock.uptimeMillis();
            boolean moving = renderer.animate(now);
            boolean fading = fadeStart != 0 && now - fadeStart < FADE_MS;
            int dimAlpha = renderer.getDimAlpha();
            if (dimAlpha != lastSyncedDim) {
                notifyOverlayState(renderer.inGame(), dimAlpha);
            }
            if (moving || fading || dirty) present(now);
            animating = moving || fading;
            if (animating) worker.postDelayed(this, FRAME_MS);
        }
    };

    // Releases a synthetic D-pad tap pulse sent from an equipment card.
    private final Runnable releasePulse = () -> RuntimeActivity.nativeSetTouchInput(0, 0, 0, 0, 0, 0, 0);

    // Redraws once a tapped icon's label has run its time (worker thread).
    private final Runnable labelExpired = () -> {
        dirty = true;
        if (running && !animating) frame.run();
    };

    @Override
    public boolean onTouchEvent(android.view.MotionEvent e) {
        switch (e.getActionMasked()) {
            case android.view.MotionEvent.ACTION_DOWN:
                downX = e.getX();
                downY = e.getY();
                downAt = SystemClock.uptimeMillis();
                return true;
            case android.view.MotionEvent.ACTION_UP: {
                float slop = 24 * getResources().getDisplayMetrics().density;
                if (Math.abs(e.getX() - downX) > slop || Math.abs(e.getY() - downY) > slop
                        || SystemClock.uptimeMillis() - downAt > 800) return true;
                final float x = e.getX(), y = e.getY();
                worker.post(() -> {
                    if (!running) return;
                    int res = renderer.tap(x, y, SystemClock.uptimeMillis());
                    if (res == 0) return;
                    if (res == CompanionView.ACTION_PAUSE) {
                        if (syncListener != null) syncListener.onPauseToggleRequested();
                    } else if (res == CompanionView.ACTION_MENU) {
                        if (syncListener != null) syncListener.onMenuRequested();
                    } else if (res > 0) {
                        worker.removeCallbacks(releasePulse);
                        RuntimeActivity.nativeSetTouchInput(res, 0, 0, 0, 0, 0, 0);
                        worker.postDelayed(releasePulse, 75);
                    } else {
                        worker.removeCallbacks(labelExpired);
                        worker.postDelayed(labelExpired, CompanionView.LABEL_MS + 50);
                    }
                    dirty = true;
                    if (!animating) frame.run();
                });
                return true;
            }
            default:
                return true;
        }
    }

    // Dedicated lightweight position poll on the same little-core worker thread (~16.6 Hz active, 4 Hz idle).
    private final Runnable posTick = new Runnable() {
        @Override
        public void run() {
            if (!running) return;
            boolean active = lastPlayerActive;
            if (demo == null) {
                if (!active) {
                    if (lastPosValid) {
                        lastPosValid = false;
                        lastPosMapId = 0;
                        if (syncListener != null) {
                            syncListener.onPositionUpdated(false, 0, Float.NaN, Float.NaN, Float.NaN, Float.NaN, Float.NaN);
                        }
                    }
                } else {
                    boolean ok = PocketExtBridge.poll(lastPidHint, extFloatsTmp, extIntsTmp, extSnapshot);
                    if (ok && extSnapshot.mapId != 0 && Float.isFinite(extSnapshot.x)
                            && Float.isFinite(extSnapshot.y) && Float.isFinite(extSnapshot.z)) {
                        histTime[histHead] = SystemClock.uptimeMillis();
                        histMap[histHead] = extSnapshot.mapId;
                        histX[histHead] = extSnapshot.x;
                        histY[histHead] = extSnapshot.y;
                        histZ[histHead] = extSnapshot.z;
                        histHead = (histHead + 1) % HIST_SIZE;
                        if (histCount < HIST_SIZE) histCount++;
                    }
                    boolean changed = ok != lastPosValid || extSnapshot.mapId != lastPosMapId
                        || diffExceeds(extSnapshot.x, lastPosX, 0.005f)
                        || diffExceeds(extSnapshot.y, lastPosY, 0.005f)
                        || diffExceeds(extSnapshot.z, lastPosZ, 0.005f)
                        || diffExceeds(extSnapshot.heading, lastPosHeading, 0.005f);
                    if (changed) {
                        lastPosValid = ok;
                        lastPosMapId = extSnapshot.mapId;
                        lastPosX = extSnapshot.x;
                        lastPosY = extSnapshot.y;
                        lastPosZ = extSnapshot.z;
                        lastPosHeading = extSnapshot.heading;
                        if (syncListener != null) {
                            syncListener.onPositionUpdated(ok, extSnapshot.mapId,
                                extSnapshot.x, extSnapshot.y, extSnapshot.z,
                                extSnapshot.heading, extSnapshot.cameraHeading);
                        }
                    }
                }
            }
            worker.postDelayed(this, active ? POS_POLL_MS : POS_IDLE_MS);
        }
    };

    private void updateBloodstainState(CompanionState st) {
        if (demo != null || !st.player) return;
        long now = SystemClock.uptimeMillis();
        if (st.hp > 0) {
            if (st.souls >= 0) {
                if (bloodstainActive && (now - bloodstainCreatedMs) > 6000L
                        && lastPosValid && lastPosMapId == bloodstainMapId
                        && Float.isFinite(lastPosX) && Float.isFinite(lastPosY) && Float.isFinite(lastPosZ)) {
                    float dx = lastPosX - bloodstainX;
                    float dy = lastPosY - bloodstainY;
                    float dz = lastPosZ - bloodstainZ;
                    float distSq = dx * dx + dy * dy + dz * dz;
                    boolean recoveredSouls = prevSouls >= 0 && bloodstainSouls > 0
                        && (st.souls - prevSouls) >= Math.max(1L, bloodstainSouls - 10L)
                        && distSq <= 7.0f * 7.0f;
                    boolean touchedZero = bloodstainSouls == 0 && distSq <= 2.5f * 2.5f;
                    if (recoveredSouls || touchedZero) {
                        Log.i(TAG, "bloodstain: recovered (" + bloodstainSouls + " souls)");
                        bloodstainActive = false;
                        bloodstainSouls = 0;
                        if (syncListener != null) {
                            syncListener.onBloodstainUpdated(false, 0, 0f, 0f, 0f, 0L);
                        }
                    }
                }
                prevSouls = st.souls;
                lastAliveSouls = st.souls;
                if (st.souls > 0) {
                    lastNonZeroSouls = st.souls;
                    lastNonZeroSoulsMs = now;
                }
            }
            wasAlive = true;
            deathRecorded = false;
        } else if (wasAlive && !deathRecorded) {
            deathRecorded = true;
            wasAlive = false;
            int dropMap = 0;
            float dropX = Float.NaN, dropY = Float.NaN, dropZ = Float.NaN;
            if (lastPosValid && lastPosMapId != 0 && Float.isFinite(lastPosX)
                    && Float.isFinite(lastPosY) && Float.isFinite(lastPosZ)) {
                dropMap = lastPosMapId;
                dropX = lastPosX;
                dropY = lastPosY;
                dropZ = lastPosZ;
            } else if (histCount > 0) {
                int latest = (histHead - 1 + HIST_SIZE) % HIST_SIZE;
                if (now - histTime[latest] <= 5000L && histMap[latest] != 0) {
                    dropMap = histMap[latest];
                    dropX = histX[latest];
                    dropY = histY[latest];
                    dropZ = histZ[latest];
                }
            }
            if (dropMap != 0 && Float.isFinite(dropX) && Float.isFinite(dropY) && Float.isFinite(dropZ)) {
                // If player died from a fall (vertical Z dropped > 4.5 units in last ~1.8s),
                // place bloodstain at the last pre-fall ground position.
                float refZ = dropZ;
                for (int i = 0; i < histCount; i++) {
                    int idx = (histHead - 1 - i + HIST_SIZE) % HIST_SIZE;
                    if (now - histTime[idx] > 1800L) break;
                    if (histMap[idx] == dropMap && (histZ[idx] - refZ) > 4.5f) {
                        dropX = histX[idx];
                        dropY = histY[idx];
                        dropZ = histZ[idx];
                    }
                }
                long dropped = lastAliveSouls;
                if (dropped <= 0 && (now - lastNonZeroSoulsMs) <= 4000L) {
                    dropped = lastNonZeroSouls;
                }
                bloodstainActive = true;
                bloodstainCreatedMs = now;
                bloodstainMapId = dropMap;
                bloodstainX = dropX;
                bloodstainY = dropY;
                bloodstainZ = dropZ;
                bloodstainSouls = Math.max(0L, dropped);
                Log.i(TAG, String.format(java.util.Locale.US,
                    "bloodstain: dropped %d souls at map=%d (%.1f, %.1f, %.1f)",
                    bloodstainSouls, bloodstainMapId, bloodstainX, bloodstainY, bloodstainZ));
                if (syncListener != null) {
                    syncListener.onBloodstainUpdated(true, bloodstainMapId,
                        bloodstainX, bloodstainY, bloodstainZ, bloodstainSouls);
                }
            } else {
                Log.w(TAG, "bloodstain: player died but no valid position available");
            }
        }
    }

    private static boolean diffExceeds(float a, float b, float eps) {
        if (Float.isNaN(a) && Float.isNaN(b)) return false;
        if (Float.isNaN(a) || Float.isNaN(b)) return true;
        return Math.abs(a - b) > eps;
    }

    void start() {
        worker.post(() -> {
            running = true;
            worker.removeCallbacks(tick);
            worker.removeCallbacks(posTick);
            worker.post(tick);
            worker.post(posTick);
        });
    }

    /** Stops drawing and ends the thread (the Presentation is going away). */
    void stop() {
        PocketExtBridge.setSpellHudState(false, false);
        worker.post(() -> running = false);
        thread.quitSafely();
    }

    private void present(long now) {
        if (renderer.getWidth() <= 0 || renderer.getHeight() <= 0) return;
        float t = fadeStart == 0 ? 1f : Math.min(1f, (now - fadeStart) / (float) FADE_MS);
        synchronized (surfaceLock) {
            if (!hasSurface) return;
            Canvas c = null;
            try {
                c = getHolder().getSurface().lockHardwareCanvas();
                long t0 = System.nanoTime();
                renderer.draw(c);
                if (t < 1f) {
                    float k = 1f - t * t * (3 - 2 * t);
                    fadePaint.setColor(Color.argb(Math.round(230 * k), 0, 0, 0));
                    c.drawRect(0, 0, renderer.getWidth(), renderer.getHeight(), fadePaint);
                } else {
                    fadeStart = 0;
                }
                dirty = false;
                stat(System.nanoTime() - t0, now);
            } catch (RuntimeException e) {
                Log.w(TAG, "companion: draw failed", e);
            } finally {
                if (c != null) {
                    try {
                        getHolder().getSurface().unlockCanvasAndPost(c);
                    } catch (RuntimeException ignored) {
                    }
                }
            }
        }
    }

    /** Recording time per frame (the GPU work follows asynchronously), logged every 10 s while drawing. */
    private void stat(long nanos, long nowMs) {
        statNanos += nanos;
        statMax = Math.max(statMax, nanos);
        statFrames++;
        if (statSince == 0) statSince = nowMs;
        if (nowMs - statSince >= 10000) {
            Log.i(TAG, String.format(java.util.Locale.US, "companion: %d frames in %.1f s, record avg %.2f ms, max %.2f ms (%s)",
                statFrames, (nowMs - statSince) / 1000f, statNanos / 1e6 / statFrames, statMax / 1e6,
                renderer.inGame() ? "game" : "idle"));
            statSince = nowMs;
            statNanos = statMax = 0;
            statFrames = 0;
        }
    }

    @Override
    public void surfaceCreated(SurfaceHolder holder) {
        synchronized (surfaceLock) {
            hasSurface = true;
        }
    }

    private void notifyOverlayState(boolean inGame, int dimAlpha) {
        lastSyncedDim = dimAlpha;
        if (syncListener != null) {
            syncListener.onOverlayState(inGame, dimAlpha);
        }
    }

    @Override
    public void surfaceChanged(SurfaceHolder holder, int format, int width, int height) {
        worker.post(() -> {
            renderer.layout(width, height);
            if (syncListener != null) {
                renderer.mapSlotScreenRect(mapRectTmp);
                syncListener.onMapSlotLayout(mapRectTmp[0], mapRectTmp[1], mapRectTmp[2], mapRectTmp[3], width, height);
            }
            dirty = true;
            if (!animating) frame.run();
        });
    }

    @Override
    public void surfaceDestroyed(SurfaceHolder holder) {
        // Blocks until a draw in progress has posted: the surface must not be used after this returns.
        synchronized (surfaceLock) {
            hasSurface = false;
        }
    }
}
