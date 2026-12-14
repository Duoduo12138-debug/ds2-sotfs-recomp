package com.ds2recomp.android;

import android.app.Activity;
import android.app.Presentation;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.hardware.display.DisplayManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.Display;
import android.view.Gravity;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.TextView;

/**
 * The bottom screen of dual-screen devices (AYN Thor: 1240x1080, touch): the game's HUD (HP, stamina, status
 * build-up, souls) drawn with the game's own art, as an Android Presentation on the first presentation display.
 * Shown while the game is in the foreground and the CTRL dialog's "Second screen HUD" is on (on by default; it only
 * exists on devices with a second display). Drawing happens on its own thread, off the game's cores
 * (CompanionSurface). Ported from the Lightning Returns port's companion screen.
 *
 * The window never takes focus (FLAG_NOT_FOCUSABLE): with one global focus, a touch on the second display would
 * otherwise move key focus there and the game would stop seeing the controller.
 */
final class CompanionScreen implements DisplayManager.DisplayListener {
    private static final String TAG = "ds2recomp";
    static final String PREF = "companion";
    static final String PREF_HIDE = "companion_hide";

    private final Activity activity;
    private final DisplayManager displays;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final String demo;
    private final Boolean forced;
    private Presentation presentation;
    private CompanionSurface surface;
    private FrameLayout mapContainer;
    private CompanionMapWebView mapView;
    private View mapDimView;
    private TextView mapToggleBtn;
    private boolean mapFullscreen;
    private int mapLeft = CompanionView.MAP_LEFT;
    private int mapTop = CompanionView.MAP_TOP;
    private int mapW = CompanionView.MAP_RIGHT - CompanionView.MAP_LEFT;
    private int mapH = CompanionView.MAP_BOTTOM - CompanionView.MAP_TOP;
    private int fullW = (int) CompanionView.BASE_W;
    private int fullH = (int) CompanionView.BASE_H;
    private boolean resumed;

    CompanionScreen(Activity activity) {
        this.activity = activity;
        this.displays = (DisplayManager) activity.getSystemService(Activity.DISPLAY_SERVICE);
        boolean debuggable = (activity.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        // Debug launches: --es DS2_COMPANION_DEMO hud draws made-up values (layout checks without playing), cycle
        // alternates HUD, cutscene dimming and the cover;
        // --es DS2_COMPANION 0|1 overrides the CTRL setting for an A/B.
        demo = debuggable ? activity.getIntent().getStringExtra("DS2_COMPANION_DEMO") : null;
        String force = debuggable ? activity.getIntent().getStringExtra("DS2_COMPANION") : null;
        forced = force == null ? null : !"0".equals(force);
    }

    /** True when the device has a second screen the companion can use. */
    static boolean available(Activity activity) {
        DisplayManager dm = (DisplayManager) activity.getSystemService(Activity.DISPLAY_SERVICE);
        return dm != null && target(activity, dm) != null;
    }

    /** The setting; on by default (it only does something on dual-screen devices). */
    static boolean enabled(SharedPreferences render) {
        return render.getBoolean(PREF, true);
    }

    /** "Hide them on the main screen" (what the second screen shows); on by default. */
    static boolean hideOnMain(SharedPreferences render) {
        return render.getBoolean(PREF_HIDE, true);
    }

    void onResume() {
        resumed = true;
        if (displays != null) displays.registerDisplayListener(this, handler);
        update();
    }

    void onPause() {
        resumed = false;
        if (displays != null) displays.unregisterDisplayListener(this);
        // Leaving the game gives the bottom screen back (ES-DE's companion, the launcher).
        dismiss();
    }

    /** Hides the moved HUD on the main screen while the second screen shows (and the setting is on). */
    void applyHide() {
        boolean debuggable = (activity.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        String force = debuggable ? activity.getIntent().getStringExtra("DS2_COMPANION_HIDE") : null;
        boolean hide = force != null ? !"0".equals(force) : hideOnMain(RuntimeActivity.renderPrefs(activity));
        RuntimeActivity.nativeSetOption("companion_hide", hide ? "1" : "0");
    }

    /** Applies the CTRL dialog's setting at once. */
    void update() {
        boolean want = resumed && (forced != null ? forced : enabled(RuntimeActivity.renderPrefs(activity)));
        Display display = want && displays != null ? target(activity, displays) : null;
        if (display == null) {
            dismiss();
            return;
        }
        if (presentation != null && presentation.getDisplay().getDisplayId() == display.getDisplayId()) {
            applyHide();
            return;
        }
        dismiss();
        show(display);
    }

    /**
     * The second screen: a presentation display other than the one the game is on, and only while the game is on the
     * device's own screen (the Thor's top screen). Issue #35: in Samsung DeX the game runs on the external monitor,
     * which is itself a presentation display, so the HUD "moved" to the game's own display and was hidden there.
     */
    private static Display target(Activity activity, DisplayManager dm) {
        int gameDisplay = gameDisplayId(activity);
        if (gameDisplay != Display.DEFAULT_DISPLAY) return null;
        for (Display d : dm.getDisplays(DisplayManager.DISPLAY_CATEGORY_PRESENTATION)) {
            if (d.getDisplayId() != Display.DEFAULT_DISPLAY && d.getDisplayId() != gameDisplay
                    && d.getState() != Display.STATE_OFF) return d;
        }
        return null;
    }

    @SuppressWarnings("deprecation")
    private static int gameDisplayId(Activity activity) {
        Display display = null;
        try {
            display = android.os.Build.VERSION.SDK_INT >= 30 ? activity.getDisplay()
                : activity.getWindowManager().getDefaultDisplay();
        } catch (RuntimeException ignored) {
            // No display yet: treated as the device's own screen.
        }
        return display != null ? display.getDisplayId() : Display.DEFAULT_DISPLAY;
    }

    private void show(Display display) {
        try {
            mapFullscreen = false;
            FrameLayout root = new FrameLayout(activity);
            root.setFocusable(false);
            root.setFocusableInTouchMode(false);
            root.setBackgroundColor(Color.rgb(10, 9, 8));

            surface = new CompanionSurface(activity, demo, new CompanionSurface.OverlaySyncListener() {
                @Override
                public void onMapSlotLayout(int left, int top, int width, int height, int fw, int fh) {
                    handler.post(() -> {
                        mapLeft = left;
                        mapTop = top;
                        mapW = width;
                        mapH = height;
                        fullW = fw;
                        fullH = fh;
                        applyMapBounds();
                    });
                }

                @Override
                public void onOverlayState(boolean inGame, int dimAlpha) {
                    handler.post(() -> {
                        if (mapContainer == null) return;
                        if (!inGame) {
                            mapFullscreen = false;
                            if (mapToggleBtn != null) mapToggleBtn.setText("全屏");
                            if (mapView != null) {
                                mapView.setFullscreen(false);
                                mapView.setActive(false);
                            }
                            mapContainer.setVisibility(View.GONE);
                        } else {
                            applyMapBounds();
                            mapContainer.setVisibility(View.VISIBLE);
                            if (mapView != null) mapView.setActive(true);
                            if (mapDimView != null) {
                                if (dimAlpha > 0) {
                                    mapDimView.setBackgroundColor(Color.argb(dimAlpha, 0, 0, 0));
                                    mapDimView.setVisibility(View.VISIBLE);
                                } else {
                                    mapDimView.setVisibility(View.GONE);
                                }
                            }
                        }
                    });
                }

                @Override
                public void onPositionUpdated(boolean valid, int mapId, float x, float y, float z,
                                              float heading, float cameraHeading) {
                    handler.post(() -> {
                        if (mapView != null) {
                            mapView.updateTelemetry(valid, mapId, x, y, z, heading, cameraHeading);
                        }
                    });
                }

                @Override
                public void onBloodstainUpdated(boolean active, int mapId, float x, float y, float z, long souls) {
                    handler.post(() -> {
                        if (mapView != null) {
                            mapView.updateBloodstain(active, mapId, x, y, z, souls);
                        }
                    });
                }

                @Override
                public void onPauseToggleRequested() {
                    handler.post(() -> {
                        if (activity instanceof RuntimeActivity) {
                            RuntimeActivity ra = (RuntimeActivity) activity;
                            ra.setGamePaused(!ra.isGamePaused());
                        }
                    });
                }

                @Override
                public void onMenuRequested() {
                    handler.post(() -> {
                        if (activity instanceof RuntimeActivity) {
                            ((RuntimeActivity) activity).openSettingsFromCompanion();
                        }
                    });
                }

                @Override
                public boolean isGamePaused() {
                    return activity instanceof RuntimeActivity && ((RuntimeActivity) activity).isGamePaused();
                }
            });
            root.addView(surface, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));

            mapContainer = new FrameLayout(activity);
            mapContainer.setFocusable(false);
            mapContainer.setFocusableInTouchMode(false);
            mapContainer.setVisibility(View.GONE);

            mapView = new CompanionMapWebView(activity);
            mapView.setActive(false);
            mapContainer.addView(mapView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));

            mapToggleBtn = buildMapToggleButton();
            FrameLayout.LayoutParams btnLp = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT,
                Gravity.TOP | Gravity.END);
            btnLp.setMargins(0, 10, 10, 0);
            mapContainer.addView(mapToggleBtn, btnLp);

            mapDimView = new View(activity);
            mapDimView.setFocusable(false);
            mapDimView.setClickable(false);
            mapDimView.setVisibility(View.GONE);
            mapContainer.addView(mapDimView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));

            FrameLayout.LayoutParams mapLp = new FrameLayout.LayoutParams(mapW, mapH);
            mapLp.leftMargin = mapLeft;
            mapLp.topMargin = mapTop;
            root.addView(mapContainer, mapLp);

            presentation = new Screen(activity, display, root);
            presentation.show();
            surface.start();
            RuntimeActivity.nativeSetOption("companion", "1");  // the game's HUD icons are captured while shown
            CompanionAssets.ensure(activity);  // the art from the game files, once (public APKs carry none)
            applyHide();
            if (activity instanceof RuntimeActivity) {
                ((RuntimeActivity) activity).setCompanionMenuMoved(true);
            }
            Log.i(TAG, "companion: showing on display " + display.getDisplayId() + " (" + display.getName() + ")");
        } catch (WindowManager.InvalidDisplayException | IllegalStateException e) {
            Log.w(TAG, "companion: cannot show on display " + display.getDisplayId(), e);
            if (surface != null) surface.stop();
            if (mapView != null) mapView.destroyView();
            presentation = null;
            surface = null;
            mapContainer = null;
            mapView = null;
            mapDimView = null;
            mapToggleBtn = null;
        }
    }

    private TextView buildMapToggleButton() {
        TextView btn = new TextView(activity);
        btn.setText("全屏");
        btn.setTextColor(Color.rgb(228, 210, 166));
        btn.setTextSize(13f);
        btn.setTypeface(Typeface.SERIF);
        btn.setPadding(16, 7, 16, 7);
        btn.setFocusable(false);
        btn.setFocusableInTouchMode(false);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.argb(220, 20, 18, 16));
        bg.setCornerRadius(4f);
        bg.setStroke(2, Color.rgb(112, 104, 92));
        btn.setBackground(bg);
        btn.setOnClickListener(v -> {
            mapFullscreen = !mapFullscreen;
            btn.setText(mapFullscreen ? "还原" : "全屏");
            applyMapBounds();
            if (mapView != null) mapView.setFullscreen(mapFullscreen);
        });
        return btn;
    }

    private void applyMapBounds() {
        if (mapContainer == null) return;
        FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) mapContainer.getLayoutParams();
        if (lp == null) return;
        if (mapFullscreen) {
            lp.width = fullW > 0 ? fullW : FrameLayout.LayoutParams.MATCH_PARENT;
            lp.height = fullH > 0 ? fullH : FrameLayout.LayoutParams.MATCH_PARENT;
            lp.leftMargin = 0;
            lp.topMargin = 0;
        } else {
            lp.width = mapW;
            lp.height = mapH;
            lp.leftMargin = mapLeft;
            lp.topMargin = mapTop;
        }
        mapContainer.setLayoutParams(lp);
    }

    private void dismiss() {
        if (activity instanceof RuntimeActivity) {
            ((RuntimeActivity) activity).setCompanionMenuMoved(false);
        }
        if (surface != null) {
            surface.stop();
            RuntimeActivity.nativeSetOption("companion", "0");
        }
        if (mapView != null) {
            mapView.destroyView();
        }
        if (presentation != null) {
            try {
                presentation.dismiss();
            } catch (RuntimeException ignored) {
            }
        }
        presentation = null;
        surface = null;
        mapContainer = null;
        mapView = null;
        mapDimView = null;
        mapToggleBtn = null;
    }

    @Override public void onDisplayAdded(int displayId) { update(); }
    @Override public void onDisplayRemoved(int displayId) { update(); }
    @Override public void onDisplayChanged(int displayId) { update(); }

    /** The Presentation window: full screen, no system bars, never focused. */
    private static final class Screen extends Presentation {
        private final View content;

        Screen(Activity owner, Display display, View content) {
            super(owner, display);
            this.content = content;
        }

        @Override
        protected void onCreate(Bundle savedInstanceState) {
            super.onCreate(savedInstanceState);
            Window window = getWindow();
            if (window != null) {
                window.addFlags(WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                    | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                    | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                    | WindowManager.LayoutParams.FLAG_FULLSCREEN);
                window.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
            }
            setContentView(content);
            // The bottom screen never changes faster than the bars ease: its 60 Hz mode is enough.
            Display d = getDisplay();
            if (window != null && d != null) {
                Display.Mode cur = d.getMode();
                for (Display.Mode m : d.getSupportedModes()) {
                    if (m.getPhysicalWidth() == cur.getPhysicalWidth() && m.getPhysicalHeight() == cur.getPhysicalHeight()
                            && Math.abs(m.getRefreshRate() - 60f) < 1f) {
                        WindowManager.LayoutParams lp = window.getAttributes();
                        lp.preferredDisplayModeId = m.getModeId();
                        window.setAttributes(lp);
                        break;
                    }
                }
            }
        }
    }
}
