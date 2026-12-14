package com.ds2recomp.android;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Typeface;
import android.os.SystemClock;
import android.view.MotionEvent;
import android.view.View;

import java.util.Locale;

/**
 * Phase 2 live telemetry & tracking radar view for the bottom-left 700x624 map slot (Layer 1).
 * Displays live player world position (X, Y, Z), heading arrow, movement trail, and DS2 mapId
 * fed lock-free from libds2_pocket_ext.so. Preserves single-finger pan, pinch-to-zoom, and
 * double-tap recenter without ever taking window focus from the main display.
 */
final class CompanionMapPlaceholderView extends View {
    private static final int BG_COLOR = Color.rgb(16, 14, 12);
    private static final int GRID_MINOR = Color.rgb(38, 33, 26);
    private static final int GRID_MAJOR = Color.rgb(68, 57, 40);
    private static final int AXIS_COLOR = Color.rgb(104, 86, 56);
    private static final int TEXT_GOLD = Color.rgb(228, 210, 166);
    private static final int TEXT_DIM = Color.rgb(166, 152, 124);
    private static final int STATUS_OK = Color.rgb(122, 206, 142);
    private static final int STATUS_WAIT = Color.rgb(198, 154, 86);
    private static final int ARROW_FILL = Color.rgb(218, 62, 50);
    private static final int ARROW_STROKE = Color.rgb(240, 214, 156);
    private static final int CAM_CONE = Color.argb(65, 224, 200, 132);
    private static final int HUD_BG = Color.argb(196, 14, 12, 10);
    private static final int HUD_BORDER = Color.rgb(86, 74, 54);

    private static final float BASE_PX_PER_METER = 10.0f;
    private static final int MAX_TRAIL = 140;

    private final Paint gridMinorPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint gridMajorPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint axisPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint titlePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint infoPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint dimPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint hudBgPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint hudBorderPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint arrowFillPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint arrowStrokePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint trailPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint camPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Path arrowPath = new Path();

    // Live telemetry state (UI thread only)
    private boolean valid;
    private int mapId;
    private float worldX, worldY, worldZ;
    private float heading = Float.NaN;
    private float cameraHeading = Float.NaN;

    // Ring buffer for movement trail in world coordinates
    private final float[] trailX = new float[MAX_TRAIL];
    private final float[] trailY = new float[MAX_TRAIL];
    private int trailCount;
    private int trailHead;
    private float lastTrailX = Float.NaN;
    private float lastTrailY = Float.NaN;

    // View transform (pan offset in screen px relative to player center, zoom scale)
    private float zoom = 1.0f;
    private float panX = 0f;
    private float panY = 0f;

    // Touch state
    private int activePointerId = MotionEvent.INVALID_POINTER_ID;
    private float lastTouchX, lastTouchY;
    private boolean pinching;
    private float pinchStartDist;
    private float pinchStartZoom = 1.0f;
    private long lastTapMs;

    CompanionMapPlaceholderView(Context context) {
        super(context);
        setFocusable(false);
        setFocusableInTouchMode(false);
        setClickable(true);

        gridMinorPaint.setColor(GRID_MINOR);
        gridMinorPaint.setStrokeWidth(1f);

        gridMajorPaint.setColor(GRID_MAJOR);
        gridMajorPaint.setStrokeWidth(1.5f);

        axisPaint.setColor(AXIS_COLOR);
        axisPaint.setStrokeWidth(2f);

        titlePaint.setColor(TEXT_GOLD);
        titlePaint.setTypeface(Typeface.SERIF);
        titlePaint.setTextSize(19f);
        titlePaint.setTextAlign(Paint.Align.LEFT);

        infoPaint.setColor(TEXT_GOLD);
        infoPaint.setTypeface(Typeface.MONOSPACE);
        infoPaint.setTextSize(15.5f);
        infoPaint.setTextAlign(Paint.Align.LEFT);

        dimPaint.setColor(TEXT_DIM);
        dimPaint.setTypeface(Typeface.SERIF);
        dimPaint.setTextSize(14f);
        dimPaint.setTextAlign(Paint.Align.LEFT);

        hudBgPaint.setColor(HUD_BG);
        hudBgPaint.setStyle(Paint.Style.FILL);

        hudBorderPaint.setColor(HUD_BORDER);
        hudBorderPaint.setStyle(Paint.Style.STROKE);
        hudBorderPaint.setStrokeWidth(1.5f);

        arrowFillPaint.setColor(ARROW_FILL);
        arrowFillPaint.setStyle(Paint.Style.FILL);

        arrowStrokePaint.setColor(ARROW_STROKE);
        arrowStrokePaint.setStyle(Paint.Style.STROKE);
        arrowStrokePaint.setStrokeWidth(2.2f);
        arrowStrokePaint.setStrokeJoin(Paint.Join.ROUND);

        trailPaint.setStyle(Paint.Style.STROKE);
        trailPaint.setStrokeWidth(3f);
        trailPaint.setStrokeCap(Paint.Cap.ROUND);

        camPaint.setColor(CAM_CONE);
        camPaint.setStyle(Paint.Style.FILL);
    }

    void updateTelemetry(boolean valid, int mapId, float x, float y, float z,
                         float heading, float cameraHeading) {
        if (!valid) {
            if (this.valid || this.mapId != 0) {
                this.valid = false;
                this.mapId = 0;
                this.heading = Float.NaN;
                this.cameraHeading = Float.NaN;
                clearTrail();
                invalidate();
            }
            return;
        }

        boolean warped = !this.valid
            || (mapId != 0 && this.mapId != 0 && mapId != this.mapId)
            || (!Float.isNaN(lastTrailX) && Math.hypot(x - lastTrailX, y - lastTrailY) > 30.0);

        this.valid = true;
        this.mapId = mapId;
        this.worldX = x;
        this.worldY = y;
        this.worldZ = z;
        this.heading = heading;
        this.cameraHeading = cameraHeading;

        if (warped) {
            clearTrail();
            panX = 0f;
            panY = 0f;
            pushTrailPoint(x, y);
        } else if (Float.isNaN(lastTrailX) || Math.hypot(x - lastTrailX, y - lastTrailY) >= 0.35) {
            pushTrailPoint(x, y);
        }

        invalidate();
    }

    private void clearTrail() {
        trailCount = 0;
        trailHead = 0;
        lastTrailX = Float.NaN;
        lastTrailY = Float.NaN;
    }

    private void pushTrailPoint(float x, float y) {
        trailX[trailHead] = x;
        trailY[trailHead] = y;
        trailHead = (trailHead + 1) % MAX_TRAIL;
        if (trailCount < MAX_TRAIL) trailCount++;
        lastTrailX = x;
        lastTrailY = y;
    }

    @Override
    protected void onDraw(Canvas c) {
        final int w = getWidth();
        final int h = getHeight();
        if (w <= 0 || h <= 0) return;

        c.drawColor(BG_COLOR);

        final float cx = w * 0.5f + panX;
        final float cy = h * 0.5f + panY;
        final float pxPerMeter = BASE_PX_PER_METER * zoom;
        final float gridMeters = 5.0f;
        final float stepPx = Math.max(14f, gridMeters * pxPerMeter);

        final float originWorldX = valid ? worldX : 0f;
        final float originWorldY = valid ? worldY : 0f;

        // World-locked scrolling grid (every minor line = 5m, major line = 20m)
        float firstWorldX = (float) Math.floor((originWorldX - cx / pxPerMeter) / gridMeters) * gridMeters;
        float lastWorldX = originWorldX + (w - cx) / pxPerMeter + gridMeters;
        for (float wx = firstWorldX; wx <= lastWorldX; wx += gridMeters) {
            float sx = cx + (wx - originWorldX) * pxPerMeter;
            if (sx < -2f || sx > w + 2f) continue;
            int idx = Math.round(wx / gridMeters);
            Paint p = (idx == 0) ? axisPaint : (idx % 4 == 0 ? gridMajorPaint : gridMinorPaint);
            c.drawLine(sx, 0, sx, h, p);
        }

        float firstWorldY = (float) Math.floor((originWorldY - cy / pxPerMeter) / gridMeters) * gridMeters;
        float lastWorldY = originWorldY + (h - cy) / pxPerMeter + gridMeters;
        for (float wy = firstWorldY; wy <= lastWorldY; wy += gridMeters) {
            float sy = cy + (wy - originWorldY) * pxPerMeter;
            if (sy < -2f || sy > h + 2f) continue;
            int idx = Math.round(wy / gridMeters);
            Paint p = (idx == 0) ? axisPaint : (idx % 4 == 0 ? gridMajorPaint : gridMinorPaint);
            c.drawLine(0, sy, w, sy, p);
        }

        // Draw trail in world space
        if (valid && trailCount >= 2) {
            int oldest = (trailHead - trailCount + MAX_TRAIL) % MAX_TRAIL;
            float prevSx = cx + (trailX[oldest] - originWorldX) * pxPerMeter;
            float prevSy = cy + (trailY[oldest] - originWorldY) * pxPerMeter;
            for (int i = 1; i < trailCount; i++) {
                int idx = (oldest + i) % MAX_TRAIL;
                float sx = cx + (trailX[idx] - originWorldX) * pxPerMeter;
                float sy = cy + (trailY[idx] - originWorldY) * pxPerMeter;
                float frac = (float) i / (float) trailCount;
                int alpha = Math.max(25, Math.min(200, Math.round(200 * frac)));
                trailPaint.setColor(Color.argb(alpha, 212, 178, 108));
                c.drawLine(prevSx, prevSy, sx, sy, trailPaint);
                prevSx = sx;
                prevSy = sy;
            }
        }

        // Draw player marker at (cx, cy)
        if (valid) {
            if (!Float.isNaN(cameraHeading)) {
                c.save();
                c.translate(cx, cy);
                c.rotate((float) Math.toDegrees(cameraHeading));
                arrowPath.reset();
                arrowPath.moveTo(0f, 0f);
                arrowPath.lineTo(54f, -24f);
                arrowPath.lineTo(54f, 24f);
                arrowPath.close();
                c.drawPath(arrowPath, camPaint);
                c.restore();
            }

            if (!Float.isNaN(heading)) {
                c.save();
                c.translate(cx, cy);
                // Heading = atan2(fwdY, fwdX): 0 rad points along +X (right), +pi/2 points along +Y (down).
                c.rotate((float) Math.toDegrees(heading));
                arrowPath.reset();
                arrowPath.moveTo(19f, 0f);
                arrowPath.lineTo(-13f, -11.5f);
                arrowPath.lineTo(-7f, 0f);
                arrowPath.lineTo(-13f, 11.5f);
                arrowPath.close();
                c.drawPath(arrowPath, arrowFillPaint);
                c.drawPath(arrowPath, arrowStrokePaint);
                c.restore();
            } else {
                c.drawCircle(cx, cy, 11f, arrowFillPaint);
                c.drawCircle(cx, cy, 11f, arrowStrokePaint);
            }
        } else {
            // Searching indicator at center
            c.drawCircle(cx, cy, 14f, arrowStrokePaint);
            c.drawCircle(cx, cy, 4f, arrowFillPaint);
        }

        // Top-left minimal telemetry HUD overlay
        drawTelemetryCard(c, w, stepPx);
    }

    private void drawTelemetryCard(Canvas c, int viewW, float stepPx) {
        final float padX = 12f;
        final float padY = 10f;
        final float cardW = Math.min(viewW - 110f, 430f);
        final float cardH = 108f;

        c.drawRoundRect(padX, padY, padX + cardW, padY + cardH, 6f, 6f, hudBgPaint);
        c.drawRoundRect(padX, padY, padX + cardW, padY + cardH, 6f, 6f, hudBorderPaint);

        float tx = padX + 12f;
        float ty = padY + 24f;

        // Line 1: Status + Area Name
        titlePaint.setColor(valid ? STATUS_OK : STATUS_WAIT);
        String statusDot = valid ? "● 已定位" : "○ 搜索中";
        c.drawText(statusDot, tx, ty, titlePaint);

        titlePaint.setColor(TEXT_GOLD);
        String areaText = valid
            ? (mapId != 0 ? PocketExtBridge.mapNameZh(mapId) : "区域待识别")
            : "等待角色进入游戏...";
        c.drawText("  " + areaText, tx + 78f, ty, titlePaint);

        // Line 2: mapId hex + dec
        ty += 24f;
        String mapIdLine = (valid && mapId != 0)
            ? String.format(Locale.US, "MapID: 0x%08X (%d)", mapId, mapId)
            : "MapID: --";
        c.drawText(mapIdLine, tx, ty, infoPaint);

        // Line 3: World coordinates X / Y / Z
        ty += 22f;
        String coordLine = valid
            ? String.format(Locale.US, "X %7.2f  Y %7.2f  Z %6.2f", worldX, worldY, worldZ)
            : "X     --   Y     --   Z    --";
        c.drawText(coordLine, tx, ty, infoPaint);

        // Line 4: Yaw + Zoom + interaction hint
        ty += 21f;
        String yawStr;
        if (valid && !Float.isNaN(heading)) {
            float deg = (float) Math.toDegrees(heading);
            yawStr = String.format(Locale.US, "Yaw %6.1f°", deg);
        } else {
            yawStr = "Yaw   --";
        }
        String camStr = (valid && !Float.isNaN(cameraHeading))
            ? String.format(Locale.US, " · Cam %.0f°", Math.toDegrees(cameraHeading))
            : "";
        String tail = String.format(Locale.US, "%s%s · %.1fx (单指拖动/双击居中)", yawStr, camStr, zoom);
        c.drawText(tail, tx, ty, dimPaint);
    }

    @Override
    public boolean onTouchEvent(MotionEvent e) {
        final int w = getWidth();
        final int h = getHeight();
        if (w <= 0 || h <= 0) return true;

        int action = e.getActionMasked();
        switch (action) {
            case MotionEvent.ACTION_DOWN: {
                long now = SystemClock.uptimeMillis();
                if (now - lastTapMs < 280) {
                    panX = 0f;
                    panY = 0f;
                    invalidate();
                }
                lastTapMs = now;
                pinching = false;
                activePointerId = e.getPointerId(0);
                lastTouchX = e.getX();
                lastTouchY = e.getY();
                return true;
            }

            case MotionEvent.ACTION_POINTER_DOWN:
                if (e.getPointerCount() >= 2) {
                    pinching = true;
                    pinchStartDist = pointerDistance(e);
                    pinchStartZoom = zoom;
                }
                return true;

            case MotionEvent.ACTION_MOVE:
                if (pinching && e.getPointerCount() >= 2) {
                    float dist = pointerDistance(e);
                    if (pinchStartDist > 10f) {
                        zoom = Math.max(0.35f, Math.min(5.0f, pinchStartZoom * (dist / pinchStartDist)));
                        invalidate();
                    }
                } else if (!pinching && activePointerId != MotionEvent.INVALID_POINTER_ID) {
                    int idx = e.findPointerIndex(activePointerId);
                    if (idx >= 0) {
                        float x = e.getX(idx);
                        float y = e.getY(idx);
                        panX += (x - lastTouchX);
                        panY += (y - lastTouchY);
                        lastTouchX = x;
                        lastTouchY = y;
                        invalidate();
                    }
                }
                return true;

            case MotionEvent.ACTION_POINTER_UP:
                if (e.getPointerCount() <= 2) {
                    pinching = false;
                    int upIndex = e.getActionIndex();
                    int remainingIndex = upIndex == 0 ? 1 : 0;
                    if (remainingIndex < e.getPointerCount()) {
                        activePointerId = e.getPointerId(remainingIndex);
                        lastTouchX = e.getX(remainingIndex);
                        lastTouchY = e.getY(remainingIndex);
                    } else {
                        activePointerId = MotionEvent.INVALID_POINTER_ID;
                    }
                }
                return true;

            case MotionEvent.ACTION_UP:
            case MotionEvent.ACTION_CANCEL:
                pinching = false;
                activePointerId = MotionEvent.INVALID_POINTER_ID;
                return true;

            default:
                return true;
        }
    }

    private static float pointerDistance(MotionEvent e) {
        float dx = e.getX(0) - e.getX(1);
        float dy = e.getY(0) - e.getY(1);
        return (float) Math.hypot(dx, dy);
    }
}
