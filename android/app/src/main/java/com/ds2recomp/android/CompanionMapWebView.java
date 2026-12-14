package com.ds2recomp.android;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Hardware-accelerated, 100% offline 3D map WebView for the Pocket DS companion screen.
 * Serves assets/ds2_map/* over virtual HTTPS origin https://ds2map.local/ so fetch() of
 * binary .iv models works with zero CORS issues and zero external network access.
 *
 * Strictly non-focusable so touches on the bottom screen never disturb top-screen gamepad input.
 */
final class CompanionMapWebView extends FrameLayout {
    private static final String TAG = "ds2_map_wv";
    private static final String VIRTUAL_HOST = "ds2map.local";
    private static final String ENTRY_URL = "https://" + VIRTUAL_HOST + "/overlay.html";
    private static final String ASSET_ROOT = "ds2_map";

    private static final float POS_EPS_SQ = 0.05f * 0.05f;
    private static final float ANGLE_EPS = 0.03f;

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final AssetManager assets;
    private final File pinsFile;
    private final ExecutorService pinIoExecutor = Executors.newSingleThreadExecutor();
    private final NonFocusableWebView webView;
    private final FrameLayout initialCover;
    private final TextView initialCoverText;
    private final TextView loadingPill;

    private boolean destroyed;
    private boolean pageReady;
    private boolean firstMapLoaded;
    private boolean active = true;
    private boolean fullscreen;

    // Latest telemetry snapshot (pending flush if page isn't ready yet)
    private boolean hasPendingTelemetry;
    private boolean pendingValid;
    private int pendingMapId;
    private float pendingX = Float.NaN, pendingY = Float.NaN, pendingZ = Float.NaN;
    private float pendingHeading = Float.NaN, pendingCamHeading = Float.NaN;

    // Pending bloodstain update (if page isn't ready yet)
    private boolean hasPendingBloodstain;
    private boolean pendingBloodActive;
    private int pendingBloodMapId;
    private float pendingBloodX, pendingBloodY, pendingBloodZ;
    private long pendingBloodSouls;

    // Last telemetry actually dispatched to JS (for delta thresholding)
    private boolean hasSentOnce;
    private boolean lastSentValid;
    private int lastSentMapId;
    private float lastSentX = Float.NaN, lastSentY = Float.NaN, lastSentZ = Float.NaN;
    private float lastSentHeading = Float.NaN, lastSentCamHeading = Float.NaN;

    @SuppressLint("SetJavaScriptEnabled")
    CompanionMapWebView(Context context) {
        super(context);
        this.assets = context.getAssets();
        File baseDir = context.getExternalFilesDir(null);
        if (baseDir == null) baseDir = context.getFilesDir();
        this.pinsFile = new File(new File(baseDir, "companion"), "user_pins.json");

        setFocusable(false);
        setFocusableInTouchMode(false);
        setBackgroundColor(Color.rgb(23, 19, 14));

        webView = new NonFocusableWebView(context);
        webView.setBackgroundColor(Color.rgb(23, 19, 14));
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setLongClickable(false);
        webView.setOnLongClickListener(v -> true);
        webView.setHapticFeedbackEnabled(false);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setUseWideViewPort(false);
        settings.setLoadWithOverviewMode(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setMediaPlaybackRequiresUserGesture(true);

        webView.addJavascriptInterface(new HostBridge(), "AndroidMapHost");
        webView.addJavascriptInterface(new PinStorageBridge(), "ds2NativePins");
        webView.setWebViewClient(new OfflineMapClient());
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage msg) {
                if (msg != null && msg.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                    Log.w(TAG, "JS error [" + msg.lineNumber() + "]: " + msg.message());
                }
                return true;
            }
        });

        addView(webView, new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT));

        // Initial dark cover prevents any white flash while WebView/WebGL initializes
        initialCover = new FrameLayout(context);
        initialCover.setBackgroundColor(Color.rgb(23, 19, 14));
        initialCover.setFocusable(false);
        initialCover.setClickable(false);

        initialCoverText = new TextView(context);
        initialCoverText.setText("正在展开离线暗黑地图…");
        initialCoverText.setTextColor(Color.rgb(200, 168, 107));
        initialCoverText.setTextSize(14f);
        initialCoverText.setTypeface(Typeface.SERIF);
        initialCoverText.setGravity(Gravity.CENTER);
        initialCover.addView(initialCoverText, new LayoutParams(
            LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT, Gravity.CENTER));
        addView(initialCover, new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT));

        // Subtle dark loading pill shown during map switches after first load
        loadingPill = new TextView(context);
        loadingPill.setTextColor(Color.rgb(216, 194, 148));
        loadingPill.setTextSize(12f);
        loadingPill.setTypeface(Typeface.SERIF);
        loadingPill.setPadding(20, 8, 20, 8);
        loadingPill.setFocusable(false);
        loadingPill.setClickable(false);
        GradientDrawable pillBg = new GradientDrawable();
        pillBg.setColor(Color.argb(225, 16, 14, 12));
        pillBg.setCornerRadius(6f);
        pillBg.setStroke(1, Color.rgb(140, 118, 82));
        loadingPill.setBackground(pillBg);
        loadingPill.setVisibility(View.GONE);
        LayoutParams pillLp = new LayoutParams(
            LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT, Gravity.CENTER);
        addView(loadingPill, pillLp);

        webView.loadUrl(ENTRY_URL);
    }

    /**
     * Bridges real-time player coordinates from PocketExtBridge into overlay.js
     * with delta thresholding to avoid redundant JS evaluations.
     */
    void updateTelemetry(boolean valid, int mapId, float x, float y, float z,
                         float heading, float cameraHeading) {
        if (destroyed) return;
        pendingValid = valid;
        pendingMapId = mapId;
        pendingX = x;
        pendingY = y;
        pendingZ = z;
        pendingHeading = heading;
        pendingCamHeading = cameraHeading;
        hasPendingTelemetry = true;

        if (!pageReady) return;
        flushTelemetryIfNeeded(false);
    }

    void updateBloodstain(boolean active, int mapId, float x, float y, float z, long souls) {
        if (destroyed) return;
        pendingBloodActive = active;
        pendingBloodMapId = mapId;
        pendingBloodX = x;
        pendingBloodY = y;
        pendingBloodZ = z;
        pendingBloodSouls = souls;
        hasPendingBloodstain = true;
        if (pageReady) {
            flushBloodstain();
        }
    }

    private void flushBloodstain() {
        if (destroyed || !pageReady || !hasPendingBloodstain) return;
        hasPendingBloodstain = false;
        if (!pendingBloodActive) {
            evalJs("if(window.ds2Overlay&&window.ds2Overlay.setBloodstain)window.ds2Overlay.setBloodstain(null);");
        } else {
            String js = String.format(Locale.US,
                "if(window.ds2Overlay&&window.ds2Overlay.setBloodstain)window.ds2Overlay.setBloodstain({mapId:%d,x:%s,y:%s,z:%s,souls:%d});",
                pendingBloodMapId, jsNum(pendingBloodX), jsNum(pendingBloodY), jsNum(pendingBloodZ), pendingBloodSouls);
            evalJs(js);
        }
    }

    /**
     * Pauses or resumes WebGL rendering when the map container is hidden or game is paused.
     */
    void setActive(boolean isActive) {
        if (destroyed || active == isActive) return;
        active = isActive;
        if (pageReady) {
            evalJs("if(window.ds2Overlay&&window.ds2Overlay.setPaused)window.ds2Overlay.setPaused(" + (!active) + ");");
            if (active && hasPendingTelemetry) {
                flushTelemetryIfNeeded(true);
            }
        }
    }

    void setFullscreen(boolean isFullscreen) {
        if (destroyed || fullscreen == isFullscreen) return;
        fullscreen = isFullscreen;
        if (pageReady) {
            evalJs("if(window.ds2Overlay&&window.ds2Overlay.setFullscreen)window.ds2Overlay.setFullscreen(" + fullscreen + ");");
        }
    }

    void destroyView() {
        if (destroyed) return;
        destroyed = true;
        mainHandler.removeCallbacksAndMessages(null);
        try {
            webView.stopLoading();
            webView.onPause();
            webView.removeJavascriptInterface("AndroidMapHost");
            webView.removeJavascriptInterface("ds2NativePins");
            webView.loadUrl("about:blank");
            removeAllViews();
            webView.destroy();
        } catch (Throwable t) {
            Log.w(TAG, "destroyView error", t);
        }
        pinIoExecutor.shutdown();
    }

    private void flushTelemetryIfNeeded(boolean force) {
        if (destroyed || !pageReady || !hasPendingTelemetry) return;

        if (!pendingValid) {
            if (!force && hasSentOnce && !lastSentValid) return;
            hasSentOnce = true;
            lastSentValid = false;
            lastSentMapId = 0;
            evalJs("if(window.ds2Overlay)window.ds2Overlay.setTrackingState({state:'waiting',message:'等待定位'});");
            return;
        }

        boolean shouldSend = force || !hasSentOnce || !lastSentValid || pendingMapId != lastSentMapId;
        if (!shouldSend) {
            float dx = pendingX - lastSentX;
            float dy = pendingY - lastSentY;
            float dz = pendingZ - lastSentZ;
            if (!Float.isFinite(dx) || !Float.isFinite(dy) || !Float.isFinite(dz)
                    || (dx * dx + dy * dy + dz * dz) >= POS_EPS_SQ) {
                shouldSend = true;
            } else if (angleDiffExceeds(pendingHeading, lastSentHeading, ANGLE_EPS)
                    || angleDiffExceeds(pendingCamHeading, lastSentCamHeading, ANGLE_EPS)) {
                shouldSend = true;
            }
        }
        if (!shouldSend) return;

        hasSentOnce = true;
        lastSentValid = true;
        lastSentMapId = pendingMapId;
        lastSentX = pendingX;
        lastSentY = pendingY;
        lastSentZ = pendingZ;
        lastSentHeading = pendingHeading;
        lastSentCamHeading = pendingCamHeading;

        String js = String.format(Locale.US,
            "if(window.ds2Overlay)window.ds2Overlay.updatePlayerPosition({mapId:%d,x:%s,y:%s,z:%s,heading:%s,cameraHeading:%s},false);",
            pendingMapId,
            jsNum(pendingX), jsNum(pendingY), jsNum(pendingZ),
            jsNum(pendingHeading), jsNum(pendingCamHeading));
        evalJs(js);
    }

    private static String jsNum(float v) {
        return Float.isFinite(v) ? String.format(Locale.US, "%.3f", v) : "null";
    }

    private static boolean angleDiffExceeds(float a, float b, float eps) {
        boolean aOk = Float.isFinite(a);
        boolean bOk = Float.isFinite(b);
        if (!aOk && !bOk) return false;
        if (aOk != bOk) return true;
        float diff = Math.abs(a - b) % (float) (Math.PI * 2.0);
        if (diff > Math.PI) diff = (float) (Math.PI * 2.0) - diff;
        return diff >= eps;
    }

    private void evalJs(String script) {
        if (destroyed) return;
        try {
            webView.evaluateJavascript(script, null);
        } catch (Throwable t) {
            Log.w(TAG, "evaluateJavascript failed", t);
        }
    }

    private final class HostBridge {
        @JavascriptInterface
        public void onReady() {
            mainHandler.post(() -> {
                if (destroyed) return;
                pageReady = true;
                evalJs("if(window.ds2Overlay&&window.ds2Overlay.setPaused)window.ds2Overlay.setPaused(" + (!active) + ");");
                evalJs("if(window.ds2Overlay&&window.ds2Overlay.setFullscreen)window.ds2Overlay.setFullscreen(" + fullscreen + ");");
                flushTelemetryIfNeeded(true);
                flushBloodstain();
            });
        }

        @JavascriptInterface
        public void onMapLoading(String label) {
            mainHandler.post(() -> {
                if (destroyed) return;
                String text = (label != null && !label.isEmpty())
                    ? ("正在载入 " + label + "…")
                    : "正在载入 3D 地形…";
                if (!firstMapLoaded) {
                    initialCoverText.setText(text);
                    initialCover.setVisibility(View.VISIBLE);
                } else {
                    loadingPill.setText(text);
                    loadingPill.setVisibility(View.VISIBLE);
                }
            });
        }

        @JavascriptInterface
        public void onMapLoaded(String label) {
            mainHandler.post(() -> {
                if (destroyed) return;
                firstMapLoaded = true;
                loadingPill.setVisibility(View.GONE);
                if (initialCover.getVisibility() == View.VISIBLE) {
                    initialCover.animate()
                        .alpha(0f)
                        .setDuration(220)
                        .withEndAction(() -> {
                            initialCover.setVisibility(View.GONE);
                            initialCover.setAlpha(1f);
                        })
                        .start();
                }
            });
        }

        @JavascriptInterface
        public void onMapError(String msg) {
            Log.w(TAG, "Map error: " + msg);
            mainHandler.post(() -> {
                if (destroyed) return;
                loadingPill.setVisibility(View.GONE);
                if (!firstMapLoaded) {
                    initialCoverText.setText("地图加载失败：" + msg);
                }
            });
        }
    }

    /**
     * Minimal file-backed pin persistence alongside game saves at
     * /sdcard/Android/data/com.ds2recomp.android/files/companion/user_pins.json.
     */
    private final class PinStorageBridge {
        @JavascriptInterface
        public String loadPinsJson() {
            try {
                if (!pinsFile.exists() || !pinsFile.isFile()) return "[]";
                long len = pinsFile.length();
                if (len <= 0 || len > 2 * 1024 * 1024) return "[]";
                byte[] buf = new byte[(int) len];
                try (FileInputStream fis = new FileInputStream(pinsFile)) {
                    int read = 0;
                    while (read < buf.length) {
                        int n = fis.read(buf, read, buf.length - read);
                        if (n < 0) break;
                        read += n;
                    }
                    return new String(buf, 0, read, StandardCharsets.UTF_8);
                }
            } catch (Throwable t) {
                Log.w(TAG, "loadPinsJson failed", t);
                return "[]";
            }
        }

        @JavascriptInterface
        public void savePinsJson(final String json) {
            final String payload = (json != null && !json.isEmpty()) ? json : "[]";
            if (pinIoExecutor.isShutdown()) return;
            try {
                pinIoExecutor.execute(() -> {
                    try {
                        File dir = pinsFile.getParentFile();
                        if (dir != null && !dir.exists()) {
                            //noinspection ResultOfMethodCallIgnored
                            dir.mkdirs();
                        }
                        File tmp = new File(pinsFile.getParentFile(), "user_pins.json.tmp");
                        try (FileOutputStream fos = new FileOutputStream(tmp)) {
                            fos.write(payload.getBytes(StandardCharsets.UTF_8));
                            fos.getFD().sync();
                        }
                        if (!tmp.renameTo(pinsFile)) {
                            try (FileOutputStream fos = new FileOutputStream(pinsFile)) {
                                fos.write(payload.getBytes(StandardCharsets.UTF_8));
                            }
                            //noinspection ResultOfMethodCallIgnored
                            tmp.delete();
                        }
                    } catch (Throwable t) {
                        Log.w(TAG, "savePinsJson failed", t);
                    }
                });
            } catch (Throwable t) {
                Log.w(TAG, "savePinsJson submit failed", t);
            }
        }
    }

    private final class OfflineMapClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request != null ? request.getUrl() : null;
            if (uri == null) return blockedResponse();
            String host = uri.getHost();
            if (!VIRTUAL_HOST.equalsIgnoreCase(host)) {
                Log.w(TAG, "Blocked external request: " + uri);
                return blockedResponse();
            }
            String path = uri.getPath();
            if (path == null || path.isEmpty() || "/".equals(path)) {
                path = "/overlay.html";
            }
            if (path.startsWith("/")) {
                path = path.substring(1);
            }
            if (path.contains("..")) {
                return blockedResponse();
            }
            String assetPath = ASSET_ROOT + "/" + path;
            try {
                InputStream stream = assets.open(assetPath);
                String mime = mimeTypeFor(path);
                String encoding = isTextMime(mime) ? "utf-8" : null;
                Map<String, String> headers = new HashMap<>();
                headers.put("Access-Control-Allow-Origin", "https://" + VIRTUAL_HOST);
                headers.put("Cache-Control", "no-store");
                return new WebResourceResponse(mime, encoding, 200, "OK", headers, stream);
            } catch (IOException e) {
                Log.w(TAG, "Asset not found: " + assetPath);
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                    null, new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            super.onPageFinished(view, url);
            if (!destroyed && !pageReady) {
                pageReady = true;
                evalJs("if(window.ds2Overlay&&window.ds2Overlay.setPaused)window.ds2Overlay.setPaused(" + (!active) + ");");
                evalJs("if(window.ds2Overlay&&window.ds2Overlay.setFullscreen)window.ds2Overlay.setFullscreen(" + fullscreen + ");");
                flushTelemetryIfNeeded(true);
                flushBloodstain();
            }
        }

        private WebResourceResponse blockedResponse() {
            return new WebResourceResponse("text/plain", "utf-8", 403, "Blocked",
                null, new ByteArrayInputStream(new byte[0]));
        }

        private String mimeTypeFor(String path) {
            String lower = path.toLowerCase(Locale.US);
            if (lower.endsWith(".html") || lower.endsWith(".htm")) return "text/html";
            if (lower.endsWith(".css")) return "text/css";
            if (lower.endsWith(".js")) return "application/javascript";
            if (lower.endsWith(".iv")) return "application/octet-stream";
            if (lower.endsWith(".json")) return "application/json";
            if (lower.endsWith(".svg")) return "image/svg+xml";
            if (lower.endsWith(".png")) return "image/png";
            if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
            return "application/octet-stream";
        }

        private boolean isTextMime(String mime) {
            return mime.startsWith("text/")
                || "application/javascript".equals(mime)
                || "application/json".equals(mime)
                || "image/svg+xml".equals(mime);
        }
    }

    /**
     * WebView subclass that strictly refuses focus and soft keyboard input connections,
     * ensuring bottom-screen touch gestures never steal focus from the main game.
     */
    private static final class NonFocusableWebView extends WebView {
        NonFocusableWebView(Context context) {
            super(context);
            setFocusable(false);
            setFocusableInTouchMode(false);
        }

        @Override
        public boolean onCheckIsTextEditor() {
            return false;
        }

        @Override
        public InputConnection onCreateInputConnection(EditorInfo outAttrs) {
            return null;
        }
    }
}
