package com.ds2recomp.android;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Shader;
import android.graphics.Typeface;

/**
 * Draws the bottom screen: the game's HUD values with the game's own art (CompanionArt), laid out natively for a
 * 4:3 1024x768 L-shaped companion layout (AYANEO Pocket DS: zero black bars) while preserving 100% of the original
 * art, leather texture, vignette, emblem, bars, equipment diamond, souls counter, cover logo, and dimming.
 *
 * L-shaped zones (1024x768 base):
 * - Top full-width bar (0..1024, y 0..120):
 *     Left:  covenant emblem + HP/stamina bars + numbers + active effect icons (tappable for source tooltip).
 *     Right: damaged enemy HP / damage figures + active status build-up bars (poison/toxic/curse/petrify).
 * - Left vertical column (0..300, y 122..768):
 *     Upper/mid: diamond equipment slots (spell, left, right, item + next item + count/name).
 *     Bottom:    soul counter box.
 * - Bottom-right map slot (305..1012, y 125..756 -> 707x631 px):
 *     Framed with matching dark-gold bevel; Layer 1 opaque map container sits directly over this rect.
 */
final class CompanionView {
    static final float BASE_W = 1024f, BASE_H = 768f;
    static final int MAP_LEFT = 16, MAP_TOP = 128, MAP_RIGHT = 716, MAP_BOTTOM = 752;

    // Top-bar vitals block (scaled for 120px top bar)
    private static final float S = 1.28f;
    private static final float EMBLEM_X = 12f, EMBLEM_Y = 4f;
    private static final float BARS_X = EMBLEM_X + 84f * S, BARS_Y = EMBLEM_Y + 18f * S;
    private static final float BARS_W = 420f;
    private static final float IN_X = BARS_X + 20f * S, IN_W = BARS_X + BARS_W - 4f * S - IN_X;
    private static final float HP_Y = BARS_Y + 9f * S, HP_H = 12f * S;
    private static final float ST_Y = BARS_Y + 26f * S, ST_H = 8f * S;
    private static final float SPLIT_ROW = 24.5f;
    private static final float HP_BASE = 48f, HP_PX = 0.195f, ST_BASE = 19f, ST_PX = 0.17f;
    private static final float BAR_K = 1.35f;

    private static final int TEXT = Color.rgb(226, 214, 190);
    private static final int TEXT_HP = Color.rgb(222, 170, 160);
    private static final int TEXT_ST = Color.rgb(176, 198, 150);

    // Top-right enlarged Buff / Ring status icon grid (x 544..1012, y 10..112)
    private static final float BUFF_X0 = 544f, BUFF_X1 = 1012f;
    private static final float BUFF_Y0 = 10f, BUFF_Y1 = 112f;
    private static final float EFFECT_BIG = 74f, EFFECT_SMALL = 48f;
    static final long LABEL_MS = 4000;

    // Right vertical column (x 724..1024, y 122..768)
    private static final float RIGHT_COL_X = 724f;
    private static final float RIGHT_COL_W = 300f;
    private static final float CARD = 1.18f;           // 79x104 -> 93.2 x 122.7 px
    private static final float SPELL_TEXT_Y = 282f;    // spell cast count + name above spell card
    private static final float EQUIP_TOP = 318f;       // shifted down +22px for spell text breathing room
    private static final float SOULS_Y = 708f;
    private static final float BASELINE = 22f;

    // XInput button masks for tap-to-switch & quick actions (matches ds2_android.cpp / TouchControlsView.java)
    static final int BTN_DPAD_UP = 0x0001;
    static final int BTN_DPAD_DOWN = 0x0002;
    static final int BTN_DPAD_LEFT = 0x0004;
    static final int BTN_DPAD_RIGHT = 0x0008;
    static final int BTN_R3 = 0x0080;
    static final int ACTION_PAUSE = -2;
    static final int ACTION_MENU = -3;
    private static final long FLASH_MS = 160;

    // Upper-right quick action buttons styled with original card_frame 9-slice (x 734..1012, y 128..272)
    private static final float QA_L = 734f, QA_R = 1012f;
    private static final float QA_LOCK_T = 130f, QA_LOCK_B = 194f;
    private static final float QA_ROW2_T = 206f, QA_ROW2_B = 270f;
    private static final float QA_PAUSE_R = 868f, QA_MENU_L = 878f;
    // Title/cover screen bottom-right Menu button (x 874..1008, y 696..752)
    private static final float COVER_MENU_L = 874f, COVER_MENU_T = 696f, COVER_MENU_R = 1008f, COVER_MENU_B = 752f;

    private final Context context;
    private final String labelHit, labelChain, labelTarget, labelTaken;
    private CompanionArt art;
    private int artGeneration;
    private final CompanionIcons icons = new CompanionIcons();
    private final Paint plain = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint bitmapPaint = new Paint(Paint.FILTER_BITMAP_FLAG | Paint.ANTI_ALIAS_FLAG);
    private final android.graphics.RectF dst = new android.graphics.RectF();
    private final long[] slots = new long[5];  // left, right, spell, item, next
    private String itemCount = "", itemName = "";
    private String spellCount = "", spellName = "";
    private long covenant;
    private CompanionState state = new CompanionState();
    private String signature = "";
    private int width, height;
    private float scale = 1f, ox, oy;
    private float lastStRight = 350f;

    private float hpShown = -1, hpTrail = -1, stShown = -1;
    private long trailHold, lastAnim;
    private static final long COVER_DELAY_MS = 1000, QUIET_MS = 1200;
    private static final float DIM_LEVEL = 0.65f;
    private long lastPlayerMs = -1, quietSince = -1;
    private float dim;
    private long readyPid, shownPid;

    private final int[] effectIds = new int[12];
    private final Bitmap[] effectBitmaps = new Bitmap[12];
    private final float[] effectRects = new float[4 * 12];
    private final android.graphics.Rect effectSrc = new android.graphics.Rect();
    private int effectCount, labelId;
    private long labelUntil;
    // Equipment card hit boxes in base coords: 0=left, 1=right, 2=spell, 3=item, 4=next item
    private final float[] equipRects = new float[4 * 5];
    private static final int[] EQUIP_BTNS = { BTN_DPAD_LEFT, BTN_DPAD_RIGHT, BTN_DPAD_UP, BTN_DPAD_DOWN, BTN_DPAD_DOWN };
    // flashSlot: 0..4 = equip card, 5 = lock-on btn, 6 = pause btn
    private int flashSlot = -1;
    private long flashUntil;
    private boolean gamePaused;
    private final android.util.SparseArray<String[]> effectLabels = new android.util.SparseArray<>();
    private final java.util.HashMap<Integer, Object[]> effectSources = new java.util.HashMap<>();

    CompanionView(Context context) {
        this.context = context;
        labelHit = context.getString(R.string.companion_last_hit);
        labelChain = context.getString(R.string.companion_chain);
        labelTarget = context.getString(R.string.companion_target);
        labelTaken = context.getString(R.string.companion_taken);
        for (String e : context.getResources().getStringArray(R.array.companion_effects)) {
            String[] f = e.split("\\|", 3);
            if (f.length == 3) effectLabels.put(Integer.parseInt(f[0]), new String[] { f[1], f[2] });
        }
        for (String e : context.getResources().getStringArray(R.array.companion_effect_sources)) {
            String[] f = e.split("\\|", 3);
            if (f.length == 3) effectSources.put(Integer.parseInt(f[1]), new Object[] { Integer.parseInt(f[0]), f[2] });
        }
        artGeneration = CompanionAssets.generation();
        art = new CompanionArt(context);
        plain.setTypeface(Typeface.SERIF);
    }

    int getWidth() { return width; }
    int getHeight() { return height; }
    int getDimAlpha() { return Math.round(255f * DIM_LEVEL * dim); }

    void layout(int w, int h) {
        width = w;
        height = h;
        scale = Math.min(w / BASE_W, h / BASE_H);
        ox = (w - BASE_W * scale) / 2f;
        oy = (h - BASE_H * scale) / 2f;
    }

    /** Maps the reserved map slot rectangle from base 1024x768 coordinates into actual surface pixels. */
    void mapSlotScreenRect(int[] out) {
        out[0] = Math.round(ox + MAP_LEFT * scale);
        out[1] = Math.round(oy + MAP_TOP * scale);
        out[2] = Math.round((MAP_RIGHT - MAP_LEFT) * scale);
        out[3] = Math.round((MAP_BOTTOM - MAP_TOP) * scale);
    }

    boolean inGame() { return state.player; }

    boolean setGamePaused(boolean paused) {
        if (this.gamePaused == paused) return false;
        this.gamePaused = paused;
        return true;
    }

    /** Updates captured spell cast count and name from PocketExtBridge; true if changed. */
    boolean setSpellText(String combined) {
        String cnt = "", nam = "";
        if (combined != null && !combined.isEmpty()) {
            int tab = combined.indexOf('\t');
            if (tab >= 0) {
                cnt = combined.substring(0, tab);
                nam = combined.substring(tab + 1);
            } else {
                nam = combined;
            }
        }
        if (cnt.equals(spellCount) && nam.equals(spellName)) return false;
        spellCount = cnt;
        spellName = nam;
        return true;
    }

    /** True when the picture changes. */
    boolean setState(CompanionState s) {
        long now = android.os.SystemClock.uptimeMillis();
        if (s.player) {
            lastPlayerMs = now;
        } else if (lastPlayerMs >= 0 && now - lastPlayerMs < COVER_DELAY_MS) {
            return false;
        }
        if (!s.player) readyPid = 0;
        else if (s.gauge || s.hud) readyPid = s.pid;
        if (s.player && s.pid != readyPid) {
            if (state.player) return false;
            s = new CompanionState();
        }
        if (s.player && s.pid != shownPid) {
            shownPid = s.pid;
            hpShown = hpTrail = stShown = -1;
            java.util.Arrays.fill(slots, 0);
            itemCount = itemName = "";
            spellCount = spellName = "";
            covenant = 0;
            signature = "";
        }
        if (s.player && s.gauge) covenant = s.covenant;
        if (!s.player) shownPid = 0;
        if (s.player && !s.hud && !s.ui) {
            if (quietSince < 0) quietSince = now;
        } else {
            quietSince = -1;
        }
        state = s;
        if (artGeneration != CompanionAssets.generation()) {
            artGeneration = CompanionAssets.generation();
            art = new CompanionArt(context);
            signature = "";
        }
        if (s.hud) {
            slots[0] = s.eqLeft;
            slots[1] = s.eqRight;
            slots[2] = s.eqSpell;
            slots[3] = s.eqItem;
            slots[4] = s.eqNext;
            itemCount = s.itemCount;
            itemName = s.itemName;
        }
        if (s.player && hpShown < 0) {
            hpShown = hpTrail = s.hp;
            stShown = s.stamina;
        }
        String sig = s.signature();
        if (sig.equals(signature)) return false;
        signature = sig;
        if (s.player && s.hp < hpShown) trailHold = android.os.SystemClock.uptimeMillis() + 450;
        return true;
    }

    /** Advances the easing; true while anything still moves. */
    boolean animate(long now) {
        float dt = lastAnim == 0 ? 0.016f : Math.min(0.1f, (now - lastAnim) / 1000f);
        lastAnim = now;
        if (!state.player) {
            hpShown = hpTrail = stShown = -1;
            dim = 0;
            if (flashSlot >= 0) {
                if (now >= flashUntil) {
                    flashSlot = -1;
                    return true;
                }
                return true;
            }
            return false;
        }
        boolean moving = false;
        float dimTarget = quietSince >= 0 && now - quietSince >= QUIET_MS ? 1f : 0f;
        if (dim != dimTarget) {
            dim += (dimTarget - dim) * (1f - (float) Math.exp(-dt * (dimTarget > dim ? 3f : 8f)));
            if (Math.abs(dimTarget - dim) < 0.01f) dim = dimTarget;
            moving = true;
        }
        float k = 1f - (float) Math.exp(-dt * 14f);
        float hpTarget = state.hp, stTarget = state.stamina;
        if (Math.abs(hpShown - hpTarget) > 0.5f) { hpShown += (hpTarget - hpShown) * k; moving = true; } else hpShown = hpTarget;
        if (Math.abs(stShown - stTarget) > 0.5f) { stShown += (stTarget - stShown) * k; moving = true; } else stShown = stTarget;
        if (hpTrail < hpShown) {
            hpTrail = hpShown;
        } else if (hpTrail > hpShown) {
            if (now >= trailHold) {
                float kt = 1f - (float) Math.exp(-dt * 6f);
                hpTrail += (hpShown - hpTrail) * kt;
                if (hpTrail - hpShown < 0.5f) hpTrail = hpShown;
            }
            moving = true;
        }
        if (flashSlot >= 0) {
            if (now >= flashUntil) {
                flashSlot = -1;
                moving = true;  // redraw once to clear highlight
            } else {
                moving = true;
            }
        }
        return moving;
    }

    /**
     * Handles a tap in surface pixels (worker thread).
     * Returns an XInput button mask (>0) if an equipment card or Lock-on button was tapped,
     * ACTION_PAUSE (-2) if Pause button was tapped, -1 if an effect icon label changed, or 0 if nothing changed.
     */
    int tap(float x, float y, long now) {
        float bx = (x - ox) / scale, by = (y - oy) / scale;
        // 1. Upper-right quick action buttons (or cover-screen Menu button)
        if (state.player) {
            if (bx >= QA_L && bx <= QA_PAUSE_R && by >= QA_ROW2_T && by <= QA_ROW2_B) {
                flashSlot = 6;
                flashUntil = now + FLASH_MS;
                return ACTION_PAUSE;
            }
            if (bx >= QA_MENU_L && bx <= QA_R && by >= QA_ROW2_T && by <= QA_ROW2_B) {
                flashSlot = 7;
                flashUntil = now + FLASH_MS;
                return ACTION_MENU;
            }
            if (state.hud && bx >= QA_L && bx <= QA_R && by >= QA_LOCK_T && by <= QA_LOCK_B) {
                flashSlot = 5;
                flashUntil = now + FLASH_MS;
                return BTN_R3;
            }
        } else {
            if (bx >= COVER_MENU_L && bx <= COVER_MENU_R && by >= COVER_MENU_T && by <= COVER_MENU_B) {
                flashSlot = 7;
                flashUntil = now + FLASH_MS;
                return ACTION_MENU;
            }
        }
        // 2. Equipment cards: tap to switch (active only while in-game HUD is up to avoid menu/cutscene mis-taps)
        if (state.player && state.hud) {
            for (int i = 0; i < 5; i++) {
                float l = equipRects[4 * i], t = equipRects[4 * i + 1];
                float r = equipRects[4 * i + 2], b = equipRects[4 * i + 3];
                if (r > l && bx >= l - 6 && bx <= r + 6 && by >= t - 6 && by <= b + 6) {
                    flashSlot = i;
                    flashUntil = now + FLASH_MS;
                    return EQUIP_BTNS[i];
                }
            }
        }
        // 3. Effect icons: tap for source tooltip
        int hit = 0;
        for (int i = 0; i < effectCount; i++) {
            float l = effectRects[4 * i] - 10, t = effectRects[4 * i + 1] - 10;
            float r = effectRects[4 * i + 2] + 10, b = effectRects[4 * i + 3] + 10;
            if (bx >= l && bx <= r && by >= t && by <= b) {
                hit = effectIds[i];
                break;
            }
        }
        if (hit != 0 && hit != labelId) {
            labelId = hit;
            labelUntil = now + LABEL_MS;
            return -1;
        }
        if (labelId == 0) return 0;
        labelId = 0;
        return -1;
    }

    void draw(Canvas c) {
        long now = android.os.SystemClock.uptimeMillis();
        effectCount = 0;
        c.drawColor(Color.rgb(10, 9, 8));
        c.save();
        c.translate(ox, oy);
        c.scale(scale, scale);
        c.clipRect(0, 0, BASE_W, BASE_H);
        background(c);
        if (state.player) {
            vitals(c);
            effects(c);
            quickActions(c);
            equipment(c);
            souls(c);
            mapSlotFrame(c);
            effectLabel(c, now);
            if (dim > 0) {
                plain.setColor(Color.argb(Math.round(255 * DIM_LEVEL * dim), 0, 0, 0));
                c.drawRect(0, 0, BASE_W, BASE_H, plain);
            }
        } else {
            cover(c);
        }
        c.restore();
    }

    /** The title screen's logo, centred across the full 1024x768 screen, with a corner Menu button. */
    private void cover(Canvas c) {
        int[] s = art.size("title_logo");
        if (s[0] > 0) {
            float maxW = BASE_W * 0.86f, maxH = BASE_H * 0.72f;
            float sc = Math.min(0.95f, Math.min(maxW / s[0], maxH / s[1]));
            float w = s[0] * sc, h = s[1] * sc;
            art.draw(c, "title_logo", (BASE_W - w) / 2f, (BASE_H - h) / 2f - 10f, w, h, 255);
        }
        drawQuickButton(c, COVER_MENU_L, COVER_MENU_T, COVER_MENU_R, COVER_MENU_B, "菜单", false, flashSlot == 7, 2);
    }

    private void background(Canvas c) {
        if (art.ok()) {
            art.draw(c, "leather", -24, -24, BASE_W + 48, BASE_H + 48, 255);
        }
        plain.setShader(new android.graphics.RadialGradient(BASE_W / 2f, BASE_H / 2f, BASE_W * 0.72f,
            new int[] { Color.argb(0, 0, 0, 0), Color.argb(150, 0, 0, 0) }, new float[] { 0.55f, 1f }, Shader.TileMode.CLAMP));
        c.drawRect(0, 0, BASE_W, BASE_H, plain);
        plain.setShader(null);
    }

    private void vitals(Canvas c) {
        CompanionState s = state;
        float max = Math.max(1, s.hpMax);
        float cap = s.hpCap > 0 ? Math.min(s.hpCap, s.hpMax) : s.hpMax;
        final float hpW = Math.max(80, Math.min(IN_W, (HP_BASE + HP_PX * max) * BAR_K));
        final float stW = Math.max(80, Math.min(IN_W, (ST_BASE + ST_PX * Math.max(1, s.staminaMax)) * BAR_K));
        if (art.ok()) {
            art.draw(c, "emblem", EMBLEM_X, EMBLEM_Y, 92 * S, 88 * S, 255);
            Bitmap cov = art.covenant(covenant);
            if (cov != null) {
                float cx = EMBLEM_X + 51.5f * S, cy = EMBLEM_Y + 43.5f * S, half = 32 * S;
                dst.set(cx - half, cy - half, cx + half, cy + half);
                c.drawBitmap(cov, null, dst, bitmapPaint);
            }
            frame(c, hpW, 0, SPLIT_ROW);
            frame(c, stW, SPLIT_ROW, 42);
        } else {
            plain.setColor(Color.rgb(40, 36, 32));
            c.drawCircle(EMBLEM_X + 46 * S, EMBLEM_Y + 44 * S, 34 * S, plain);
            plain.setColor(Color.rgb(28, 26, 24));
            c.drawRect(IN_X, HP_Y, IN_X + hpW, HP_Y + HP_H, plain);
            c.drawRect(IN_X, ST_Y, IN_X + stW, ST_Y + ST_H, plain);
        }
        final float capW = hpW * cap / max;
        if (cap < max) {
            plain.setColor(Color.argb(235, 18, 14, 12));
            c.drawRect(IN_X + capW, HP_Y, IN_X + hpW, HP_Y + HP_H, plain);
        }
        float hpFrac = Math.max(0, hpShown) / max, trailFrac = Math.max(0, hpTrail) / max;
        float stFrac = s.staminaMax > 0 ? Math.max(0, stShown) / s.staminaMax : 0;
        if (art.ok()) {
            if (trailFrac > hpFrac) art.drawFill(c, "fill_flash", IN_X, HP_Y, hpW, HP_H, trailFrac, 255);
            art.drawFill(c, "fill_hp", IN_X, HP_Y, hpW, HP_H, hpFrac, 255);
            art.drawFill(c, "fill_st", IN_X, ST_Y, stW, ST_H, stFrac, 255);
            art.draw(c, "cap_hp", IN_X + capW - 24 * S, BARS_Y + 5 * S, 34 * S, 21 * S, 255);
            art.draw(c, "cap_st", IN_X + stW - 24 * S, BARS_Y + 23.5f * S, 34 * S, 14 * S, 255);
        } else {
            plain.setColor(Color.rgb(200, 170, 60));
            c.drawRect(IN_X, HP_Y, IN_X + hpW * trailFrac, HP_Y + HP_H, plain);
            plain.setColor(Color.rgb(150, 30, 30));
            c.drawRect(IN_X, HP_Y, IN_X + hpW * hpFrac, HP_Y + HP_H, plain);
            plain.setColor(Color.rgb(60, 130, 60));
            c.drawRect(IN_X, ST_Y, IN_X + stW * stFrac, ST_Y + ST_H, plain);
        }
        float ty = ST_Y + ST_H + 8f;
        String hpText = s.hp + " / " + Math.round(cap);
        String stText = Math.max(0, Math.round(s.stamina / 10f)) + " / " + Math.round(s.staminaMax / 10f);
        text(c, hpText, IN_X, ty, 0.80f, TEXT_HP, -1);
        float stRight = Math.max(IN_X + stW, IN_X + textWidth(hpText, 0.80f) + 24f + textWidth(stText, 0.72f));
        text(c, stText, stRight, ty + 2f, 0.72f, TEXT_ST, 1);
        lastStRight = stRight;
    }

    private void frame(Canvas c, float fillW, float r0, float r1) {
        float w = (IN_X - BARS_X) + fillW + 4 * S;
        c.save();
        c.clipRect(BARS_X - 1, BARS_Y + r0 * S, BARS_X + w + 1, BARS_Y + r1 * S);
        art.drawThreeSlice(c, "bars", BARS_X, BARS_Y, w, 42 * S, 52, 14);
        c.restore();
    }

    // Active effect / ring Buff icons in an enlarged grid in the open top-right zone (x 544..1012, y 10..112).
    // Up to 5 icons: single row of large 74x74 icons right-aligned; 6-12 icons: 2 rows of 48x48 icons.
    private void effects(Canvas c) {
        int n = 0;
        for (Long h : state.smallIcons) {
            if (n == effectIds.length) break;
            int id = art.effectId(h);
            Bitmap b = id != 0 ? art.effect(id) : null;
            if (b == null) continue;
            effectIds[n] = id;
            effectBitmaps[n++] = b;
        }
        if (n == 0) return;
        boolean singleRow = n <= 5;
        float size = singleRow ? EFFECT_BIG : EFFECT_SMALL;
        float gap = singleRow ? 10f : 6f;
        int cols = singleRow ? n : 6;
        int shown = 0;
        for (int i = 0; i < n; i++) {
            float x, y;
            if (singleRow) {
                float totalW = n * size + (n - 1) * gap;
                float startX = Math.max(BUFF_X0, BUFF_X1 - totalW);
                x = startX + i * (size + gap);
                y = (BUFF_Y0 + BUFF_Y1 - size) * 0.5f;
            } else {
                int row = i / cols;
                int col = i % cols;
                int rowCount = Math.min(cols, n - row * cols);
                float rowW = rowCount * size + (rowCount - 1) * gap;
                float startX = Math.max(BUFF_X0, BUFF_X1 - rowW);
                x = startX + col * (size + gap);
                y = BUFF_Y0 + row * (size + 4f);
                if (y + size > BUFF_Y1 + 2f) break;
            }
            Bitmap bm = effectBitmaps[i];
            effectSrc.set(bm.getWidth() * 56 / 256, bm.getHeight() * 60 / 256, bm.getWidth() * 194 / 256,
                          bm.getHeight() * 198 / 256);
            dst.set(x, y, x + size, y + size);
            c.drawBitmap(bm, effectSrc, dst, bitmapPaint);
            effectIds[shown] = effectIds[i];
            effectRects[4 * shown] = x;
            effectRects[4 * shown + 1] = y;
            effectRects[4 * shown + 2] = x + size;
            effectRects[4 * shown + 3] = y + size;
            shown++;
        }
        effectCount = shown;
        java.util.Arrays.fill(effectBitmaps, null);
    }

    /** Upper-right DS2 quick action buttons styled with the exact same card_back + card_frame art as equipment slots. */
    private void quickActions(Canvas c) {
        drawQuickButton(c, QA_L, QA_LOCK_T, QA_R, QA_LOCK_B, "锁定敌人", false, flashSlot == 5, 0);
        drawQuickButton(c, QA_L, QA_ROW2_T, QA_PAUSE_R, QA_ROW2_B, gamePaused ? "继续" : "暂停",
                        gamePaused, flashSlot == 6, 1);
        drawQuickButton(c, QA_MENU_L, QA_ROW2_T, QA_R, QA_ROW2_B, "菜单",
                        false, flashSlot == 7, 2);
    }

    // iconKind: 0 = lock-on crosshair, 1 = pause/play, 2 = menu bars
    private void drawQuickButton(Canvas c, float l, float t, float r, float b, String label,
                                 boolean active, boolean flash, int iconKind) {
        final float w = r - l, h = b - t, cy = (t + b) * 0.5f;
        final boolean compact = w < 180f;
        if (art.ok()) {
            art.draw(c, "card_back", l + 3f, t + 4f, w - 6f, h - 8f, 235);
            if (flash || active) {
                plain.setStyle(Paint.Style.FILL);
                plain.setColor(flash ? Color.argb(95, 224, 190, 112) : Color.argb(72, 196, 146, 62));
                c.drawRect(l + 5f, t + 5f, r - 5f, b - 5f, plain);
            }
            art.drawNineSlice(c, "card_frame", l, t, w, h, 22f, 26f, 0.92f, 255);
            if (flash) {
                plain.setStyle(Paint.Style.STROKE);
                plain.setStrokeWidth(2.5f);
                plain.setColor(Color.rgb(244, 218, 146));
                c.drawRoundRect(l + 2f, t + 2f, r - 2f, b - 2f, 4f, 4f, plain);
            }
        } else {
            plain.setStyle(Paint.Style.FILL);
            plain.setColor(flash ? Color.rgb(58, 48, 30) : active ? Color.rgb(56, 40, 20) : Color.argb(225, 22, 19, 15));
            c.drawRoundRect(l, t, r, b, 6f, 6f, plain);
            plain.setStyle(Paint.Style.STROKE);
            plain.setStrokeWidth(flash || active ? 2.5f : 1.5f);
            plain.setColor(flash ? Color.rgb(244, 218, 146) : Color.rgb(122, 114, 100));
            c.drawRoundRect(l, t, r, b, 6f, 6f, plain);
        }

        // Crisp vector icon on left side of button
        final float icx = l + (compact ? 30f : 44f);
        int iconColor = flash ? Color.rgb(250, 232, 174)
            : active ? Color.rgb(240, 194, 108) : Color.rgb(212, 198, 168);
        plain.setColor(iconColor);
        if (iconKind == 0) {
            plain.setStyle(Paint.Style.STROKE);
            plain.setStrokeWidth(2.2f);
            c.drawCircle(icx, cy, 10.5f, plain);
            c.drawLine(icx - 15f, cy, icx - 6.5f, cy, plain);
            c.drawLine(icx + 6.5f, cy, icx + 15f, cy, plain);
            c.drawLine(icx, cy - 15f, icx, cy - 6.5f, plain);
            c.drawLine(icx, cy + 6.5f, icx, cy + 15f, plain);
            plain.setStyle(Paint.Style.FILL);
            c.drawCircle(icx, cy, 2.8f, plain);
        } else if (iconKind == 1) {
            plain.setStyle(Paint.Style.FILL);
            if (active) {
                android.graphics.Path tri = new android.graphics.Path();
                tri.moveTo(icx - 6f, cy - 9.5f);
                tri.lineTo(icx + 10f, cy);
                tri.lineTo(icx - 6f, cy + 9.5f);
                tri.close();
                c.drawPath(tri, plain);
            } else {
                c.drawRoundRect(icx - 7.5f, cy - 9.5f, icx - 2.5f, cy + 9.5f, 1.5f, 1.5f, plain);
                c.drawRoundRect(icx + 2.5f, cy - 9.5f, icx + 7.5f, cy + 9.5f, 1.5f, 1.5f, plain);
            }
        } else {
            plain.setStyle(Paint.Style.FILL);
            c.drawRoundRect(icx - 9f, cy - 8.5f, icx + 9f, cy - 5.5f, 1.5f, 1.5f, plain);
            c.drawRoundRect(icx - 9f, cy - 1.5f, icx + 9f, cy + 1.5f, 1.5f, 1.5f, plain);
            c.drawRoundRect(icx - 9f, cy + 5.5f, icx + 9f, cy + 8.5f, 1.5f, 1.5f, plain);
        }

        // Centered serif label
        plain.setStyle(Paint.Style.FILL);
        plain.setColor(flash ? Color.rgb(252, 238, 190) : active ? Color.rgb(244, 206, 126) : TEXT);
        plain.setTextSize(compact ? 22f : 24f);
        plain.setTextAlign(Paint.Align.CENTER);
        c.drawText(label, (l + (compact ? 42f : 56f) + r) * 0.5f, cy + 8f, plain);
        plain.setTextAlign(Paint.Align.LEFT);
    }

    // Diamond equipment slots centred in the right vertical column (x 724..1024).
    private void equipment(Canvas c) {
        final float cx = RIGHT_COL_X + RIGHT_COL_W / 2f;
        final float fw = 79f * CARD, fh = 104f * CARD;
        final float top = EQUIP_TOP;
        if (!spellCount.isEmpty() || !spellName.isEmpty()) {
            drawSlotCaption(c, cx, SPELL_TEXT_Y, spellCount, spellName);
        }
        card(c, 2, cx, top, CARD, slots[2]);                            // spell (DPAD_UP)
        card(c, 0, cx - fw * 1.04f, top + fh * 0.76f, CARD, slots[0]);  // left hand (DPAD_LEFT)
        card(c, 1, cx + fw * 1.04f, top + fh * 0.76f, CARD, slots[1]);  // right hand (DPAD_RIGHT)
        float itemTop = top + fh * 1.52f;
        card(c, 3, cx, itemTop, CARD, slots[3]);                        // item (DPAD_DOWN)
        if (slots[4] != 0) {
            card(c, 4, cx + fw * 0.80f, itemTop + fh * 0.56f, CARD * 0.45f, slots[4]);  // next item (DPAD_DOWN)
        } else {
            equipRects[16] = equipRects[17] = equipRects[18] = equipRects[19] = 0f;
        }

        float ty = itemTop + fh + 12f;
        drawSlotCaption(c, cx, ty, itemCount, itemName);
    }

    /** Draws centered count + name caption (used identically for spell above and belt item below). */
    private void drawSlotCaption(Canvas c, float cx, float ty, String count, String name) {
        if (count.isEmpty() && name.isEmpty()) return;
        float textSc = 0.92f;
        float cw = count.isEmpty() ? 0f : textWidth(count, textSc) + 14f;
        float nw = name.isEmpty() ? 0f : textWidth(name, textSc);
        float totalW = cw + nw;
        if (totalW > RIGHT_COL_W - 16f && totalW > 0f) {
            textSc *= (RIGHT_COL_W - 16f) / totalW;
            cw = count.isEmpty() ? 0f : textWidth(count, textSc) + 10f;
            nw = name.isEmpty() ? 0f : textWidth(name, textSc);
            totalW = cw + nw;
        }
        float x = cx - totalW / 2f;
        if (!count.isEmpty()) text(c, count, x, ty, textSc, TEXT, -1);
        if (!name.isEmpty()) text(c, name, x + cw, ty, textSc, TEXT, -1);
    }

    private void card(Canvas c, int slotIdx, float cx, float top, float sc, long hash) {
        float fw = 79 * sc, fh = 104 * sc, x = cx - fw / 2;
        equipRects[4 * slotIdx] = x;
        equipRects[4 * slotIdx + 1] = top;
        equipRects[4 * slotIdx + 2] = x + fw;
        equipRects[4 * slotIdx + 3] = top + fh;
        if (art.ok()) {
            art.draw(c, "card_back", x + 2 * sc, top + 5 * sc, 75 * sc, 94 * sc, 235);
            art.draw(c, "plate", cx - 34.5f * sc, top + fh - 37 * sc, 69 * sc, 31 * sc, 255);
        } else {
            plain.setColor(Color.rgb(24, 22, 20));
            c.drawRect(x, top, x + fw, top + fh, plain);
        }
        Bitmap icon = icons.get(hash, art);
        if (icon != null) {
            float iw = 64 * sc * 1.05f, ih = iw * 2;
            float icy = top + fh * 0.47f;
            dst.set(cx - iw / 2, icy - ih * 0.47f, cx + iw / 2, icy + ih * 0.53f);
            c.save();
            c.clipRect(x + 3 * sc, top + 3 * sc, x + fw - 3 * sc, top + fh - 3 * sc);
            c.drawBitmap(icon, null, dst, bitmapPaint);
            c.restore();
        }
        if (art.ok()) art.draw(c, "card_frame", x, top, fw, fh, 255);
        if (flashSlot == slotIdx) {
            plain.setStyle(Paint.Style.STROKE);
            plain.setStrokeWidth(3.5f);
            plain.setColor(Color.rgb(244, 218, 146));
            c.drawRoundRect(x + 1f, top + 1f, x + fw - 1f, top + fh - 1f, 6f, 6f, plain);
            plain.setStyle(Paint.Style.FILL);
        }
    }

    /** Original soul counter box anchored neatly at bottom-right of the right vertical column. */
    private void souls(Canvas c) {
        if (state.souls < 0) return;
        final float k = 1.15f;
        float y = SOULS_Y;
        final float endW = 27f * k, endH = 35f * k;
        final float x0 = RIGHT_COL_X + 10f;
        final float barX = x0 + endW + 26f * k + 4f;
        final float barEnd = BASE_W - 12f - endW;
        if (art.ok()) {
            art.draw(c, "soul_end", x0, y - 4f, endW, endH, 255);
            art.draw(c, "soul_icon", x0 + endW - 3f, y + 3f, 26f * k, 26f * k, 255);
            art.drawThreeSlice(c, "bar_dark", barX, y + 4f, barEnd - barX, 28f, 3, 3);
            c.save();
            c.scale(-1, 1, barEnd + endW / 2f, 0);
            art.draw(c, "soul_end", barEnd, y - 4f, endW, endH, 255);
            c.restore();
        } else {
            plain.setColor(Color.rgb(20, 18, 16));
            c.drawRect(barX, y + 4f, barEnd, y + 32f, plain);
        }
        text(c, String.format(java.util.Locale.US, "%,d", state.souls), barEnd - 10f, y + 6f, 0.85f, TEXT, 1);
    }

    /** Map slot outer frame using the exact same original card_frame 9-slice art as the equipment cards. */
    private void mapSlotFrame(Canvas c) {
        plain.setStyle(Paint.Style.FILL);
        plain.setColor(Color.rgb(14, 12, 10));
        c.drawRect(MAP_LEFT, MAP_TOP, MAP_RIGHT, MAP_BOTTOM, plain);

        if (art.ok()) {
            // Wrap card_frame cleanly around the outer perimeter of the Layer 1 map container
            art.drawNineSlice(c, "card_frame", MAP_LEFT - 7f, MAP_TOP - 8f,
                              (MAP_RIGHT - MAP_LEFT) + 14f, (MAP_BOTTOM - MAP_TOP) + 16f,
                              22f, 26f, 1.15f, 255);
        } else {
            final float l = MAP_LEFT - 2f, t = MAP_TOP - 2f, r = MAP_RIGHT + 2f, b = MAP_BOTTOM + 2f;
            plain.setStyle(Paint.Style.STROKE);
            plain.setStrokeWidth(2f);
            plain.setColor(Color.rgb(118, 110, 96));
            c.drawRect(l, t, r, b, plain);
            plain.setStyle(Paint.Style.FILL);
        }
    }

    /** Tapped effect icon tooltip, positioned cleanly below the top bar without overflowing 1024x768. */
    private void effectLabel(Canvas c, long now) {
        if (labelId == 0) return;
        int k = -1;
        for (int i = 0; i < effectCount; i++)
            if (effectIds[i] == labelId) k = i;
        if (k < 0 || now >= labelUntil) {
            labelId = 0;
            return;
        }
        float l = effectRects[4 * k], t = effectRects[4 * k + 1], r = effectRects[4 * k + 2], b = effectRects[4 * k + 3];
        String[] lab = effectLabels.get(labelId);
        String name = lab != null ? lab[0] : context.getString(R.string.companion_effect_unknown);
        java.util.List<String> lines = wrap(effectSource(labelId, lab), 0.78f, 360f);
        final float pad = 14f, nameSc = 0.95f, lineSc = 0.78f, lineH = 28f * lineSc + 4f;
        float w = textWidth(name, nameSc);
        for (String line : lines) w = Math.max(w, textWidth(line, lineSc));
        w += 2f * pad;
        float h = 2f * pad + 28f * nameSc + (lines.isEmpty() ? 0 : 8f + lines.size() * lineH);
        float px = Math.max(10f, Math.min(BASE_W - 10f - w, (l + r) / 2f - w / 2f));
        float py = b + 10f;
        plain.setStyle(Paint.Style.STROKE);
        plain.setStrokeWidth(2.5f);
        plain.setColor(Color.rgb(196, 170, 112));
        c.drawRoundRect(l - 3, t - 3, r + 3, b + 3, 6, 6, plain);
        plain.setStyle(Paint.Style.FILL);
        plain.setColor(Color.argb(240, 16, 14, 12));
        c.drawRoundRect(px, py, px + w, py + h, 10, 10, plain);
        plain.setStyle(Paint.Style.STROKE);
        plain.setStrokeWidth(1.5f);
        plain.setColor(Color.rgb(150, 130, 90));
        c.drawRoundRect(px, py, px + w, py + h, 10, 10, plain);
        plain.setStyle(Paint.Style.FILL);
        text(c, name, px + pad, py + pad, nameSc, Color.rgb(240, 222, 170), -1);
        float y = py + pad + 28f * nameSc + 8f;
        for (String line : lines) {
            text(c, line, px + pad, y, lineSc, TEXT, -1);
            y += lineH;
        }
    }

    private String effectSource(int effect, String[] lab) {
        boolean fromGear = false;
        for (Object[] src : effectSources.values()) {
            if ((Integer) src[0] == effect) {
                fromGear = true;
                break;
            }
        }
        if (!fromGear) return lab != null ? lab[1] : "";
        java.util.ArrayList<String> items = new java.util.ArrayList<>();
        for (int id : state.gearIds) {
            Object[] src = id < 0 ? null : effectSources.get(id);
            if (src == null || (Integer) src[0] != effect) continue;
            if (!items.contains((String) src[1])) items.add((String) src[1]);
        }
        return String.join(", ", items);
    }

    private java.util.List<String> wrap(String s, float sc, float maxW) {
        java.util.List<String> lines = new java.util.ArrayList<>();
        String line = "";
        for (String word : s.split(" ")) {
            if (word.isEmpty()) continue;
            String next = line.isEmpty() ? word : line + " " + word;
            if (!line.isEmpty() && textWidth(next, sc) > maxW) {
                lines.add(line);
                line = word;
            } else {
                line = next;
            }
        }
        if (!line.isEmpty()) lines.add(line);
        return lines;
    }

    private static int withAlpha(int color, int a) {
        return Color.argb(a, Color.red(color), Color.green(color), Color.blue(color));
    }

    private void text(Canvas c, String s, float x, float y, float sc, int color, int align) {
        if (art.ok() && art.hasGlyphs(s)) {
            art.text(c, s, x, y, sc, color, align);
            return;
        }
        plain.setColor(color);
        plain.setTextSize(26 * sc);
        plain.setTextAlign(align < 0 ? Paint.Align.LEFT : align == 0 ? Paint.Align.CENTER : Paint.Align.RIGHT);
        c.drawText(s, x, y + 24 * sc, plain);
        plain.setTextAlign(Paint.Align.LEFT);
    }

    private float textWidth(String s, float sc) {
        if (art.ok() && art.hasGlyphs(s)) return art.textWidth(s, sc);
        plain.setTextSize(26 * sc);
        return plain.measureText(s);
    }
}
