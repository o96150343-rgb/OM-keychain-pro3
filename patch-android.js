// PATCH-ANDROID PART 1/14 (V12.7 — CHAOS PROMISE LOGO + NAME + ALERT HUB)
const fs = require('fs');
const path = require('path');

function findMainActivity(dir) {
  if (!fs.existsSync(dir)) return null;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { const r = findMainActivity(p); if (r) return r; }
    else if (e.name === 'MainActivity.java') return p;
  }
  return null;
}

const resDir = path.join('android', 'app', 'src', 'main', 'res');
const drawDir = path.join(resDir, 'drawable');
const mipDir = path.join(resDir, 'mipmap-anydpi-v26');
const xmlDir = path.join(resDir, 'xml');
const valDir = path.join(resDir, 'values');
const javaRoot = path.join('android', 'app', 'src', 'main', 'java');
const foundMain = findMainActivity(javaRoot);
const pkgDir = foundMain ? path.dirname(foundMain) : path.join(javaRoot, 'com', 'chaos', 'keychainv11');
const pkgName = foundMain ? ((fs.readFileSync(foundMain, 'utf8').match(/^\s*package\s+([\w.]+)\s*;/m) || [])[1] || 'com.chaos.keychainv11') : 'com.chaos.keychainv11';
console.log('Detected Android package:', pkgName, 'at', pkgDir);
fs.mkdirSync(drawDir, { recursive: true });
fs.mkdirSync(mipDir, { recursive: true });
fs.mkdirSync(xmlDir, { recursive: true });
fs.mkdirSync(valDir, { recursive: true });
fs.mkdirSync(pkgDir, { recursive: true });

const strPath = path.join(valDir, 'strings.xml');
if (fs.existsSync(strPath)) {
  let sx = fs.readFileSync(strPath, 'utf8');
  sx = sx.replace(/(<string\s+name="app_name">)[\s\S]*?(<\/string>)/, '$1CHAOS PROMISE$2');
  sx = sx.replace(/(<string\s+name="title_activity_main">)[\s\S]*?(<\/string>)/, '$1CHAOS PROMISE$2');
  fs.writeFileSync(strPath, sx);
}

fs.writeFileSync(path.join(valDir, 'chaos_strings.xml'), `<?xml version="1.0" encoding="utf-8"?><resources><string name="chaos_acc_desc">CHAOS PROMISE 2xA Lock Screen and 4xA Screenshot Service</string></resources>`);
fs.writeFileSync(path.join(xmlDir, 'chaos_access_config.xml'), `<?xml version="1.0" encoding="utf-8"?><accessibility-service xmlns:android="http://schemas.android.com/apk/res/android" android:accessibilityEventTypes="typeWindowStateChanged" android:accessibilityFeedbackType="feedbackGeneric" android:accessibilityFlags="flagDefault" android:canTakeScreenshot="true" android:notificationTimeout="100" android:description="@string/chaos_acc_desc" />`);

fs.writeFileSync(path.join(drawDir, 'chaos_icon_bg.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#070A12" android:pathData="M0,0h108v108h-108z"/><path android:fillColor="#150B16" android:pathData="M54,8 L94,31 L94,77 L54,100 L14,77 L14,31 Z"/><path android:strokeColor="#FF2D55" android:strokeWidth="1.6" android:fillColor="#00000000" android:pathData="M54,18 L84,35 L84,73 L54,90 L24,73 L24,35 Z"/></vector>`);
fs.writeFileSync(path.join(drawDir, 'chaos_icon_fg.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:strokeColor="#F8FAFC" android:strokeWidth="3.6" android:fillColor="#0B1120" android:pathData="M54,10 L91,31 L91,77 L54,98 L17,77 L17,31 Z"/><path android:strokeColor="#FFFFFF" android:strokeWidth="6.5" android:strokeLineCap="square" android:fillColor="#00000000" android:pathData="M68,38 H46 L36,48 V60 L46,70 H68"/><path android:strokeColor="#FF2D55" android:strokeWidth="5.2" android:strokeLineCap="round" android:strokeLineJoin="round" android:fillColor="#00000000" android:pathData="M56,47 L66,54 L56,61"/><path android:fillColor="#FF2D55" android:pathData="M48,54 m-3.6,0 a3.6,3.6 0 1,0 7.2,0 a3.6,3.6 0 1,0 -7.2,0"/></vector>`);
fs.writeFileSync(path.join(drawDir, 'chaos_notif_icon.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24"><path android:fillColor="#FFFFFF" android:pathData="M12,2 L21,7 V17 L12,22 L3,17 V7 Z M16,8 H11 L8.5,10.5 V13.5 L11,16 H16 V14 H11.8 L10.5,12.7 V11.3 L11.8,10 H16 Z"/></vector>`);
const iconXml = `<?xml version="1.0" encoding="utf-8"?><adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@drawable/chaos_icon_bg"/><foreground android:drawable="@drawable/chaos_icon_fg"/></adaptive-icon>`;
fs.writeFileSync(path.join(mipDir, 'ic_launcher.xml'), iconXml);
fs.writeFileSync(path.join(mipDir, 'ic_launcher_round.xml'), iconXml);

fs.writeFileSync(path.join(pkgDir, 'ChaosAlertHub.java'), `package ${pkgName};
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;

public class ChaosAlertHub {
    private static final String PREFS = "chaos_v12_prefs";
    private static final String KEY_NAME = "user_name";
    private static final Handler handler = new Handler(Looper.getMainLooper());
    private static Runnable pendingCallText;
    private static boolean callActive = false, callTextSent = false;
    private static String activeCaller = "INCOMING", lastSig = "", lastMapDir = "", lastMapText = "";
    private static volatile String cachedName = "OM";
    private static long lastTs = 0, lastMapTs = 0;

    public static void setUserName(Context ctx, String raw) {
        String clean = raw == null ? "" : raw.replaceAll("[^\\\\w\\\\s'.-]", "").replaceAll("\\\\s+", " ").trim();
        if (clean.length() > 24) clean = clean.substring(0, 24);
        if (clean.isEmpty()) clean = "OM";
        cachedName = clean;
        if (ctx != null) {
            try {
                SharedPreferences sp = ctx.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
                sp.edit().putString(KEY_NAME, clean).apply();
            } catch (Exception ignored) {}
        }
    }

    public static String getUserName(Context ctx) {
        if (ctx != null) {
            try {
                SharedPreferences sp = ctx.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
                String n = sp.getString(KEY_NAME, cachedName);
                if (n != null && !n.trim().isEmpty()) cachedName = n.trim();
            } catch (Exception ignored) {}
        }
        return cachedName == null || cachedName.isEmpty() ? "OM" : cachedName;
    }

    public static void dispatchEvent(final String type, final String phase, final String app, final String title, final String text) {
        final String t = title == null ? "" : title;
        final String x = text == null ? "" : text;
        handler.post(() -> {
            try { ChaosNativeBle.handleAlert(type, phase, app, t, x); } catch (Exception ignored) {}
        });
    }
    public static synchronized void dispatchNotification(String appTag, String title, String text, boolean isCall) {
        if (isCall) { triggerCall((title != null && !title.trim().isEmpty()) ? title.trim() : "INCOMING"); return; }
        long now = System.currentTimeMillis();
        if ("maps".equals(appTag)) {
            String safeText = text == null ? "" : text;
            if (title.equals(lastMapDir)) {
                if ((now - lastMapTs) < 4000L) return;
                if (safeText.equals(lastMapText) && (now - lastMapTs) < 9000L) return;
            }
            lastMapDir = title; lastMapText = safeText; lastMapTs = now;
            dispatchEvent("maps", "arrow", "maps", title, safeText);
            return;
        }
        String sig = appTag + "|" + title + "|" + text;
        if (sig.equals(lastSig) && (now - lastTs) < 3000L) return;
        lastSig = sig; lastTs = now;
        dispatchEvent("msg", "text", appTag, title, text);
    }
    public static synchronized void triggerCall(String caller) {
        String clean = (caller == null || caller.trim().isEmpty()) ? "INCOMING" : caller.trim();
        if (callActive) {
            if ("INCOMING".equals(activeCaller) && !"INCOMING".equals(clean)) { activeCaller = clean; if (callTextSent) dispatchEvent("call", "text", "call", activeCaller, ""); }
            return;
        }
        callActive = true; callTextSent = false; activeCaller = clean;
        if (pendingCallText != null) handler.removeCallbacks(pendingCallText);
        dispatchEvent("call", "buzz", "call", activeCaller, "");
        pendingCallText = () -> { synchronized (ChaosAlertHub.class) { if (!callActive) return; callTextSent = true; dispatchEvent("call", "text", "call", activeCaller, ""); } };
        handler.postDelayed(pendingCallText, 900L);
    }
    public static synchronized void endCall() {
        if (!callActive) return;
        callActive = false; callTextSent = false;
        if (pendingCallText != null) { handler.removeCallbacks(pendingCallText); pendingCallText = null; }
        dispatchEvent("call_end", "stop", "call", "", "");
    }
}
`);
// PATCH-ANDROID PART 2/14 (V12.7 — NOTIF LISTENER + ALARM RECEIVER + DIRECT SAME-PROCESS ACCESSIBILITY)
fs.writeFileSync(path.join(pkgDir, 'ChaosNotifListener.java'), `package ${pkgName};
import android.app.Notification;
import android.content.Context;
import android.os.Bundle;
import android.os.PowerManager;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

public class ChaosNotifListener extends NotificationListenerService {
    private void pulseWake() {
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm != null) {
                PowerManager.WakeLock wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "CHAOSv12::NotifPulse");
                wl.setReferenceCounted(false);
                wl.acquire(4500L);
            }
        } catch (Exception ignored) {}
    }

    private String cs(Bundle ex, String key) {
        CharSequence v = ex.getCharSequence(key);
        return v != null ? v.toString().replace('\\n', ' ').trim() : "";
    }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null) return;
        String pkg = sbn.getPackageName();
        if (pkg == null || getPackageName().equals(pkg)) return;
        Notification n = sbn.getNotification();
        if (n == null || n.extras == null) return;
        boolean isCall = Notification.CATEGORY_CALL.equals(n.category);
        boolean isMaps = "com.google.android.apps.maps".equals(pkg);
        if ((n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) return;
        if (!isCall && !isMaps && sbn.isOngoing()) return;
        Bundle ex = n.extras;
        String title = cs(ex, Notification.EXTRA_TITLE);
        String text = cs(ex, Notification.EXTRA_TEXT);
        String big = cs(ex, Notification.EXTRA_BIG_TEXT);
        if (text.isEmpty()) text = big;
        if (!isCall && !isMaps && title.isEmpty() && text.isEmpty()) return;

        if (isMaps) {
            String sub = cs(ex, Notification.EXTRA_SUB_TEXT);
            String sum = cs(ex, Notification.EXTRA_SUMMARY_TEXT);
            String info = cs(ex, Notification.EXTRA_INFO_TEXT);
            String tBig = cs(ex, Notification.EXTRA_TITLE_BIG);
            String tick = n.tickerText != null ? n.tickerText.toString().replace('\\n', ' ').trim() : "";
            String all = (title + " " + tBig + " " + text + " " + big + " " + sub + " " + sum + " " + info + " " + tick).toLowerCase();
            String dir = "";
            if (all.contains("u-turn") || all.contains("u turn") || all.contains("make a u")) dir = "uturn";
            else if (all.contains("left")) dir = "left";
            else if (all.contains("right")) dir = "right";
            else if (all.contains("straight") || all.contains("continue") || all.contains("head ") || all.contains("proceed") || all.contains("merge")) dir = "up";
            if (!dir.isEmpty()) {
                pulseWake();
                ChaosAlertHub.dispatchNotification("maps", dir, (title + " " + text).trim(), false);
            }
            return;
        }

        String low = (title + " " + text).toLowerCase();
        if (!isCall && (low.contains("checking for new messages") || low.contains("backup in progress") || low.contains("whatsapp web") || title.equalsIgnoreCase("whatsapp"))) return;
        String appTag = "other";
        if (isCall) appTag = "call";
        else if ("com.whatsapp".equals(pkg) || "com.whatsapp.w4b".equals(pkg)) appTag = "wa";
        else if ("com.google.android.apps.messaging".equals(pkg) || "com.android.mms".equals(pkg) || "com.samsung.android.messaging".equals(pkg) || "com.miui.mms".equals(pkg)) appTag = "sms";
        pulseWake();
        ChaosAlertHub.dispatchNotification(appTag, title, text, isCall);
    }
    @Override
    public void onNotificationRemoved(StatusBarNotification sbn) {
        if (sbn == null || sbn.getNotification() == null) return;
        if (Notification.CATEGORY_CALL.equals(sbn.getNotification().category)) ChaosAlertHub.endCall();
    }
}
`);

fs.writeFileSync(path.join(pkgDir, 'ChaosAlarmReceiver.java'), `package ${pkgName};
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class ChaosAlarmReceiver extends BroadcastReceiver {
    public static final String ACTION_STOP = "${pkgName}.ALARM_STOP";
    public static final String ACTION_DISARM = "${pkgName}.ALARM_DISARM";
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || intent.getAction() == null) return;
        if (ACTION_DISARM.equals(intent.getAction())) ChaosBgPlugin.disarmBothStatic(context);
        else if (ACTION_STOP.equals(intent.getAction())) ChaosBgPlugin.stopAlarmStatic(context);
    }
}
`);

fs.writeFileSync(path.join(pkgDir, 'ChaosAccessService.java'), `package ${pkgName};
import android.accessibilityservice.AccessibilityService;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.view.accessibility.AccessibilityEvent;

public class ChaosAccessService extends AccessibilityService {
    private static final Handler mainH = new Handler(Looper.getMainLooper());
    private static volatile ChaosAccessService instance;

    public static boolean isServiceEnabledInSettings(Context ctx) {
        if (instance != null) return true;
        try {
            String enabled = Settings.Secure.getString(ctx.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
            if (enabled != null && enabled.contains(ctx.getPackageName()) && enabled.contains("ChaosAccessService")) return true;
        } catch (Exception ignored) {}
        return false;
    }

    public static boolean captureScreen(final Context ctx) {
        final ChaosAccessService svc = instance;
        if (svc == null || Build.VERSION.SDK_INT < 28) return false;
        mainH.post(() -> {
            try { svc.performGlobalAction(AccessibilityService.GLOBAL_ACTION_TAKE_SCREENSHOT); } catch (Exception ignored) {}
        });
        return true;
    }

    public static boolean lockPhoneScreen(final Context ctx) {
        final ChaosAccessService svc = instance;
        if (svc == null || Build.VERSION.SDK_INT < 28) return false;
        mainH.post(() -> {
            try { svc.performGlobalAction(AccessibilityService.GLOBAL_ACTION_LOCK_SCREEN); } catch (Exception ignored) {}
        });
        return true;
    }

    @Override protected void onServiceConnected() { super.onServiceConnected(); instance = this; }
    @Override public void onAccessibilityEvent(AccessibilityEvent event) {}
    @Override public void onInterrupt() {}
    @Override public boolean onUnbind(Intent intent) { instance = null; return super.onUnbind(intent); }
    @Override public void onDestroy() { instance = null; super.onDestroy(); }
}
`);
// PATCH-ANDROID PART 3/14 (V12.7 — ANIMATED THEFT / CLAP / FIND ALARM POPUP + RECORDER)
fs.writeFileSync(path.join(pkgDir, 'ChaosAlarmActivity.java'), `package ${pkgName};
import android.animation.ValueAnimator;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

public class ChaosAlarmActivity extends Activity {
    private static volatile ChaosAlarmActivity active;
    private TextView badgeTv, titleTv, subTv;
    private SceneAnimView sceneView;

    public static void closeIfOpen() {
        ChaosAlarmActivity a = active;
        if (a != null) {
            a.runOnUiThread(() -> { try { a.finish(); } catch (Exception ignored) {} });
        }
    }

    private static class SceneAnimView extends View {
        private String mode = "find";
        private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Path path = new Path();
        private final ValueAnimator anim;
        private float t = 0f;

        SceneAnimView(android.content.Context ctx) {
            super(ctx);
            anim = ValueAnimator.ofFloat(0f, 1f);
            anim.setDuration(1450L);
            anim.setRepeatCount(ValueAnimator.INFINITE);
            anim.setInterpolator(new AccelerateDecelerateInterpolator());
            anim.addUpdateListener(a -> { t = (Float) a.getAnimatedValue(); invalidate(); });
            anim.start();
        }

        void setMode(String m) { mode = (m == null || m.isEmpty()) ? "find" : m; invalidate(); }

        private void drawMicrobit(Canvas c, float cx, float cy, float s, boolean glow) {
            p.setStyle(Paint.Style.FILL);
            p.setColor(Color.parseColor("#0A0F1C"));
            c.drawRoundRect(new RectF(cx - s, cy - s * 0.8f, cx + s, cy + s * 0.8f), 14f, 14f, p);
            p.setStyle(Paint.Style.STROKE);
            p.setStrokeWidth(3.2f);
            p.setColor(glow ? Color.parseColor("#FF2D55") : Color.parseColor("#E2E8F0"));
            c.drawRoundRect(new RectF(cx - s, cy - s * 0.8f, cx + s, cy + s * 0.8f), 14f, 14f, p);
            p.setStyle(Paint.Style.FILL);
            float step = s * 0.34f;
            for (int r = -2; r <= 2; r++) {
                for (int col = -2; col <= 2; col++) {
                    boolean lit = (Math.abs(r) + Math.abs(col)) <= 2;
                    p.setColor(lit ? (glow ? Color.parseColor("#FF2D55") : Color.WHITE) : Color.parseColor("#334155"));
                    c.drawCircle(cx + col * step * 0.82f, cy + r * step * 0.72f, 3.1f, p);
                }
            }
        }

        private void drawPhone(Canvas c, float cx, float cy, float w, float h) {
            p.setStyle(Paint.Style.FILL);
            p.setColor(Color.parseColor("#111827"));
            c.drawRoundRect(new RectF(cx - w, cy - h, cx + w, cy + h), 18f, 18f, p);
            p.setStyle(Paint.Style.STROKE);
            p.setStrokeWidth(3f);
            p.setColor(Color.parseColor("#38BDF8"));
            c.drawRoundRect(new RectF(cx - w, cy - h, cx + w, cy + h), 18f, 18f, p);
            p.setStyle(Paint.Style.FILL);
            p.setColor(Color.parseColor("#0B253A"));
            c.drawRoundRect(new RectF(cx - w + 7, cy - h + 14, cx + w - 7, cy + h - 14), 10f, 10f, p);
        }

        @Override
        protected void onDraw(Canvas c) {
            super.onDraw(c);
            float w = getWidth(), h = getHeight();
            if (w <= 0 || h <= 0) return;
            float cy = h * 0.56f;
            p.setStyle(Paint.Style.FILL);
            p.setColor(Color.parseColor("#12192C"));
            c.drawRoundRect(new RectF(0, 0, w, h), 32f, 32f, p);

            if ("theft".equals(mode)) {
                float bitX = w * 0.72f;
                drawMicrobit(c, bitX, cy, 42f, true);
                float reach = (float) Math.sin(t * Math.PI * 2f) * 16f;
                float shX = w * 0.24f + Math.max(0f, reach);
                p.setColor(Color.parseColor("#050609"));
                c.drawCircle(shX, cy - 52f, 17f, p);
                c.drawRoundRect(new RectF(shX - 18f, cy - 32f, shX + 18f, cy + 36f), 14f, 14f, p);
                p.setStyle(Paint.Style.STROKE);
                p.setStrokeWidth(13f);
                p.setStrokeCap(Paint.Cap.ROUND);
                path.reset();
                path.moveTo(shX + 12f, cy - 16f);
                path.lineTo(bitX - 36f, cy - 6f + reach * 0.35f);
                c.drawPath(path, p);
                p.setStyle(Paint.Style.STROKE);
                p.setStrokeWidth(3f);
                p.setColor(Color.argb((int) ((1f - t) * 220), 255, 45, 85));
                c.drawCircle(bitX - 36f, cy, 18f + t * 28f, p);
            } else if ("clap".equals(mode)) {
                float bitX = w * 0.74f;
                drawMicrobit(c, bitX, cy, 40f, true);
                float spX = w * 0.22f;
                float open = (float) Math.abs(Math.sin(t * Math.PI * 2f)) * 11f;
                p.setStyle(Paint.Style.FILL);
                p.setColor(Color.parseColor("#050609"));
                c.drawCircle(spX, cy - 48f, 17f, p);
                c.drawRoundRect(new RectF(spX - 18f, cy - 28f, spX + 18f, cy + 38f), 14f, 14f, p);
                p.setColor(Color.parseColor("#FF2D55"));
                c.drawOval(new RectF(spX + 10f, cy - 52f - open, spX + 26f, cy - 38f + open), p);
                p.setStyle(Paint.Style.STROKE);
                p.setStrokeWidth(3.5f);
                for (int i = 0; i < 3; i++) {
                    float pProg = (t + i * 0.33f) % 1f;
                    float x0 = spX + 34f + pProg * (bitX - spX - 78f);
                    p.setColor(Color.argb((int) ((1f - pProg) * 230), 255, 45, 85));
                    path.reset();
                    path.moveTo(x0 - 8f, cy - 34f - pProg * 14f);
                    path.quadTo(x0 + 8f, cy - 20f, x0 - 8f, cy - 6f + pProg * 14f);
                    c.drawPath(path, p);
                }
            } else {
                float bitX = w * 0.24f, phX = w * 0.76f;
                drawMicrobit(c, bitX, cy, 38f, false);
                drawPhone(c, phX, cy, 32f, 52f);
                p.setStyle(Paint.Style.STROKE);
                p.setStrokeWidth(3.5f);
                for (int i = 0; i < 3; i++) {
                    float pProg = (t + i * 0.33f) % 1f;
                    float x = bitX + 42f + pProg * (phX - bitX - 80f);
                    int alpha = (int) (Math.sin(pProg * Math.PI) * 235);
                    p.setColor(Color.argb(alpha, 56, 189, 248));
                    path.reset();
                    path.moveTo(x - 10f, cy - 24f);
                    path.lineTo(x + 8f, cy);
                    path.lineTo(x - 10f, cy + 24f);
                    c.drawPath(path, p);
                }
            }
        }
    }

    private Button makeBtn(String label, int bgColor, int txtColor) {
        Button b = new Button(this);
        b.setText(label);
        b.setTextColor(txtColor);
        b.setTextSize(17f);
        b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setAllCaps(true);
        GradientDrawable gd = new GradientDrawable();
        gd.setColor(bgColor);
        gd.setCornerRadius(90f);
        b.setBackground(gd);
        b.setPadding(40, 46, 40, 46);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.setMargins(0, 26, 0, 0);
        b.setLayoutParams(lp);
        return b;
    }

    private void applyModeUi(Intent intent) {
        String name = ChaosAlertHub.getUserName(this).toUpperCase();
        String mode = intent != null ? intent.getStringExtra("mode") : null;
        if (mode == null || mode.isEmpty()) {
            boolean isTheft = intent != null && intent.getBooleanExtra("theft", false);
            mode = isTheft ? "theft" : "find";
        }
        if (sceneView != null) sceneView.setMode(mode);
        if ("theft".equals(mode)) {
            badgeTv.setText("●  CHAOS PROMISE  ·  THEFT DETECTED");
            titleTv.setText("HEY' " + name + " SOMEONE TRY TO THEFT YOUR THINGS BE QUICK GET YOUR THINGS ON YOUR OWN");
            subTv.setText("Shadow touching micro:bit · Ring, Flash & Vibration Active.");
        } else if ("clap".equals(mode)) {
            badgeTv.setText("●  CHAOS PROMISE  ·  CLAP / LOUD NOISE");
            titleTv.setText("HEY' " + name + " SOMEONE MAKE VERY HIGH NOISE I CAN'T TOLERATE TAKE ME TO YOU");
            subTv.setText("Loud voice/clap at micro:bit · Ring, Flash & Vibration Active.");
        } else {
            badgeTv.setText("●  CHAOS PROMISE  ·  FIND MY PHONE");
            titleTv.setText("HEY' " + name + " CAN YOU FIND THE PHONE USING MY FEATURES");
            subTv.setText("micro:bit sending signal to phone · Alarm stays active until stopped.");
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        active = this;
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON |
            WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED |
            WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON |
            WindowManager.LayoutParams.FLAG_ALLOW_LOCK_WHILE_SCREEN_ON);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setBackgroundColor(Color.parseColor("#0B0D14"));
        root.setPadding(48, 72, 48, 72);

        badgeTv = new TextView(this);
        badgeTv.setTextColor(Color.parseColor("#FF2D55"));
        badgeTv.setTextSize(13f);
        badgeTv.setTypeface(Typeface.DEFAULT_BOLD);
        badgeTv.setGravity(Gravity.CENTER);
        root.addView(badgeTv);

        sceneView = new SceneAnimView(this);
        LinearLayout.LayoutParams slp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 310);
        slp.setMargins(0, 24, 0, 12);
        sceneView.setLayoutParams(slp);
        root.addView(sceneView);

        titleTv = new TextView(this);
        titleTv.setTextColor(Color.WHITE);
        titleTv.setTextSize(21f);
        titleTv.setLineSpacing(5f, 1.16f);
        titleTv.setTypeface(Typeface.DEFAULT_BOLD);
        titleTv.setGravity(Gravity.CENTER);
        titleTv.setPadding(0, 20, 0, 14);
        root.addView(titleTv);

        subTv = new TextView(this);
        subTv.setTextColor(Color.parseColor("#A8B3CF"));
        subTv.setTextSize(13.5f);
        subTv.setGravity(Gravity.CENTER);
        subTv.setPadding(0, 0, 0, 48);
        root.addView(subTv);

        applyModeUi(getIntent());

        Button btnStop = makeBtn("STOP PHONE", Color.parseColor("#1E2538"), Color.WHITE);
        btnStop.setOnClickListener(v -> { ChaosBgPlugin.stopAlarmStatic(this); finish(); });
        root.addView(btnStop);

        Button btnDisarm = makeBtn("DISARM BOTH", Color.parseColor("#FF2D55"), Color.WHITE);
        btnDisarm.setOnClickListener(v -> { ChaosBgPlugin.disarmBothStatic(this); finish(); });
        root.addView(btnDisarm);

        setContentView(root);
    }

    @Override protected void onNewIntent(Intent intent) { super.onNewIntent(intent); setIntent(intent); applyModeUi(intent); }
    @Override public void onBackPressed() { }
    @Override protected void onDestroy() { if (active == this) active = null; super.onDestroy(); }
}
`);

fs.writeFileSync(path.join(pkgDir, 'ChaosRecorder.java'), `package ${pkgName};
import android.Manifest;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageManager;
import android.media.MediaRecorder;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.provider.MediaStore;
import androidx.core.content.ContextCompat;
import java.io.File;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class ChaosRecorder {
    private static MediaRecorder recorder;
    private static ParcelFileDescriptor activePfd;
    private static Uri activeUri;
    private static String activeFileName = "";
    private static boolean recording = false;

    public static synchronized boolean isRecording() { return recording; }
    public static synchronized String getLastFile() { return activeFileName; }

    @SuppressWarnings("deprecation")
    public static synchronized String start(Context ctx) {
        if (recording) return "";
        if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) return "Grant Microphone permission in HUB";
        try {
            ChaosVoiceEngine.pauseForRecorder();
            String ts = new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(new Date());
            activeFileName = "CHAOS_REC_" + ts + ".m4a";
            MediaRecorder mr = Build.VERSION.SDK_INT >= 31 ? new MediaRecorder(ctx) : new MediaRecorder();
            mr.setAudioSource(MediaRecorder.AudioSource.MIC);
            mr.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
            mr.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);
            mr.setAudioEncodingBitRate(128000);
            mr.setAudioSamplingRate(44100);
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.Audio.Media.DISPLAY_NAME, activeFileName);
                cv.put(MediaStore.Audio.Media.MIME_TYPE, "audio/mp4");
                cv.put(MediaStore.Audio.Media.RELATIVE_PATH, Environment.DIRECTORY_MUSIC + "/CHAOS");
                cv.put(MediaStore.Audio.Media.IS_PENDING, 1);
                activeUri = ctx.getContentResolver().insert(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, cv);
                if (activeUri == null) return "Cannot create audio file";
                activePfd = ctx.getContentResolver().openFileDescriptor(activeUri, "w");
                if (activePfd == null) return "Cannot open audio descriptor";
                mr.setOutputFile(activePfd.getFileDescriptor());
            } else {
                File dir = new File(ctx.getExternalFilesDir(Environment.DIRECTORY_MUSIC), "CHAOS");
                if (!dir.exists()) dir.mkdirs();
                mr.setOutputFile(new File(dir, activeFileName).getAbsolutePath());
            }
            mr.prepare(); mr.start(); recorder = mr; recording = true; return "";
        } catch (Exception e) {
            cleanup(ctx, false); ChaosVoiceEngine.resumeAfterRecorder(ctx);
            return e.getMessage() != null ? e.getMessage() : "Recorder error";
        }
    }

    public static synchronized boolean stop(Context ctx) {
        if (!recording && recorder == null) return false;
        cleanup(ctx, true); ChaosVoiceEngine.resumeAfterRecorder(ctx); return true;
    }

    private static void cleanup(Context ctx, boolean finalizeFile) {
        recording = false;
        if (recorder != null) {
            try { recorder.stop(); } catch (Exception ignored) {}
            try { recorder.reset(); } catch (Exception ignored) {}
            try { recorder.release(); } catch (Exception ignored) {}
            recorder = null;
        }
        if (activePfd != null) { try { activePfd.close(); } catch (Exception ignored) {} activePfd = null; }
        if (activeUri != null && Build.VERSION.SDK_INT >= 29) {
            try {
                if (finalizeFile) { ContentValues cv = new ContentValues(); cv.put(MediaStore.Audio.Media.IS_PENDING, 0); ctx.getContentResolver().update(activeUri, cv, null, null); }
                else { ctx.getContentResolver().delete(activeUri, null, null); }
            } catch (Exception ignored) {}
            activeUri = null;
        }
    }
}
`);
// PATCH-ANDROID PART 4/14 (V12.7 — BACKGROUND FRONT SELFIE CAPTURE)
fs.writeFileSync(path.join(pkgDir, 'ChaosSelfieCapture.java'), `package ${pkgName};
import android.Manifest;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageManager;
import android.graphics.ImageFormat;
import android.graphics.SurfaceTexture;
import android.hardware.camera2.CameraCaptureSession;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraDevice;
import android.hardware.camera2.CameraManager;
import android.hardware.camera2.CaptureRequest;
import android.hardware.camera2.params.StreamConfigurationMap;
import android.media.Image;
import android.media.ImageReader;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.HandlerThread;
import android.provider.MediaStore;
import android.util.Size;
import android.view.Surface;
import androidx.core.content.ContextCompat;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.util.Arrays;
import java.util.concurrent.atomic.AtomicBoolean;

public class ChaosSelfieCapture {
    private static final AtomicBoolean busy = new AtomicBoolean(false);

    @SuppressWarnings({"MissingPermission", "deprecation"})
    public static boolean capture(final Context appCtx) {
        if (ContextCompat.checkSelfPermission(appCtx, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) return false;
        if (!busy.compareAndSet(false, true)) return false;
        try {
            final CameraManager cm = (CameraManager) appCtx.getSystemService(Context.CAMERA_SERVICE);
            if (cm == null) { busy.set(false); return false; }
            String chosenId = null;
            int sensorOrient = 270;
            for (String id : cm.getCameraIdList()) {
                CameraCharacteristics cc = cm.getCameraCharacteristics(id);
                Integer facing = cc.get(CameraCharacteristics.LENS_FACING);
                if (facing != null && facing == CameraCharacteristics.LENS_FACING_FRONT) {
                    chosenId = id;
                    Integer so = cc.get(CameraCharacteristics.SENSOR_ORIENTATION);
                    if (so != null) sensorOrient = so;
                    break;
                }
            }
            if (chosenId == null && cm.getCameraIdList().length > 0) chosenId = cm.getCameraIdList()[0];
            if (chosenId == null) { busy.set(false); return false; }

            Size pick = new Size(1280, 720);
            try {
                StreamConfigurationMap map = cm.getCameraCharacteristics(chosenId).get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP);
                if (map != null) {
                    Size[] sizes = map.getOutputSizes(ImageFormat.JPEG);
                    if (sizes != null && sizes.length > 0) {
                        Size best = sizes[sizes.length - 1];
                        for (Size s : sizes) {
                            if (s.getWidth() <= 1920 && s.getHeight() <= 1440 && (s.getWidth() * s.getHeight()) > (best.getWidth() * best.getHeight())) best = s;
                        }
                        pick = best;
                    }
                }
            } catch (Exception ignored) {}

            final int jpegOrient = sensorOrient;
            final HandlerThread ht = new HandlerThread("ChaosSelfieCam");
            ht.start();
            final Handler h = new Handler(ht.getLooper());
            final ImageReader reader = ImageReader.newInstance(pick.getWidth(), pick.getHeight(), ImageFormat.JPEG, 2);
            final SurfaceTexture dummyTex = new SurfaceTexture(10);
            dummyTex.setDefaultBufferSize(640, 480);
            final Surface previewSurface = new Surface(dummyTex);
            final CameraDevice[] camRef = new CameraDevice[1];
            final CameraCaptureSession[] sessRef = new CameraCaptureSession[1];
            final AtomicBoolean closed = new AtomicBoolean(false);

            final Runnable cleanup = () -> {
                if (!closed.compareAndSet(false, true)) return;
                try { if (sessRef[0] != null) sessRef[0].close(); } catch (Exception ignored) {}
                try { if (camRef[0] != null) camRef[0].close(); } catch (Exception ignored) {}
                try { reader.close(); } catch (Exception ignored) {}
                try { previewSurface.release(); } catch (Exception ignored) {}
                try { dummyTex.release(); } catch (Exception ignored) {}
                try { ht.quitSafely(); } catch (Exception ignored) {}
                busy.set(false);
            };
            h.postDelayed(cleanup, 6500L);

            reader.setOnImageAvailableListener(r -> {
                Image img = null;
                try {
                    img = r.acquireLatestImage();
                    if (img != null) {
                        ByteBuffer buf = img.getPlanes()[0].getBuffer();
                        byte[] bytes = new byte[buf.remaining()];
                        buf.get(bytes);
                        ContentValues cv = new ContentValues();
                        cv.put(MediaStore.Images.Media.DISPLAY_NAME, "CHAOS_SELFIE_" + System.currentTimeMillis() + ".jpg");
                        cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                        if (Build.VERSION.SDK_INT >= 29) cv.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/CHAOS");
                        Uri uri = appCtx.getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
                        if (uri != null) { try (OutputStream os = appCtx.getContentResolver().openOutputStream(uri)) { if (os != null) os.write(bytes); } }
                    }
                } catch (Exception ignored) {
                } finally { try { if (img != null) img.close(); } catch (Exception ignored) {} cleanup.run(); }
            }, h);

            cm.openCamera(chosenId, new CameraDevice.StateCallback() {
                @Override
                public void onOpened(final CameraDevice dev) {
                    camRef[0] = dev;
                    try {
                        dev.createCaptureSession(Arrays.asList(previewSurface, reader.getSurface()), new CameraCaptureSession.StateCallback() {
                            @Override
                            public void onConfigured(final CameraCaptureSession session) {
                                sessRef[0] = session;
                                try {
                                    CaptureRequest.Builder prev = dev.createCaptureRequest(CameraDevice.TEMPLATE_PREVIEW);
                                    prev.addTarget(previewSurface);
                                    prev.set(CaptureRequest.CONTROL_AE_MODE, CaptureRequest.CONTROL_AE_MODE_ON);
                                    session.setRepeatingRequest(prev.build(), null, h);
                                    h.postDelayed(() -> {
                                        if (closed.get()) return;
                                        try {
                                            session.stopRepeating();
                                            CaptureRequest.Builder cap = dev.createCaptureRequest(CameraDevice.TEMPLATE_STILL_CAPTURE);
                                            cap.addTarget(reader.getSurface());
                                            cap.set(CaptureRequest.CONTROL_AF_MODE, CaptureRequest.CONTROL_AF_MODE_CONTINUOUS_PICTURE);
                                            cap.set(CaptureRequest.CONTROL_AE_MODE, CaptureRequest.CONTROL_AE_MODE_ON);
                                            cap.set(CaptureRequest.JPEG_ORIENTATION, jpegOrient);
                                            session.capture(cap.build(), null, h);
                                        } catch (Exception e) { cleanup.run(); }
                                    }, 500L);
                                } catch (Exception e) { cleanup.run(); }
                            }
                            @Override public void onConfigureFailed(CameraCaptureSession s) { cleanup.run(); }
                        }, h);
                    } catch (Exception e) { cleanup.run(); }
                }
                @Override public void onDisconnected(CameraDevice dev) { camRef[0] = dev; cleanup.run(); }
                @Override public void onError(CameraDevice dev, int err) { camRef[0] = dev; cleanup.run(); }
            }, h);
            return true;
        } catch (Exception e) { busy.set(false); return false; }
    }
}
`);
// PATCH-ANDROID PART 5/14 (V12.7 — ChaosNativeBle 1/4: GATT LOCK + RELIABLE TX + CLEAN TEARDOWN)
const nativeBlePath = path.join(pkgDir, 'ChaosNativeBle.java');
fs.writeFileSync(nativeBlePath, `package ${pkgName};
import android.Manifest;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCallback;
import android.bluetooth.BluetoothGattCharacteristic;
import android.bluetooth.BluetoothGattDescriptor;
import android.bluetooth.BluetoothGattService;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothProfile;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import androidx.core.content.ContextCompat;
import java.lang.reflect.Method;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class ChaosNativeBle {
    private static final UUID UART_SVC = UUID.fromString("6e400001-b5a3-f393-e0a9-e50e24dcca9e");
    private static final UUID UART_TX_NOTIFY = UUID.fromString("6e400002-b5a3-f393-e0a9-e50e24dcca9e");
    private static final UUID UART_RX_WRITE = UUID.fromString("6e400003-b5a3-f393-e0a9-e50e24dcca9e");
    private static final UUID CCCD_UUID = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
    private static final long DEAD_LINK_MS = 32000L;
    private static final long RECONN_CAP_MS = 180000L;

    public interface ConnectCallback { void onSuccess(); void onError(String msg); }
    public interface UiListener {
        void onRxLine(String line);
        void onState(Boolean connected, Boolean reconnecting, Boolean reconnected, Integer rssi, String zone, Boolean rec, Boolean voiceOn, String log, String phase);
    }
    private static class TxChunk {
        final byte[] data;
        final long delayAfter;
        int retries = 0;
        TxChunk(byte[] d, long ms) { data = d; delayAfter = ms; }
    }

    private static final Handler mainH = new Handler(Looper.getMainLooper());
    private static final ArrayDeque<TxChunk> txQueue = new ArrayDeque<>();
    private static volatile UiListener uiListener;
    private static Context appCtx;
    private static BluetoothGatt activeGatt;
    private static BluetoothGattCharacteristic txNotifyChar, rxWriteChar;
    private static ConnectCallback pendingConnCb;
    private static TxChunk currentChunk;
    private static String targetDevId = "", targetDevName = "BBC micro:bit";
    private static boolean connected = false, reconnecting = false, manualDisc = false;
    private static boolean txBusy = false, rssiBusy = false, useNoRespWrite = false, wasConnectedOnce = false;
    private static boolean dispOn = true, theftOn = false, recOn = false, callBuzzed = false, callActive = false;
    private static int lastRssi = 0, lastTemp = -999, lastSteps = 0, customMask = -1;
    private static int cccdRetries = 0, gatt133Retries = 0, txOkCount = 0;
    private static String lastZone = "READY";
    private static long lastTxMs = 0L, lastRxMs = 0L, lastShadeMs = 0L, reconnStartMs = 0L, lastCloseMs = 0L, currentDelayAfter = 24L;
    private static final StringBuilder rxAccum = new StringBuilder();
    private static Runnable cccdRetryTask;

    private static boolean mLight = false, mMic = false, mCompass = false, m3d = false;
    private static boolean mTheft = false, mClap = false, mEco = false, mSnd = false;
    private static boolean mFlip = true, mDisp = true, mShut = false;
    private static int mLive = 0, mMode = 0;
    private static String mThresh = "";

    public static volatile boolean prefEnabled = true, prefCalls = true, prefCallBuzz = true;
    public static volatile boolean prefWa = true, prefSms = true, prefOther = false;
    public static volatile boolean prefMaps = true, prefBat = true, prefRemote = false;

    public static void setUiListener(UiListener l) { uiListener = l; }
    public static boolean isConnected() { return connected; }
    public static boolean isReconnecting() { return reconnecting; }
    public static String getTargetDevId() { return targetDevId; }
    public static String getTargetDevName() { return targetDevName; }
    public static int getLastRssi() { return lastRssi; }
    public static String getLastZone() { return lastZone; }
    public static boolean isRecOn() { return recOn; }

    public static void syncPrefs(boolean en, boolean calls, boolean callBuzz, boolean wa, boolean sms, boolean other, boolean maps, boolean bat, boolean remote) {
        prefEnabled = en; prefCalls = calls; prefCallBuzz = callBuzz;
        prefWa = wa; prefSms = sms; prefOther = other;
        prefMaps = maps; prefBat = bat; prefRemote = remote;
        mainH.post(() -> updateShadeNow(null, true));
    }

    public static void syncModeState(boolean light, boolean mic, boolean compass, int live, boolean mpu3d,
                                     boolean theft, boolean clap, boolean eco, boolean snd,
                                     boolean flip, boolean disp, boolean shut, int mode, String thresh) {
        mainH.post(() -> {
            mLight = light; mMic = mic; mCompass = compass; mLive = live; m3d = mpu3d;
            mTheft = theft; mClap = clap; mEco = eco; mSnd = snd;
            mFlip = flip; mDisp = disp; mShut = shut; mMode = mode;
            mThresh = thresh == null ? "" : thresh.trim();
            theftOn = theft; dispOn = disp;
            updateShadeNow(null, true);
        });
    }

    public static void emitVoiceState(boolean on, String log) {
        emitState(null, null, null, null, null, recOn, on, log, null);
    }

    private static void pulseWake(long ms) {
        try {
            if (appCtx == null) return;
            PowerManager pm = (PowerManager) appCtx.getSystemService(Context.POWER_SERVICE);
            if (pm != null) {
                PowerManager.WakeLock wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "CHAOSv12::BleRx");
                wl.setReferenceCounted(false);
                wl.acquire(ms);
            }
        } catch (Exception ignored) {}
    }

    private static void emitState(Boolean conn, Boolean reconning, Boolean reconned, Integer rssi, String zone, Boolean rec, Boolean voiceOn, String log, String phase) {
        UiListener l = uiListener;
        if (l != null) {
            try { l.onState(conn, reconning, reconned, rssi, zone, rec, voiceOn, log, phase); } catch (Exception ignored) {}
        }
    }

    private static final Runnable txWatchdog = () -> { txBusy = false; currentChunk = null; drainTx(); };
    private static final Runnable rssiWatchdog = () -> { rssiBusy = false; if (!txBusy && !txQueue.isEmpty()) drainTx(); };

    private static final Runnable keepAliveTask = new Runnable() {
        @Override public void run() {
            if (!connected) return;
            long nw = System.currentTimeMillis();
            if ((nw - lastRxMs) > DEAD_LINK_MS) {
                triggerLinkLost("micro:bit stopped responding · Reconnecting...");
                return;
            }
            if ((nw - lastRxMs) > 9500L && txQueue.size() < 4) enqueueLine("K", 40L);
            mainH.postDelayed(this, 8500L);
        }
    };

    @SuppressWarnings("MissingPermission")
    private static final Runnable rssiTask = new Runnable() {
        @Override public void run() {
            if (!connected || activeGatt == null) return;
            if (!txBusy && txQueue.isEmpty() && !rssiBusy && (System.currentTimeMillis() - lastTxMs) > 1200L) {
                try {
                    rssiBusy = true;
                    mainH.removeCallbacks(rssiWatchdog);
                    mainH.postDelayed(rssiWatchdog, 1600L);
                    if (!activeGatt.readRemoteRssi()) { rssiBusy = false; mainH.removeCallbacks(rssiWatchdog); }
                } catch (Exception ignored) { rssiBusy = false; mainH.removeCallbacks(rssiWatchdog); }
            }
            mainH.postDelayed(this, 6000L);
        }
    };

    private static final Runnable connTimeoutTask = () -> {
        if (pendingConnCb != null) {
            ConnectCallback cb = pendingConnCb; pendingConnCb = null;
            closeGatt(false); cb.onError("BLE connection timeout");
        }
    };

    private static final Runnable reconnTask = () -> {
        if (manualDisc || connected || targetDevId.isEmpty() || appCtx == null) return;
        if (reconnStartMs > 0L && (System.currentTimeMillis() - reconnStartMs) > RECONN_CAP_MS) {
            stopEverythingClean("Reconnect timed out · Service stopped", false); return;
        }
        startGattAttempt(false);
    };

    private static final Runnable mapClearTask = () -> {
        customMask = -1;
        if (connected) { enqueueLine("E:0", 60L); updateShadeNow(null, true); }
    };

    private static void triggerLinkLost(String reason) {
        if (!connected && pendingConnCb == null) return;
        connected = false; callBuzzed = false; callActive = false; lastRssi = 0;
        closeGatt(false);
        if (manualDisc) return;
        reconnecting = true;
        if (reconnStartMs == 0L) reconnStartMs = System.currentTimeMillis();
        updateShadeNow("LINK LOST · RECONNECTING...", true);
        emitState(false, true, false, 0, "RECONNECT", recOn, ChaosVoiceEngine.isActive(), reason, null);
        mainH.removeCallbacks(reconnTask); mainH.postDelayed(reconnTask, 3500L);
    }

    private static void stopEverythingClean(String logMsg, boolean graceful) {
        connected = false; reconnecting = false; wasConnectedOnce = false; reconnStartMs = 0L;
        callBuzzed = false; callActive = false; lastRssi = 0;
        mainH.removeCallbacks(reconnTask); mainH.removeCallbacks(connTimeoutTask); mainH.removeCallbacks(mapClearTask);
        closeGatt(graceful);
        if (appCtx != null && !ChaosVoiceEngine.isActive()) {
            try { ChaosKeepAliveService.stopClean(appCtx); } catch (Exception ignored) {}
        } else { updateShadeNow("DISCONNECTED · READY", true); }
        emitState(false, false, false, 0, "OFFLINE", recOn, ChaosVoiceEngine.isActive(), logMsg, null);
    }

    public static void onBluetoothOff() {
        mainH.post(() -> { manualDisc = true; stopEverythingClean("Bluetooth turned OFF · Cleared notification", false); });
    }

    @SuppressWarnings("MissingPermission")
    private static void refreshGattCache(BluetoothGatt gatt) {
        try { Method m = gatt.getClass().getMethod("refresh"); m.invoke(gatt); } catch (Exception ignored) {}
    }

    @SuppressWarnings("MissingPermission")
    private static void closeGatt(boolean graceful) {
        if (cccdRetryTask != null) { mainH.removeCallbacks(cccdRetryTask); cccdRetryTask = null; }
        cccdRetries = 0;
        final BluetoothGatt g = activeGatt;
        activeGatt = null; txNotifyChar = null; rxWriteChar = null; currentChunk = null;
        txQueue.clear(); txBusy = false; rssiBusy = false;
        mainH.removeCallbacks(txWatchdog); mainH.removeCallbacks(rssiWatchdog);
        mainH.removeCallbacks(keepAliveTask); mainH.removeCallbacks(rssiTask);
        if (g != null) {
            lastCloseMs = System.currentTimeMillis();
            try { g.disconnect(); } catch (Exception ignored) {}
            if (graceful) { mainH.postDelayed(() -> { try { g.close(); } catch (Exception ignored) {} }, 220L); }
            else { try { refreshGattCache(g); } catch (Exception ignored) {} try { g.close(); } catch (Exception ignored) {} }
        }
    }
`);
// PATCH-ANDROID PART 6/14 (V12.7 — ChaosNativeBle 2/4: WRITE_TYPE_DEFAULT + BUSY RETRY + CLEAN RECONNECT)
fs.appendFileSync(nativeBlePath, `
    public static void connect(final Context ctx, final String deviceId, final String name, final ConnectCallback cb) {
        appCtx = ctx.getApplicationContext();
        mainH.post(() -> {
            String newId = deviceId == null ? "" : deviceId.trim();
            String newName = (name == null || name.isEmpty()) ? "BBC micro:bit" : name;
            if (newId.isEmpty()) { cb.onError("Invalid BLE device ID"); return; }
            if (connected && activeGatt != null && rxWriteChar != null && txNotifyChar != null && newId.equalsIgnoreCase(targetDevId)) {
                manualDisc = false; reconnecting = false;
                lastRxMs = System.currentTimeMillis();
                cb.onSuccess();
                emitState(true, false, false, lastRssi, lastZone, recOn, ChaosVoiceEngine.isActive(), "Re-attached to active Native BLE", null);
                return;
            }
            targetDevId = newId;
            targetDevName = newName;
            manualDisc = false; reconnecting = false;
            reconnStartMs = 0L; gatt133Retries = 0; txOkCount = 0;
            mainH.removeCallbacks(reconnTask);
            mainH.removeCallbacks(connTimeoutTask);
            if (Build.VERSION.SDK_INT >= 31 && ContextCompat.checkSelfPermission(appCtx, Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED) {
                cb.onError("Grant Nearby Devices (Bluetooth) permission");
                return;
            }
            try { ContextCompat.startForegroundService(appCtx, new Intent(appCtx, ChaosKeepAliveService.class)); } catch (Exception ignored) {}
            long sinceClose = System.currentTimeMillis() - lastCloseMs;
            long waitMs = sinceClose < 380L ? (380L - sinceClose) : 0L;
            pendingConnCb = cb;
            mainH.postDelayed(connTimeoutTask, 6500L + waitMs);
            if (waitMs > 0L) {
                mainH.postDelayed(() -> { if (!manualDisc && pendingConnCb == cb) startGattAttempt(true); }, waitMs);
            } else {
                startGattAttempt(true);
            }
        });
    }

    public static void disconnect(final Context ctx) {
        if (ctx != null) appCtx = ctx.getApplicationContext();
        mainH.post(() -> {
            manualDisc = true;
            if (pendingConnCb != null) {
                ConnectCallback cb = pendingConnCb;
                pendingConnCb = null;
                cb.onError("Disconnected");
            }
            stopEverythingClean("Disconnected", true);
        });
    }

    @SuppressWarnings("MissingPermission")
    public static void setPriority(final boolean high) {
        mainH.post(() -> {
            try {
                if (connected && activeGatt != null) {
                    activeGatt.requestConnectionPriority(high ? BluetoothGatt.CONNECTION_PRIORITY_HIGH : BluetoothGatt.CONNECTION_PRIORITY_BALANCED);
                }
            } catch (Exception ignored) {}
        });
    }

    public static void writeFromUi(final String line) {
        if (line == null || line.trim().isEmpty()) return;
        mainH.post(() -> {
            String up = line.trim().toUpperCase();
            if ("Y:1".equals(up)) mLight = true; else if ("Y:0".equals(up)) mLight = false;
            else if ("1:1".equals(up)) mMic = true; else if ("1:0".equals(up)) mMic = false;
            else if ("I:1".equals(up)) mCompass = true; else if ("I:0".equals(up)) mCompass = false;
            else if (up.startsWith("L:")) { try { mLive = Integer.parseInt(up.substring(2)); } catch (Exception ignored) {} }
            else if ("3:1".equals(up)) m3d = true; else if ("3:0".equals(up)) m3d = false;
            else if ("G:1".equals(up)) { mTheft = true; theftOn = true; mMode = 9; updateShadeNow(null, true); }
            else if ("G:0".equals(up)) { mTheft = false; theftOn = false; if (mMode == 9) mMode = 0; updateShadeNow(null, true); }
            else if ("N:1".equals(up)) { mClap = true; mMode = 7; }
            else if ("N:0".equals(up)) { mClap = false; if (mMode == 7) mMode = 0; }
            else if ("J:1".equals(up)) mEco = true; else if ("J:0".equals(up)) mEco = false;
            else if ("C:1".equals(up)) mSnd = true; else if ("C:0".equals(up)) mSnd = false;
            else if ("O:1".equals(up)) mFlip = true; else if ("O:0".equals(up)) mFlip = false;
            else if ("D:0".equals(up)) { mDisp = false; dispOn = false; updateShadeNow(null, true); }
            else if ("D:1".equals(up)) { mDisp = true; dispOn = true; updateShadeNow(null, true); }
            else if ("H:1".equals(up)) mShut = true; else if ("H:0".equals(up)) mShut = false;
            else if (up.startsWith("M:")) { try { mMode = Integer.parseInt(up.substring(2)); mTheft = (mMode == 9); theftOn = mTheft; mClap = (mMode == 7); } catch (Exception ignored) {} }
            else if (up.startsWith("U:")) mThresh = up.substring(2);
            else if ("X".equals(up) || "X:0".equals(up)) { mTheft = false; theftOn = false; mClap = false; mMode = 0; }
            else if ("E:0".equals(up)) { customMask = -1; updateShadeNow(null, true); }
            else if (up.startsWith("E:") && up.length() >= 27) { customMask = hex25ToMask(up.substring(2)); updateShadeNow(null, false); }
            enqueueLine(line.trim(), 30L);
        });
    }

    private static void replayModesAfterReconnect() {
        List<String> cmds = new ArrayList<>();
        if (mLight) cmds.add("Y:1");
        if (mMic) cmds.add("1:1");
        if (mCompass) cmds.add("I:1");
        if (mLive > 0) cmds.add("L:" + mLive);
        if (m3d) cmds.add("3:1");
        if (mTheft) cmds.add("G:1");
        if (mClap) cmds.add("N:1");
        if (mEco) cmds.add("J:1");
        if (mSnd) cmds.add("C:1");
        if (!mFlip) cmds.add("O:0");
        if (!mDisp) cmds.add("D:0");
        if (mShut) cmds.add("H:1");
        if (recOn) cmds.add("4:1");
        if (!mThresh.isEmpty()) cmds.add("U:" + mThresh);
        if (mMode > 0 && !mTheft && !mClap) cmds.add("M:" + mMode);
        cmds.add("S");
        for (String c : cmds) enqueueLine(c, 85L);
    }

    private static void enqueueLine(String line, long delayAfterMs) {
        if (!connected || rxWriteChar == null || activeGatt == null) return;
        byte[] raw = (line.endsWith("\\n") ? line : (line + "\\n")).getBytes(StandardCharsets.UTF_8);
        for (int i = 0; i < raw.length; i += 20) {
            int len = Math.min(20, raw.length - i);
            byte[] part = new byte[len];
            System.arraycopy(raw, i, part, 0, len);
            boolean last = (i + 20 >= raw.length);
            txQueue.add(new TxChunk(part, last ? delayAfterMs : 28L));
        }
        if (!txBusy) drainTx();
    }

    @SuppressWarnings({"MissingPermission", "deprecation"})
    private static void drainTx() {
        if (!connected || activeGatt == null || rxWriteChar == null) { txBusy = false; currentChunk = null; txQueue.clear(); return; }
        if (rssiBusy) { mainH.postDelayed(ChaosNativeBle::drainTx, 70L); return; }
        TxChunk next = txQueue.poll();
        if (next == null) { txBusy = false; currentChunk = null; return; }
        txBusy = true;
        currentChunk = next;
        lastTxMs = System.currentTimeMillis();
        currentDelayAfter = next.delayAfter;
        int wType = useNoRespWrite
            ? BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE
            : BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT;
        int code = 0;
        boolean ok = false;
        try {
            if (Build.VERSION.SDK_INT >= 33) {
                code = activeGatt.writeCharacteristic(rxWriteChar, next.data, wType);
                ok = (code == 0);
            } else {
                rxWriteChar.setWriteType(wType);
                rxWriteChar.setValue(next.data);
                ok = activeGatt.writeCharacteristic(rxWriteChar);
                code = ok ? 0 : -1;
            }
        } catch (Exception ignored) { ok = false; code = -2; }
        if (!ok) {
            txBusy = false;
            currentChunk = null;
            if (next.retries < 3) {
                next.retries++;
                if (code != 201) useNoRespWrite = !useNoRespWrite;
                txQueue.addFirst(next);
                mainH.postDelayed(ChaosNativeBle::drainTx, code == 201 ? 95L : 65L);
            } else {
                emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "TX write err (" + code + ")", null);
                mainH.postDelayed(ChaosNativeBle::drainTx, 40L);
            }
            return;
        }
        mainH.removeCallbacks(txWatchdog);
        mainH.postDelayed(txWatchdog, Math.max(280L, next.delayAfter + 200L));
    }

    @SuppressWarnings("MissingPermission")
    private static void startGattAttempt(boolean isFresh) {
        closeGatt(false);
        try {
            BluetoothManager bm = (BluetoothManager) appCtx.getSystemService(Context.BLUETOOTH_SERVICE);
            BluetoothAdapter ba = bm != null ? bm.getAdapter() : null;
            if (ba == null || !ba.isEnabled()) {
                if (pendingConnCb != null) { ConnectCallback cb = pendingConnCb; pendingConnCb = null; cb.onError("Bluetooth is OFF"); }
                else stopEverythingClean("Bluetooth is OFF", false);
                return;
            }
            BluetoothDevice dev = ba.getRemoteDevice(targetDevId);
            if (Build.VERSION.SDK_INT >= 23) activeGatt = dev.connectGatt(appCtx, false, gattCb, BluetoothDevice.TRANSPORT_LE);
            else activeGatt = dev.connectGatt(appCtx, false, gattCb);
        } catch (Exception e) {
            if (pendingConnCb != null) { ConnectCallback cb = pendingConnCb; pendingConnCb = null; cb.onError("BLE open err: " + e.getMessage()); }
            else if (!manualDisc) mainH.postDelayed(reconnTask, 4500L);
        }
    }

    @SuppressWarnings({"MissingPermission", "deprecation"})
    private static void enableCccd(final BluetoothGatt gatt) {
        if (gatt != activeGatt || txNotifyChar == null) return;
        gatt.setCharacteristicNotification(txNotifyChar, true);
        BluetoothGattDescriptor cccd = txNotifyChar.getDescriptor(CCCD_UUID);
        if (cccd == null) { onLinkReady(); return; }
        byte[] val = (txNotifyChar.getProperties() & BluetoothGattCharacteristic.PROPERTY_INDICATE) != 0
            ? BluetoothGattDescriptor.ENABLE_INDICATION_VALUE
            : BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE;
        boolean ok = false;
        try {
            if (Build.VERSION.SDK_INT >= 33) ok = gatt.writeDescriptor(cccd, val) == 0;
            else { cccd.setValue(val); ok = gatt.writeDescriptor(cccd); }
        } catch (Exception ignored) { ok = false; }
        if (!ok) {
            if (cccdRetries < 3) {
                cccdRetries++;
                if (cccdRetryTask != null) mainH.removeCallbacks(cccdRetryTask);
                cccdRetryTask = () -> enableCccd(gatt);
                mainH.postDelayed(cccdRetryTask, 260L * cccdRetries);
            } else { onLinkReady(); }
        }
    }

    private static void onLinkReady() {
        connected = true; reconnecting = false;
        cccdRetries = 0; gatt133Retries = 0; reconnStartMs = 0L; txOkCount = 0; rssiBusy = false;
        lastRxMs = System.currentTimeMillis(); lastTxMs = lastRxMs;
        mainH.removeCallbacks(connTimeoutTask);
        mainH.removeCallbacks(reconnTask);
        boolean isReconn = wasConnectedOnce && (pendingConnCb == null);
        wasConnectedOnce = true;
        if (pendingConnCb != null) { ConnectCallback cb = pendingConnCb; pendingConnCb = null; cb.onSuccess(); }
        mainH.removeCallbacks(keepAliveTask); mainH.postDelayed(keepAliveTask, 8500L);
        mainH.removeCallbacks(rssiTask); mainH.postDelayed(rssiTask, 3500L);
        if (isReconn) mainH.postDelayed(ChaosNativeBle::replayModesAfterReconnect, 520L);
        updateShadeNow("NATIVE BLE ACTIVE · 24/7 ENGINE", true);
        emitState(true, false, isReconn, lastRssi, lastZone, recOn, ChaosVoiceEngine.isActive(), isReconn ? "Native BLE reconnected & synced modes" : ("Connected (" + (useNoRespWrite ? "TX:NR" : "TX:RSP") + ")"), null);
    }
`);
// PATCH-ANDROID PART 7/14 (V12.7 — ChaosNativeBle 3/4: AUTO-DETECT CHARS + TX ACK RETRY + SHADE)
fs.appendFileSync(nativeBlePath, `
    private static final BluetoothGattCallback gattCb = new BluetoothGattCallback() {
        @SuppressWarnings("MissingPermission")
        @Override
        public void onConnectionStateChange(BluetoothGatt gatt, int status, int newState) {
            mainH.post(() -> {
                if (gatt != activeGatt) return;
                if (newState == BluetoothProfile.STATE_CONNECTED && status == BluetoothGatt.GATT_SUCCESS) {
                    cccdRetries = 0;
                    mainH.postDelayed(() -> {
                        if (gatt == activeGatt) {
                            try { gatt.discoverServices(); } catch (Exception e) { closeGatt(false); }
                        }
                    }, 220L);
                } else if (newState == BluetoothProfile.STATE_DISCONNECTED || status != BluetoothGatt.GATT_SUCCESS) {
                    connected = false;
                    callBuzzed = false; callActive = false; lastRssi = 0; rssiBusy = false;
                    closeGatt(false);
                    if (pendingConnCb != null) {
                        if (!manualDisc && gatt133Retries < 1) {
                            gatt133Retries++;
                            mainH.postDelayed(() -> {
                                if (!manualDisc && pendingConnCb != null) startGattAttempt(true);
                            }, 550L);
                            return;
                        }
                        mainH.removeCallbacks(connTimeoutTask);
                        ConnectCallback cb = pendingConnCb;
                        pendingConnCb = null;
                        cb.onError("BLE connect failed (status " + status + ")");
                        return;
                    }
                    if (!manualDisc) {
                        reconnecting = true;
                        if (reconnStartMs == 0L) reconnStartMs = System.currentTimeMillis();
                        updateShadeNow("LINK DROPPED · RECONNECTING...", true);
                        emitState(false, true, false, 0, "RECONNECT", recOn, ChaosVoiceEngine.isActive(), "Native BLE dropped · retrying in background...", null);
                        mainH.removeCallbacks(reconnTask);
                        mainH.postDelayed(reconnTask, 3500L);
                    }
                }
            });
        }

        @SuppressWarnings("MissingPermission")
        @Override
        public void onServicesDiscovered(BluetoothGatt gatt, int status) {
            mainH.post(() -> {
                if (gatt != activeGatt) return;
                if (status != BluetoothGatt.GATT_SUCCESS) {
                    if (pendingConnCb != null) { ConnectCallback cb = pendingConnCb; pendingConnCb = null; cb.onError("Service discovery failed (" + status + ")"); closeGatt(false); }
                    else triggerLinkLost("Service discovery failed · Reconnecting...");
                    return;
                }
                BluetoothGattService svc = gatt.getService(UART_SVC);
                if (svc == null) {
                    if (pendingConnCb != null) { ConnectCallback cb = pendingConnCb; pendingConnCb = null; cb.onError("micro:bit UART service not found"); closeGatt(false); }
                    else triggerLinkLost("UART service missing · Reconnecting...");
                    return;
                }
                BluetoothGattCharacteristic foundNotify = svc.getCharacteristic(UART_TX_NOTIFY);
                BluetoothGattCharacteristic foundWrite = svc.getCharacteristic(UART_RX_WRITE);
                if (foundNotify != null && (foundNotify.getProperties() & (BluetoothGattCharacteristic.PROPERTY_NOTIFY | BluetoothGattCharacteristic.PROPERTY_INDICATE)) == 0) foundNotify = null;
                if (foundWrite != null && (foundWrite.getProperties() & (BluetoothGattCharacteristic.PROPERTY_WRITE | BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE)) == 0) foundWrite = null;
                if (foundNotify == null || foundWrite == null) {
                    for (BluetoothGattCharacteristic ch : svc.getCharacteristics()) {
                        int pr = ch.getProperties();
                        if (foundNotify == null && ((pr & BluetoothGattCharacteristic.PROPERTY_NOTIFY) != 0 || (pr & BluetoothGattCharacteristic.PROPERTY_INDICATE) != 0)) foundNotify = ch;
                        if (foundWrite == null && ((pr & BluetoothGattCharacteristic.PROPERTY_WRITE) != 0 || (pr & BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE) != 0)) foundWrite = ch;
                    }
                }
                txNotifyChar = foundNotify;
                rxWriteChar = foundWrite;
                if (txNotifyChar == null || rxWriteChar == null) {
                    if (pendingConnCb != null) { ConnectCallback cb = pendingConnCb; pendingConnCb = null; cb.onError("UART characteristics missing"); closeGatt(false); }
                    else triggerLinkLost("UART chars missing · Reconnecting...");
                    return;
                }
                int wp = rxWriteChar.getProperties();
                useNoRespWrite = (wp & BluetoothGattCharacteristic.PROPERTY_WRITE) == 0;
                cccdRetries = 0;
                enableCccd(gatt);
            });
        }

        @Override
        public void onDescriptorWrite(BluetoothGatt gatt, BluetoothGattDescriptor descriptor, int status) {
            mainH.post(() -> {
                if (gatt != activeGatt) return;
                if (status != BluetoothGatt.GATT_SUCCESS && cccdRetries < 3) {
                    cccdRetries++;
                    if (cccdRetryTask != null) mainH.removeCallbacks(cccdRetryTask);
                    cccdRetryTask = () -> enableCccd(gatt);
                    mainH.postDelayed(cccdRetryTask, 280L * cccdRetries);
                    return;
                }
                onLinkReady();
            });
        }

        @Override
        public void onCharacteristicWrite(BluetoothGatt gatt, BluetoothGattCharacteristic c, int status) {
            mainH.post(() -> {
                if (gatt != activeGatt) return;
                mainH.removeCallbacks(txWatchdog);
                TxChunk done = currentChunk;
                currentChunk = null;
                if (status != BluetoothGatt.GATT_SUCCESS && done != null && done.retries < 2) {
                    done.retries++;
                    useNoRespWrite = !useNoRespWrite;
                    txQueue.addFirst(done);
                    txBusy = false;
                    emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "TX retry (st " + status + " -> " + (useNoRespWrite ? "NR" : "RSP") + ")", null);
                    mainH.postDelayed(ChaosNativeBle::drainTx, 60L);
                    return;
                }
                if (status == BluetoothGatt.GATT_SUCCESS) {
                    txOkCount++;
                    if (txOkCount == 1) {
                        emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "TX ACK OK (" + (useNoRespWrite ? "NR" : "RSP") + ") · Two-way BLE active", null);
                    }
                } else {
                    emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "TX GATT err: " + status, null);
                }
                long wait = Math.max(24L, currentDelayAfter);
                currentDelayAfter = 24L;
                mainH.postDelayed(txWatchdog, wait);
            });
        }

        @Override
        public void onReadRemoteRssi(BluetoothGatt gatt, int rssi, int status) {
            mainH.post(() -> {
                rssiBusy = false;
                mainH.removeCallbacks(rssiWatchdog);
                if (gatt != activeGatt) return;
                if (status == BluetoothGatt.GATT_SUCCESS) {
                    lastRssi = rssi;
                    lastZone = rssi > -62 ? "CLOSE" : (rssi > -78 ? "NEAR" : "FAR");
                    updateShadeNow(null, false);
                    emitState(true, false, false, rssi, lastZone, recOn, ChaosVoiceEngine.isActive(), null, null);
                }
                if (!txBusy && !txQueue.isEmpty()) drainTx();
            });
        }

        @Override
        public void onCharacteristicChanged(BluetoothGatt gatt, BluetoothGattCharacteristic c, byte[] value) {
            onIncomingBytes(value);
        }

        @SuppressWarnings("deprecation")
        @Override
        public void onCharacteristicChanged(BluetoothGatt gatt, BluetoothGattCharacteristic c) {
            if (Build.VERSION.SDK_INT < 33) onIncomingBytes(c.getValue());
        }
    };

    private static void onIncomingBytes(final byte[] data) {
        if (data == null || data.length == 0) return;
        final String chunk = new String(data, StandardCharsets.UTF_8);
        mainH.post(() -> {
            lastRxMs = System.currentTimeMillis();
            rxAccum.append(chunk);
            int idx;
            while ((idx = rxAccum.indexOf("\\n")) >= 0) {
                String line = rxAccum.substring(0, idx).replace("\\r", "").trim();
                rxAccum.delete(0, idx + 1);
                if (!line.isEmpty()) processRxLine(line);
            }
            if (rxAccum.length() > 256) rxAccum.setLength(0);
        });
    }

    private static String cleanBit(String s, int maxLen) {
        if (s == null) return "";
        String cleaned = s.toUpperCase().replaceAll("[^A-Z0-9 :+/'!.?-]", " ").replaceAll("\\\\s+", " ").trim();
        return cleaned.length() > maxLen ? cleaned.substring(0, maxLen) : cleaned;
    }

    private static int hex25ToMask(String h) {
        int m = 0;
        for (int i = 0; i < 25 && i < h.length(); i++) {
            char c = h.charAt(i);
            if (c != '0' && c > 32) m |= (1 << (24 - i));
        }
        return m;
    }

    private static String iconFor(String k) {
        if ("call".equals(k)) return "0FF000F0000F0000F0F000FF0";
        if ("wa".equals(k)) return "0FFF0F000FF0F0F0FFF0F0000";
        if ("sms".equals(k)) return "FFFFFFF0FFF0F0FF000FFFFFF";
        if ("bat".equals(k)) return "00F000FFF00FFF00FFF00FFF0";
        if ("up".equals(k)) return "00F000FFF0F0F0F00F0000F00";
        if ("left".equals(k)) return "00F000F000FFFFF0F00000F00";
        if ("right".equals(k)) return "00F00000F0FFFFF000F000F00";
        if ("uturn".equals(k)) return "0FFF0F000FF000F0F00F0000F";
        return "";
    }

    private static void sendIconThenText(String iconKey, String textLine) {
        String ic = iconFor(iconKey);
        if (!ic.isEmpty()) {
            customMask = hex25ToMask(ic);
            enqueueLine("E:" + ic, 850L);
            updateShadeNow(null, true);
        }
        enqueueLine("G:" + textLine, 150L);
        mainH.postDelayed(() -> { customMask = -1; }, 4500L);
    }

    private static void updateShadeNow(String customLine, boolean force) {
        long nw = System.currentTimeMillis();
        if (!force && customLine == null && (nw - lastShadeMs) < 3500L) return;
        lastShadeMs = nw;
        String owner = ChaosAlertHub.getUserName(appCtx).toUpperCase();
        String sig = lastRssi != 0 ? (lastRssi + " dBm (" + lastZone + ")") : (connected ? "LINK ACTIVE" : (ChaosVoiceEngine.isActive() ? "HEY BIT MIC ON" : "RECONNECTING"));
        String sens = lastTemp > -900 ? (" · " + lastTemp + "°C · " + lastSteps + " ST") : (" · " + owner);
        String recTag = recOn ? " · REC ●" : (ChaosVoiceEngine.isActive() ? " · MIC ON" : "");
        String line1 = customLine != null ? customLine : (sig + sens + recTag);
        String recRow = recOn ? "\\nAUDIO  ▸ RECORDING ACTIVE (HOLD A 6S TO STOP)" : (ChaosVoiceEngine.isActive() ? "\\nVOICE  ▸ HEY BIT LISTENING" : "");
        String big = "OWNER  ▸ " + owner + "   |   SIGNAL ▸ " + sig + recRow
            + "\\nGUARD  ▸ " + (theftOn ? "ARMED" : "DISARMED") + "   |   LED ▸ " + (dispOn ? "ON" : "OFF")
            + "\\nALERTS ▸ " + (prefEnabled ? "CALLS · WA · MAPS READY" : "PAUSED");
        int mask = !dispOn ? 0 : (recOn ? 17056260 : customMask);
        ChaosKeepAliveService.updateLive(line1, big, theftOn || recOn, dispOn, mask);
    }
`);
// PATCH-ANDROID PART 8/14 (V12.7 — ChaosNativeBle 4/4: 2xA LOCK + VOICE + RX + ALERTS)
fs.appendFileSync(nativeBlePath, `
    public static void executeVoiceAction(final Context ctx, final String cmd) {
        if (ctx != null) appCtx = ctx.getApplicationContext();
        mainH.post(() -> {
            if (appCtx == null || cmd == null) return;
            String c = cmd.toLowerCase();
            if ("theft".equals(c)) {
                mTheft = true; theftOn = true; mClap = false; mMode = 9;
                if (connected) enqueueLine("G:1", 80L);
                updateShadeNow("VOICE: THEFT MODE ARMED", true);
                emitState(connected, false, false, null, null, recOn, true, "Hey Bit: Switched to THEFT mode", null);
            } else if ("clap".equals(c)) {
                mClap = true; mTheft = false; theftOn = false; mMode = 7;
                if (connected) enqueueLine("N:1", 80L);
                updateShadeNow("VOICE: CLAP MODE ACTIVE", true);
                emitState(connected, false, false, null, null, recOn, true, "Hey Bit: Switched to CLAP mode", null);
            } else if ("eco".equals(c)) {
                mEco = true;
                if (connected) enqueueLine("J:1", 80L);
                emitState(connected, false, false, null, null, recOn, true, "Hey Bit: ECO mode ON", null);
            } else if ("pedometer".equals(c)) {
                mMode = 8; mTheft = false; theftOn = false; mClap = false;
                if (connected) enqueueLine("M:8", 80L);
                emitState(connected, false, false, null, null, recOn, true, "Hey Bit: Pedometer mode", null);
            } else if ("compass".equals(c)) {
                mCompass = true; mMode = 11;
                if (connected) enqueueLine("M:11", 80L);
                emitState(connected, false, false, null, null, recOn, true, "Hey Bit: Compass mode", null);
            } else if ("normal".equals(c) || "disarm".equals(c)) {
                mTheft = false; theftOn = false; mClap = false; mMode = 0;
                ChaosBgPlugin.stopAlarmInternal(appCtx);
                if (connected) { enqueueLine("X:0", 80L); enqueueLine("P:0", 80L); }
                updateShadeNow("VOICE: NORMAL MODE", true);
                emitState(connected, false, false, null, null, recOn, true, "Hey Bit: Normal / Disarmed", "disarm");
            } else if ("screen_off".equals(c)) {
                mDisp = false; dispOn = false;
                if (connected) enqueueLine("D:0", 80L);
                ChaosAccessService.lockPhoneScreen(appCtx);
                updateShadeNow("VOICE: SCREEN OFF", true);
                emitState(connected, false, false, null, null, recOn, true, "Hey Bit: Screen OFF", null);
            } else if ("screen_on".equals(c)) {
                mDisp = true; dispOn = true;
                if (connected) enqueueLine("D:1", 80L);
                ChaosBgPlugin.wakeScreenPublic(appCtx);
                updateShadeNow("VOICE: SCREEN ON", true);
                emitState(connected, false, false, null, null, recOn, true, "Hey Bit: Screen ON", null);
            } else if ("screenshot".equals(c)) {
                boolean ok = ChaosAccessService.captureScreen(appCtx);
                emitState(connected, false, false, null, null, recOn, true, ok ? "Hey Bit: Screenshot saved" : "Enable Lock & Screenshot Access in HUB", null);
            } else if ("photo".equals(c)) {
                boolean ok = ChaosSelfieCapture.capture(appCtx);
                emitState(connected, false, false, null, null, recOn, true, ok ? "Hey Bit: Photo saved to Pictures/CHAOS" : "Grant Camera permission in HUB", null);
            }
        });
    }

    private static void processRxLine(String ln) {
        UiListener l = uiListener;
        if (l != null) { try { l.onRxLine(ln); } catch (Exception ignored) {} }
        if (appCtx == null) return;

        if ("DISARMED".equals(ln)) {
            pulseWake(3000L);
            theftOn = false; mTheft = false; mClap = false; mMode = 0;
            ChaosBgPlugin.stopAlarmInternal(appCtx);
            updateShadeNow("DISARMED FROM MICRO:BIT", true);
            emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "Disarmed from micro:bit (A+B ×2)", "disarm");
        } else if ("FIND:PHONE".equals(ln)) {
            pulseWake(6000L);
            ChaosBgPlugin.startAlarmInternal(appCtx, false, "find");
            updateShadeNow("FIND MY PHONE ACTIVE!", true);
            emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "Find My Phone triggered (6s B hold)", null);
        } else if ("ALM:THEFT".equals(ln) || "ALERT:TOUCH!".equals(ln)) {
            pulseWake(6000L);
            theftOn = true; mTheft = true;
            String why = "ALERT:TOUCH!".equals(ln) ? "TOUCH" : "MOTION";
            ChaosBgPlugin.startAlarmInternal(appCtx, true, "theft");
            updateShadeNow("THEFT ALERT (" + why + ")!", true);
            emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "Anti-Theft (" + why + ") — Alarm Active", null);
        } else if ("ALM:CLAP".equals(ln)) {
            pulseWake(6000L);
            theftOn = true; mClap = true;
            ChaosBgPlugin.startAlarmInternal(appCtx, true, "clap");
            updateShadeNow("CLAP FINDER ALERT!", true);
            emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "Clap Finder — Alarm Active", null);
        } else if ("REC:1".equals(ln)) {
            pulseWake(4000L);
            String err = ChaosRecorder.start(appCtx);
            if (err.isEmpty()) {
                recOn = true;
                updateShadeNow("VOICE RECORDING ● ACTIVE", true);
                emitState(true, false, false, null, null, true, ChaosVoiceEngine.isActive(), "Voice Recording STARTED (Hold A 6s to stop)", null);
            } else {
                recOn = false; enqueueLine("4:0", 80L);
                emitState(true, false, false, null, null, false, ChaosVoiceEngine.isActive(), "Rec failed: " + err, null);
            }
        } else if ("REC:0".equals(ln)) {
            pulseWake(3000L);
            boolean saved = ChaosRecorder.stop(appCtx);
            recOn = false;
            enqueueLine("G:REC SAVED", 140L);
            updateShadeNow(null, true);
            String msg = saved ? ("Audio saved to Music/CHAOS (" + ChaosRecorder.getLastFile() + ")") : "Recording stopped";
            emitState(true, false, false, null, null, false, ChaosVoiceEngine.isActive(), msg, null);
        } else if ("ACT:LOCK".equals(ln)) {
            pulseWake(3000L);
            boolean ok = ChaosAccessService.lockPhoneScreen(appCtx);
            if (!recOn) enqueueLine("G:" + (ok ? "LOCKED" : "ALLOW ACC"), 140L);
            updateShadeNow(ok ? "2×A: SCREEN LOCKED" : "ENABLE LOCK ACCESS IN HUB", true);
            emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), ok ? "2×A: Phone screen locked" : "2×A Lock: Toggle CHAOS PROMISE Accessibility OFF/ON in HUB", null);
        } else if ("ACT:SILENT".equals(ln)) {
            pulseWake(3000L);
            String lbl = ChaosBgPlugin.toggleSilentInternal(appCtx);
            if (!recOn) enqueueLine("G:" + cleanBit(lbl, 18), 140L);
            updateShadeNow("PHONE MODE: " + lbl, true);
            emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "3×A Phone Mode: " + lbl, null);
        } else if ("ACT:CAP".equals(ln)) {
            pulseWake(7000L);
            boolean scrOk = ChaosAccessService.captureScreen(appCtx);
            boolean camPerm = ContextCompat.checkSelfPermission(appCtx, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
            if (camPerm) mainH.postDelayed(() -> ChaosSelfieCapture.capture(appCtx), scrOk ? 500L : 50L);
            String msg = (scrOk && camPerm) ? "Screenshot + Selfie saved"
                : (camPerm ? "Selfie saved · Toggle Accessibility OFF/ON"
                : (scrOk ? "Screenshot saved · Grant Camera perm" : "Enable Camera & Lock/Screenshot Access"));
            if (!recOn) enqueueLine("G:" + (scrOk ? "SNAP OK" : "SELFIE OK"), 140L);
            updateShadeNow("CAPTURED · " + msg, true);
            emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "4×A Capture: " + msg, null);
        } else if ("ACT:AIR".equals(ln)) {
            pulseWake(3000L);
            String lbl = ChaosBgPlugin.toggleDndInternal(appCtx);
            if (!recOn) enqueueLine("G:" + cleanBit(lbl, 16), 140L);
            updateShadeNow("PHONE MODE: " + lbl, true);
            emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "5×A DND: " + lbl, null);
        } else if ("BTN:A".equals(ln)) {
            if (callActive) ChaosBgPlugin.mediaKeyInternal(appCtx, "mute");
            else if (prefRemote) ChaosBgPlugin.mediaKeyInternal(appCtx, "play");
        } else if ("BTN:B".equals(ln) && prefRemote) {
            ChaosBgPlugin.mediaKeyInternal(appCtx, "next");
        } else if ("BTN:L".equals(ln) && prefRemote) {
            ChaosBgPlugin.startAlarmInternal(appCtx, false, "find");
        } else if (ln.startsWith("S:")) {
            try {
                String[] ps = ln.substring(2).split(",");
                if (ps.length >= 4) {
                    lastTemp = Integer.parseInt(ps[0].trim());
                    lastSteps = Integer.parseInt(ps[3].trim());
                }
            } catch (Exception ignored) {}
        }
    }

    public static void handleAlert(String type, String phase, String app, String title, String text) {
        if ("shade".equals(type)) {
            if ("stop_phone".equals(phase)) {
                emitState(connected, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "Phone alarms silenced", "stop_phone");
                return;
            }
            if ("disarm".equals(phase)) {
                theftOn = false; mTheft = false; mClap = false; mMode = 0;
                if (connected) { enqueueLine("X:0", 80L); enqueueLine("P:0", 80L); }
                updateShadeNow(null, true);
                emitState(connected, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "Disarmed Phone, App & micro:bit", "disarm");
                return;
            }
            if (!connected) return;
            if ("disp".equals(phase)) { dispOn = !dispOn; mDisp = dispOn; enqueueLine(dispOn ? "D:1" : "D:0", 80L); updateShadeNow(null, true); }
            else if ("theft".equals(phase)) {
                theftOn = !theftOn; mTheft = theftOn; mMode = theftOn ? 9 : 0;
                enqueueLine(theftOn ? "G:1" : "G:0", 80L);
                if (!theftOn && appCtx != null) ChaosBgPlugin.stopAlarmInternal(appCtx);
                updateShadeNow(null, true);
            } else if ("ping".equals(phase)) {
                enqueueLine("P:1", 650L); enqueueLine("P:0", 80L);
            }
            return;
        }
        if (!connected || !prefEnabled || recOn) return;
        if ("call".equals(type)) {
            if (!prefCalls) return;
            callActive = true;
            String who = cleanBit(title.isEmpty() ? "INCOMING" : title, 18);
            if (who.isEmpty()) who = "INCOMING";
            if ("buzz".equals(phase)) {
                if (prefCallBuzz) { callBuzzed = true; enqueueLine("P:1", 80L); }
                emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "Call: " + who, null);
            } else if ("text".equals(phase)) {
                if (callBuzzed) { callBuzzed = false; enqueueLine("P:0", 80L); }
                sendIconThenText("call", "CALL " + who);
            }
        } else if ("call_end".equals(type)) {
            callActive = false;
            if (callBuzzed) { callBuzzed = false; enqueueLine("P:0", 80L); }
        } else if ("maps".equals(type)) {
            if (!prefMaps) return;
            String ic = iconFor(title);
            if (ic.isEmpty()) return;
            customMask = hex25ToMask(ic);
            updateShadeNow(null, true);
            enqueueLine("E:" + ic, 80L);
            mainH.removeCallbacks(mapClearTask);
            mainH.postDelayed(mapClearTask, 6500L);
            emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "Maps: " + title.toUpperCase(), null);
        } else if ("bat".equals(type)) {
            if (!prefBat) return;
            sendIconThenText("bat", "full".equals(phase) ? "BAT FULL 100" : ("LOW BAT " + title));
        } else if ("msg".equals(type)) {
            if (("wa".equals(app) && !prefWa) || ("sms".equals(app) && !prefSms) || ("other".equals(app) && !prefOther)) return;
            String pfx = "wa".equals(app) ? "WA" : ("sms".equals(app) ? "SMS" : "MSG");
            String s = cleanBit(title, 12), b = cleanBit(text, 18);
            String msg = (!s.isEmpty() && !b.isEmpty()) ? (pfx + " " + s + ": " + b) : (pfx + " " + (!s.isEmpty() ? s : (!b.isEmpty() ? b : "ALERT")));
            if (msg.length() > 32) msg = msg.substring(0, 32);
            sendIconThenText("sms".equals(app) ? "sms" : "wa", msg);
            emitState(true, false, false, null, null, recOn, ChaosVoiceEngine.isActive(), "Alert: " + msg, null);
        }
    }
}
`);
// PATCH-ANDROID PART 9/14 (V12.7 — ChaosVoiceEngine: SILENT MIC RESTART + 15S WINDOW + LIVE LOGS)
fs.writeFileSync(path.join(pkgDir, 'ChaosVoiceEngine.java'), `package ${pkgName};
import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import androidx.core.content.ContextCompat;
import java.util.ArrayList;
import java.util.Locale;

public class ChaosVoiceEngine {
    private static final Handler mainH = new Handler(Looper.getMainLooper());
    private static Context appCtx;
    private static SpeechRecognizer recognizer;
    private static volatile boolean enabled = false;
    private static boolean pausedByRec = false, pausedByCall = false, announcedReady = false;
    private static boolean mutedMusic = false, mutedNotif = false, mutedSys = false;
    private static long lastCmdAt = 0L;

    public static boolean isActive() { return enabled; }

    private static final Runnable restoreBeepTask = () -> restoreBeepStreams();

    private static final Runnable restartTask = () -> {
        if (!enabled || pausedByRec || pausedByCall || appCtx == null) return;
        startListeningInternal();
    };

    private static void muteBeepBriefly() {
        if (appCtx == null || Build.VERSION.SDK_INT < 23) return;
        try {
            AudioManager am = (AudioManager) appCtx.getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return;
            mainH.removeCallbacks(restoreBeepTask);
            if (!mutedMusic && !am.isMusicActive() && !am.isStreamMute(AudioManager.STREAM_MUSIC)) {
                am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_MUTE, 0);
                mutedMusic = true;
            }
            if (!mutedNotif && !am.isStreamMute(AudioManager.STREAM_NOTIFICATION)) {
                am.adjustStreamVolume(AudioManager.STREAM_NOTIFICATION, AudioManager.ADJUST_MUTE, 0);
                mutedNotif = true;
            }
            if (!mutedSys && !am.isStreamMute(AudioManager.STREAM_SYSTEM)) {
                am.adjustStreamVolume(AudioManager.STREAM_SYSTEM, AudioManager.ADJUST_MUTE, 0);
                mutedSys = true;
            }
            mainH.postDelayed(restoreBeepTask, 520L);
        } catch (Exception ignored) {}
    }

    private static void restoreBeepStreams() {
        mainH.removeCallbacks(restoreBeepTask);
        if (appCtx == null || Build.VERSION.SDK_INT < 23) { mutedMusic = false; mutedNotif = false; mutedSys = false; return; }
        try {
            AudioManager am = (AudioManager) appCtx.getSystemService(Context.AUDIO_SERVICE);
            if (am != null) {
                if (mutedMusic) { am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_UNMUTE, 0); mutedMusic = false; }
                if (mutedNotif) { am.adjustStreamVolume(AudioManager.STREAM_NOTIFICATION, AudioManager.ADJUST_UNMUTE, 0); mutedNotif = false; }
                if (mutedSys) { am.adjustStreamVolume(AudioManager.STREAM_SYSTEM, AudioManager.ADJUST_UNMUTE, 0); mutedSys = false; }
            }
        } catch (Exception ignored) { mutedMusic = false; mutedNotif = false; mutedSys = false; }
    }

    public static String start(Context ctx) {
        if (ctx == null) return "Invalid context";
        appCtx = ctx.getApplicationContext();
        if (ContextCompat.checkSelfPermission(appCtx, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) return "NEED_PERM";
        if (!SpeechRecognizer.isRecognitionAvailable(appCtx)) return "Enable Google Speech Services in phone Settings";
        enabled = true; pausedByRec = false; pausedByCall = false; announcedReady = false;
        try { ContextCompat.startForegroundService(appCtx, new Intent(appCtx, ChaosKeepAliveService.class)); } catch (Exception ignored) {}
        mainH.post(() -> {
            mainH.removeCallbacks(restartTask);
            destroyRecognizer();
            startListeningInternal();
        });
        ChaosNativeBle.emitVoiceState(true, "Hey Bit starting silent mic...");
        return "";
    }

    public static void stop(Context ctx) {
        if (ctx != null) appCtx = ctx.getApplicationContext();
        enabled = false; pausedByRec = false; pausedByCall = false; announcedReady = false;
        mainH.post(() -> {
            mainH.removeCallbacks(restartTask);
            destroyRecognizer();
            restoreBeepStreams();
            if (!ChaosNativeBle.isConnected() && !ChaosNativeBle.isReconnecting() && appCtx != null) {
                ChaosKeepAliveService.stopClean(appCtx);
            }
        });
        ChaosNativeBle.emitVoiceState(false, "Hey Bit Live Mic OFF");
    }

    public static void pauseForRecorder() {
        if (!enabled) return;
        pausedByRec = true;
        mainH.post(() -> { mainH.removeCallbacks(restartTask); destroyRecognizer(); restoreBeepStreams(); });
    }

    public static void resumeAfterRecorder(Context ctx) {
        if (ctx != null) appCtx = ctx.getApplicationContext();
        pausedByRec = false;
        if (!enabled || pausedByCall) return;
        mainH.removeCallbacks(restartTask);
        mainH.postDelayed(restartTask, 750L);
    }

    public static void pauseForCall() {
        if (!enabled) return;
        pausedByCall = true;
        mainH.post(() -> { mainH.removeCallbacks(restartTask); destroyRecognizer(); restoreBeepStreams(); });
    }

    public static void resumeAfterCall(Context ctx) {
        if (ctx != null) appCtx = ctx.getApplicationContext();
        pausedByCall = false;
        if (!enabled || pausedByRec) return;
        mainH.removeCallbacks(restartTask);
        mainH.postDelayed(restartTask, 950L);
    }

    private static void pulseWake() {
        try {
            if (appCtx == null) return;
            PowerManager pm = (PowerManager) appCtx.getSystemService(Context.POWER_SERVICE);
            if (pm != null) {
                PowerManager.WakeLock wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "CHAOSv12::HeyBit");
                wl.setReferenceCounted(false);
                wl.acquire(4500L);
            }
        } catch (Exception ignored) {}
    }

    private static void destroyRecognizer() {
        if (recognizer != null) {
            try { recognizer.cancel(); } catch (Exception ignored) {}
            try { recognizer.destroy(); } catch (Exception ignored) {}
            recognizer = null;
        }
    }

    private static void scheduleRestart(long delayMs, boolean recreate) {
        if (!enabled || pausedByRec || pausedByCall) return;
        if (recreate) destroyRecognizer();
        mainH.removeCallbacks(restartTask);
        mainH.postDelayed(restartTask, delayMs);
    }

    private static void startListeningInternal() {
        if (!enabled || pausedByRec || pausedByCall || appCtx == null) return;
        try {
            if (recognizer == null) {
                recognizer = SpeechRecognizer.createSpeechRecognizer(appCtx);
                recognizer.setRecognitionListener(listener);
            }
            String defTag = Locale.getDefault().toLanguageTag();
            String lang = (defTag != null && defTag.toLowerCase(Locale.US).startsWith("en-")) ? defTag : "en-IN";
            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang);
            intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
            intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 15000L);
            intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 15000L);
            intent.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 15000L);
            intent.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, appCtx.getPackageName());
            muteBeepBriefly();
            recognizer.startListening(intent);
        } catch (Exception e) {
            restoreBeepStreams();
            ChaosNativeBle.emitVoiceState(true, "Hey Bit start err: " + e.getMessage());
            scheduleRestart(2200L, true);
        }
    }

    private static String extractAction(String spoken) {
        if (spoken == null) return "";
        String s = spoken.toLowerCase(Locale.US).replaceAll("[^a-z0-9\\\\s]", " ").replaceAll("\\\\s+", " ").trim();
        if (s.isEmpty()) return "";
        String[] wakes = new String[]{
            "hey bit", "hey beat", "hey bet", "hey big", "hey byte", "hey bot", "hey vit", "hey pit",
            "hi bit", "ok bit", "okay bit", "a bit", "hey chaos", "ok chaos"
        };
        String cmd = "";
        for (String w : wakes) {
            int idx = s.indexOf(w);
            if (idx >= 0) { cmd = s.substring(idx + w.length()).trim(); break; }
        }
        if (cmd.isEmpty()) return "";
        if (cmd.contains("screenshot") || cmd.contains("screen shot") || cmd.contains("capture screen")) return "screenshot";
        if (cmd.contains("photo") || cmd.contains("selfie") || cmd.contains("picture") || cmd.contains("click")) return "photo";
        if (cmd.contains("screen off") || cmd.contains("display off") || cmd.contains("turn off screen") || cmd.contains("lock screen")) return "screen_off";
        if (cmd.contains("screen on") || cmd.contains("display on") || cmd.contains("turn on screen") || cmd.contains("wake screen")) return "screen_on";
        if (cmd.contains("theft") || cmd.contains("guard") || cmd.contains("security")) return "theft";
        if (cmd.contains("clap") || cmd.contains("noise")) return "clap";
        if (cmd.contains("eco") || cmd.contains("battery")) return "eco";
        if (cmd.contains("pedometer") || cmd.contains("step")) return "pedometer";
        if (cmd.contains("compass") || cmd.contains("direction")) return "compass";
        if (cmd.contains("normal") || cmd.contains("disarm") || cmd.contains("stop") || cmd.contains("cancel")) return "normal";
        return "";
    }

    private static boolean handleMatches(ArrayList<String> list, boolean isFinal) {
        if (list == null || list.isEmpty()) return false;
        long now = System.currentTimeMillis();
        if ((now - lastCmdAt) < 1800L) return false;
        for (String item : list) {
            String act = extractAction(item);
            if (!act.isEmpty()) {
                lastCmdAt = now;
                pulseWake();
                ChaosNativeBle.executeVoiceAction(appCtx, act);
                if (!isFinal) scheduleRestart(900L, true);
                return true;
            }
        }
        if (isFinal && list.get(0) != null && !list.get(0).trim().isEmpty()) {
            ChaosNativeBle.emitVoiceState(true, "Heard: \\"" + list.get(0).trim() + "\\"");
        }
        return false;
    }

    private static final RecognitionListener listener = new RecognitionListener() {
        @Override public void onReadyForSpeech(Bundle params) {
            mainH.postDelayed(restoreBeepTask, 140L);
            if (!announcedReady) {
                announcedReady = true;
                ChaosNativeBle.emitVoiceState(true, "Hey Bit LISTENING (silent) · Say \\"Hey Bit theft\\"");
            }
        }
        @Override public void onBeginningOfSpeech() {}
        @Override public void onRmsChanged(float rmsdB) {}
        @Override public void onBufferReceived(byte[] buffer) {}
        @Override public void onEndOfSpeech() { muteBeepBriefly(); }
        @Override public void onEvent(int eventType, Bundle params) {}

        @Override
        public void onPartialResults(Bundle partialResults) {
            if (!enabled || pausedByRec || pausedByCall) return;
            if (partialResults != null) handleMatches(partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION), false);
        }

        @Override
        public void onResults(Bundle results) {
            if (!enabled || pausedByRec || pausedByCall) return;
            if (results != null) handleMatches(results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION), true);
            scheduleRestart(450L, false);
        }

        @Override
        public void onError(int error) {
            if (!enabled || pausedByRec || pausedByCall) return;
            if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                restoreBeepStreams();
                ChaosNativeBle.emitVoiceState(false, "Hey Bit stopped: Grant Microphone permission");
                enabled = false;
                destroyRecognizer();
                return;
            }
            boolean quiet = (error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT);
            if (!quiet) {
                announcedReady = false;
                ChaosNativeBle.emitVoiceState(true, "Hey Bit mic retry (code " + error + ")");
            }
            scheduleRestart(quiet ? 500L : 2000L, !quiet);
        }
    };
}
`);
// PATCH-ANDROID PART 10/14 (V12.7 — ChaosKeepAliveService 1/2: GPS + CLEAN STOP + CHAOS BADGE)
const keepAlivePath = path.join(pkgDir, 'ChaosKeepAliveService.java');
fs.writeFileSync(keepAlivePath, `package ${pkgName};
import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.bluetooth.BluetoothAdapter;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.drawable.Icon;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.telephony.TelephonyManager;
import androidx.core.content.ContextCompat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class ChaosKeepAliveService extends Service {
    private static final String CHANNEL_ID = "chaos_ble_shade_v2";
    private static final String ACTION_SHADE = "${pkgName}.SHADE_ACTION";
    private static final int NOTIF_ID = 1101;
    private static volatile ChaosKeepAliveService instance;
    public static volatile boolean theftState = false;
    public static volatile boolean hasGps = false;
    public static volatile double lastLat = 0.0, lastLng = 0.0;
    public static volatile float lastAcc = 9999f;
    public static volatile long lastGpsMs = 0L;
    public static volatile String lastGpsStr = "";

    private PowerManager.WakeLock wakeLock;
    private BroadcastReceiver sysReceiver;
    private LocationManager locMgr;
    private LocationListener locListener;
    private Bitmap defaultBadge;
    private int lastMask = -1;
    private long connectedAt = 0L;
    private int lastBatState = 0;

    @SuppressWarnings("deprecation")
    public static void stopClean(Context ctx) {
        ChaosKeepAliveService svc = instance;
        if (svc != null) {
            try {
                if (Build.VERSION.SDK_INT >= 24) svc.stopForeground(Service.STOP_FOREGROUND_REMOVE);
                else svc.stopForeground(true);
            } catch (Exception ignored) {}
            try {
                NotificationManager nm = (NotificationManager) svc.getSystemService(NOTIFICATION_SERVICE);
                if (nm != null) nm.cancel(NOTIF_ID);
            } catch (Exception ignored) {}
            try { svc.stopSelf(); } catch (Exception ignored) {}
        }
        if (ctx != null) {
            try {
                NotificationManager nm = (NotificationManager) ctx.getSystemService(NOTIFICATION_SERVICE);
                if (nm != null) nm.cancel(NOTIF_ID);
            } catch (Exception ignored) {}
            try { ctx.stopService(new Intent(ctx, ChaosKeepAliveService.class)); } catch (Exception ignored) {}
        }
    }

    public static synchronized void recordLocation(Location loc) {
        if (loc == null) return;
        float acc = loc.hasAccuracy() ? loc.getAccuracy() : 500f;
        long ageMs = System.currentTimeMillis() - lastGpsMs;
        boolean accept = !hasGps || ageMs > 25000L || acc <= (lastAcc + 12f);
        if (!accept) return;
        lastLat = loc.getLatitude();
        lastLng = loc.getLongitude();
        lastAcc = acc;
        lastGpsMs = System.currentTimeMillis();
        lastGpsStr = new SimpleDateFormat("HH:mm:ss", Locale.US).format(new Date(lastGpsMs));
        hasGps = true;
    }

    private boolean hasPerm(String p) {
        return ContextCompat.checkSelfPermission(this, p) == PackageManager.PERMISSION_GRANTED;
    }

    private boolean hasLocationPerm() {
        return hasPerm(Manifest.permission.ACCESS_FINE_LOCATION) || hasPerm(Manifest.permission.ACCESS_COARSE_LOCATION);
    }

    @SuppressWarnings("MissingPermission")
    private void startGpsTracking() {
        if (!hasLocationPerm()) return;
        try {
            locMgr = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
            if (locMgr == null) return;
            for (String p : new String[]{LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER}) {
                try { if (locMgr.isProviderEnabled(p)) recordLocation(locMgr.getLastKnownLocation(p)); } catch (Exception ignored) {}
            }
            locListener = new LocationListener() {
                @Override public void onLocationChanged(Location loc) { recordLocation(loc); }
                @Override public void onStatusChanged(String p, int s, Bundle e) {}
                @Override public void onProviderEnabled(String p) {}
                @Override public void onProviderDisabled(String p) {}
            };
            try { if (locMgr.isProviderEnabled(LocationManager.GPS_PROVIDER)) locMgr.requestLocationUpdates(LocationManager.GPS_PROVIDER, 15000L, 5f, locListener, Looper.getMainLooper()); } catch (Exception ignored) {}
            try { if (locMgr.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) locMgr.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 30000L, 20f, locListener, Looper.getMainLooper()); } catch (Exception ignored) {}
        } catch (Exception ignored) {}
    }

    private void stopGpsTracking() {
        try { if (locMgr != null && locListener != null) locMgr.removeUpdates(locListener); } catch (Exception ignored) {}
        locListener = null;
    }

    private Bitmap createDefaultBadge() {
        Bitmap b = Bitmap.createBitmap(128, 128, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(Color.parseColor("#070A12"));
        c.drawRoundRect(new RectF(4, 4, 124, 124), 30, 30, p);
        Path hex = new Path();
        hex.moveTo(64, 14); hex.lineTo(108, 39); hex.lineTo(108, 89);
        hex.lineTo(64, 114); hex.lineTo(20, 89); hex.lineTo(20, 39); hex.close();
        p.setColor(Color.parseColor("#0B1120")); p.setStyle(Paint.Style.FILL); c.drawPath(hex, p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(4.5f); p.setColor(Color.WHITE); c.drawPath(hex, p);
        Path cp = new Path();
        cp.moveTo(81, 46); cp.lineTo(54, 46); cp.lineTo(42, 58); cp.lineTo(42, 70); cp.lineTo(54, 82); cp.lineTo(81, 82);
        p.setStrokeWidth(8f); p.setStrokeCap(Paint.Cap.SQUARE); p.setColor(Color.WHITE); c.drawPath(cp, p);
        Path ch = new Path();
        ch.moveTo(67, 56); ch.lineTo(79, 64); ch.lineTo(67, 72);
        p.setStrokeWidth(6.5f); p.setStrokeCap(Paint.Cap.ROUND); p.setStrokeJoin(Paint.Join.ROUND); p.setColor(Color.parseColor("#FF2D55")); c.drawPath(ch, p);
        p.setStyle(Paint.Style.FILL); c.drawCircle(56, 64, 4.5f, p);
        return b;
    }

    private Bitmap createMatrixBadge(int mask, boolean theftOn) {
        if (mask < 0) {
            if (defaultBadge == null) defaultBadge = createDefaultBadge();
            return defaultBadge;
        }
        Bitmap b = Bitmap.createBitmap(128, 128, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(Color.parseColor("#0B1120"));
        c.drawRoundRect(new RectF(4, 4, 124, 124), 28, 28, p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3f);
        p.setColor(Color.parseColor(theftOn ? "#FF2D55" : "#2A3B5E"));
        c.drawRoundRect(new RectF(5, 5, 123, 123), 27, 27, p);
        p.setStyle(Paint.Style.FILL);
        int onColor = Color.parseColor(theftOn ? "#FF2D55" : "#FF3B5C");
        int glowColor = Color.parseColor("#55FF2D55");
        int offColor = Color.parseColor("#1B2438");
        for (int y = 0; y < 5; y++) {
            for (int x = 0; x < 5; x++) {
                float cx = 24f + x * 20f, cy = 24f + y * 20f;
                boolean lit = ((mask >> ((4 - y) * 5 + (4 - x))) & 1) == 1;
                if (lit) { p.setColor(glowColor); c.drawCircle(cx, cy, 8.2f, p); p.setColor(onColor); c.drawCircle(cx, cy, 5.8f, p); }
                else { p.setColor(offColor); c.drawCircle(cx, cy, 3.8f, p); }
            }
        }
        return b;
    }
`);
// PATCH-ANDROID PART 11/14 (V12.7 — ChaosKeepAliveService 2/2 + ChaosBgPlugin 1/3)
fs.appendFileSync(keepAlivePath, `
    private PendingIntent shadeActionIntent(String cmd, int code) {
        Intent i = new Intent(ACTION_SHADE);
        i.setPackage(getPackageName());
        i.putExtra("cmd", cmd);
        int fl = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT : PendingIntent.FLAG_UPDATE_CURRENT;
        return PendingIntent.getBroadcast(this, code, i, fl);
    }
    private Notification buildShadeNotif(String line1, String bigText, boolean theftOn, boolean dispOn, int mask) {
        theftState = theftOn; lastMask = mask;
        String owner = ChaosAlertHub.getUserName(this).toUpperCase();
        Bitmap large = createMatrixBadge(dispOn ? mask : 0, theftOn);
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int fl = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT : PendingIntent.FLAG_UPDATE_CURRENT;
        PendingIntent pi = PendingIntent.getActivity(this, 0, open, fl);
        int smIcon = getResources().getIdentifier("chaos_notif_icon", "drawable", getPackageName());
        if (smIcon == 0) smIcon = android.R.drawable.stat_sys_data_bluetooth;
        Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CHANNEL_ID) : new Notification.Builder(this);
        nb.setContentTitle(theftOn ? ("CHAOS PROMISE (" + owner + ")  ●  GUARD / REC") : ("CHAOS PROMISE (" + owner + ")  ●  24/7 NATIVE"))
          .setContentText(line1)
          .setSubText(ChaosVoiceEngine.isActive() ? "MICRO:BIT V2 · HEY BIT ON" : "MICRO:BIT V2")
          .setSmallIcon(smIcon).setLargeIcon(large).setColor(Color.parseColor("#FF2D55"))
          .setOngoing(true).setOnlyAlertOnce(true).setShowWhen(true)
          .setWhen(connectedAt > 0 ? connectedAt : System.currentTimeMillis())
          .setUsesChronometer(true).setVisibility(Notification.VISIBILITY_PUBLIC)
          .setCategory(Notification.CATEGORY_SERVICE).setContentIntent(pi)
          .setStyle(new Notification.BigTextStyle().bigText(bigText).setSummaryText("CHAOS PROMISE · " + owner));
        if (Build.VERSION.SDK_INT >= 23) {
            nb.addAction(new Notification.Action.Builder((Icon) null, dispOn ? "LED: ON" : "LED: OFF", shadeActionIntent("disp", 201)).build())
              .addAction(new Notification.Action.Builder((Icon) null, theftOn ? "DISARM" : "GUARD", shadeActionIntent("theft", 202)).build())
              .addAction(new Notification.Action.Builder((Icon) null, "PING", shadeActionIntent("ping", 203)).build());
        }
        return nb.build();
    }
    public static void updateLive(String line1, String bigText, boolean theftOn, boolean dispOn, int mask) {
        theftState = theftOn;
        ChaosKeepAliveService svc = instance;
        if (svc == null) return;
        try { NotificationManager nm = (NotificationManager) svc.getSystemService(NOTIFICATION_SERVICE); if (nm != null) nm.notify(NOTIF_ID, svc.buildShadeNotif(line1, bigText, theftOn, dispOn, mask)); } catch (Exception ignored) {}
    }
    @Override
    public void onCreate() {
        super.onCreate();
        instance = this;
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        if (pm != null) { wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "CHAOSv12::BleKeepAlive"); wakeLock.setReferenceCounted(false); }
        sysReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context ctx, Intent intent) {
                if (intent == null) return;
                String act = intent.getAction();
                if (ACTION_SHADE.equals(act)) {
                    String cmd = intent.getStringExtra("cmd");
                    if ("theft".equals(cmd)) { ChaosBgPlugin.stopAlarmStatic(ctx); ChaosAlertHub.dispatchEvent("shade", "theft", "shade", "", ""); }
                    else if (cmd != null) { ChaosAlertHub.dispatchEvent("shade", cmd, "shade", "", ""); }
                } else if (BluetoothAdapter.ACTION_STATE_CHANGED.equals(act)) {
                    int bst = intent.getIntExtra(BluetoothAdapter.EXTRA_STATE, BluetoothAdapter.ERROR);
                    if (bst == BluetoothAdapter.STATE_OFF || bst == BluetoothAdapter.STATE_TURNING_OFF) ChaosNativeBle.onBluetoothOff();
                } else if (TelephonyManager.ACTION_PHONE_STATE_CHANGED.equals(act)) {
                    String st = intent.getStringExtra(TelephonyManager.EXTRA_STATE);
                    if (TelephonyManager.EXTRA_STATE_RINGING.equals(st)) {
                        ChaosVoiceEngine.pauseForCall();
                        String num = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER);
                        ChaosAlertHub.triggerCall(num != null && !num.trim().isEmpty() ? num.trim() : "INCOMING");
                    } else if (TelephonyManager.EXTRA_STATE_OFFHOOK.equals(st)) {
                        ChaosVoiceEngine.pauseForCall(); ChaosAlertHub.endCall();
                    } else if (TelephonyManager.EXTRA_STATE_IDLE.equals(st)) {
                        ChaosAlertHub.endCall(); ChaosVoiceEngine.resumeAfterCall(ctx);
                    }
                } else if (Intent.ACTION_BATTERY_CHANGED.equals(act)) {
                    int lv = intent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1), sc = intent.getIntExtra(BatteryManager.EXTRA_SCALE, 100);
                    int st = intent.getIntExtra(BatteryManager.EXTRA_STATUS, -1), pct = sc > 0 ? (lv * 100 / sc) : -1;
                    boolean chg = (st == BatteryManager.BATTERY_STATUS_CHARGING || st == BatteryManager.BATTERY_STATUS_FULL);
                    if (pct >= 100 && chg && lastBatState != 1) { lastBatState = 1; ChaosAlertHub.dispatchEvent("bat", "full", "bat", "100", ""); }
                    else if (pct > 0 && pct <= 15 && !chg && lastBatState != 2) { lastBatState = 2; ChaosAlertHub.dispatchEvent("bat", "low", "bat", String.valueOf(pct), ""); }
                    else if (pct > 20 && pct < 95) lastBatState = 0;
                }
            }
        };
        try {
            IntentFilter f = new IntentFilter();
            f.addAction(ACTION_SHADE); f.addAction(BluetoothAdapter.ACTION_STATE_CHANGED);
            f.addAction(TelephonyManager.ACTION_PHONE_STATE_CHANGED); f.addAction(Intent.ACTION_BATTERY_CHANGED);
            if (Build.VERSION.SDK_INT >= 33) registerReceiver(sysReceiver, f, Context.RECEIVER_EXPORTED);
            else registerReceiver(sysReceiver, f);
        } catch (Exception ignored) {}
    }
    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (connectedAt == 0L) connectedAt = System.currentTimeMillis();
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "CHAOS PROMISE Live Shade", NotificationManager.IMPORTANCE_LOW);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
        String owner = ChaosAlertHub.getUserName(this).toUpperCase();
        Notification notif = buildShadeNotif("NATIVE ENGINE ACTIVE · " + owner, "OWNER ▸ " + owner + "\\nALERTS ▸ CALLS · WHATSAPP · MAPS ACTIVE", theftState, true, lastMask);
        try {
            if (Build.VERSION.SDK_INT >= 34) {
                int fgsType = ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE;
                if (hasLocationPerm()) fgsType |= ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION;
                if (hasPerm(Manifest.permission.RECORD_AUDIO)) fgsType |= ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE;
                if (hasPerm(Manifest.permission.CAMERA)) fgsType |= ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA;
                startForeground(NOTIF_ID, notif, fgsType);
            } else { startForeground(NOTIF_ID, notif); }
        } catch (Exception e) {
            try { if (Build.VERSION.SDK_INT >= 34) startForeground(NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE); else startForeground(NOTIF_ID, notif); }
            catch (Exception e2) { try { startForeground(NOTIF_ID, notif); } catch (Exception ignored) {} }
        }
        try { if (wakeLock != null && !wakeLock.isHeld()) wakeLock.acquire(12 * 60 * 60 * 1000L); } catch (Exception ignored) {}
        if (locListener == null) startGpsTracking();
        return START_NOT_STICKY;
    }
    @SuppressWarnings("deprecation")
    @Override
    public void onDestroy() {
        instance = null; connectedAt = 0L;
        ChaosRecorder.stop(this); stopGpsTracking();
        try { if (sysReceiver != null) unregisterReceiver(sysReceiver); } catch (Exception ignored) {}
        try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); } catch (Exception ignored) {}
        try { if (Build.VERSION.SDK_INT >= 24) stopForeground(Service.STOP_FOREGROUND_REMOVE); else stopForeground(true); } catch (Exception ignored) {}
        try { NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE); if (nm != null) nm.cancel(NOTIF_ID); } catch (Exception ignored) {}
        super.onDestroy();
    }
    @Override public IBinder onBind(Intent intent) { return null; }
}
`);

const bgPluginPath = path.join(pkgDir, 'ChaosBgPlugin.java');
fs.writeFileSync(bgPluginPath, `package ${pkgName};
import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.drawable.Icon;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.location.Location;
import android.location.LocationManager;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.media.ToneGenerator;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.os.VibrationAttributes;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.view.KeyEvent;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@CapacitorPlugin(name = "ChaosBg")
public class ChaosBgPlugin extends Plugin {
    private static final String ALARM_CHANNEL_ID = "chaos_alarm_fullscreen_v3";
    private static final int ALARM_NOTIF_ID = 1109;
    private static final Handler fh = new Handler(Looper.getMainLooper());
    private static MediaPlayer alarmPlayer;
    private static Ringtone alarmTone;
    private static ToneGenerator fallbackTone;
    private static AudioFocusRequest focusReq;
    private static boolean finding = false, torchOn = false, lastAlarmTheft = false;

    @Override public void load() {
        ChaosNativeBle.setUiListener(new ChaosNativeBle.UiListener() {
            @Override public void onRxLine(String line) { JSObject r = new JSObject(); r.put("line", line); notifyListeners("bleRx", r); }
            @Override public void onState(Boolean connected, Boolean reconnecting, Boolean reconnected, Integer rssi, String zone, Boolean rec, Boolean voiceOn, String log, String phase) {
                JSObject r = new JSObject();
                if (connected != null) r.put("connected", connected.booleanValue());
                if (reconnecting != null) r.put("reconnecting", reconnecting.booleanValue());
                if (reconnected != null) r.put("reconnected", reconnected.booleanValue());
                if (rssi != null) r.put("rssi", rssi.intValue());
                if (zone != null) r.put("zone", zone);
                if (rec != null) r.put("rec", rec.booleanValue());
                if (voiceOn != null) r.put("voiceOn", voiceOn.booleanValue());
                if (log != null) r.put("log", log);
                if (phase != null) r.put("phase", phase);
                notifyListeners("bleState", r);
            }
        });
    }
`);
// PATCH-ANDROID PART 12/14 (V12.7 — ChaosBgPlugin 2/3: getNativeState + VOICE + BLE + PERMS)
fs.appendFileSync(bgPluginPath, `
    @PluginMethod public void getNativeState(PluginCall call) {
        JSObject r = new JSObject();
        r.put("connected", ChaosNativeBle.isConnected());
        r.put("reconnecting", ChaosNativeBle.isReconnecting());
        r.put("deviceId", ChaosNativeBle.getTargetDevId());
        r.put("deviceName", ChaosNativeBle.getTargetDevName());
        r.put("rssi", ChaosNativeBle.getLastRssi());
        r.put("zone", ChaosNativeBle.getLastZone());
        r.put("rec", ChaosNativeBle.isRecOn());
        r.put("voiceOn", ChaosVoiceEngine.isActive());
        call.resolve(r);
    }
    @PluginMethod public void setUserName(PluginCall call) { ChaosAlertHub.setUserName(getContext(), call.getString("name", "OM")); call.resolve(); }
    @PluginMethod public void syncModeState(PluginCall call) {
        ChaosNativeBle.syncModeState(
            call.getBoolean("light", false), call.getBoolean("mic", false), call.getBoolean("compass", false),
            call.getInt("live", 0), call.getBoolean("mpu3d", false), call.getBoolean("theft", false),
            call.getBoolean("clap", false), call.getBoolean("eco", false), call.getBoolean("snd", false),
            call.getBoolean("flip", true), call.getBoolean("disp", true), call.getBoolean("shut", false),
            call.getInt("mode", 0), call.getString("thresh", "")
        );
        call.resolve();
    }
    @PluginMethod public void setVoiceMode(PluginCall call) {
        boolean on = call.getBoolean("on", false);
        JSObject r = new JSObject();
        if (on) {
            String err = ChaosVoiceEngine.start(getContext());
            if (err.isEmpty()) { r.put("on", true); r.put("needPerm", false); r.put("msg", "Hey Bit Silent Mic ACTIVE (even locked)"); }
            else if ("NEED_PERM".equals(err)) { r.put("on", false); r.put("needPerm", true); r.put("msg", "Allow Microphone permission, then turn Hey Bit ON again"); }
            else { r.put("on", false); r.put("needPerm", false); r.put("msg", err); }
        } else {
            ChaosVoiceEngine.stop(getContext());
            r.put("on", false); r.put("needPerm", false); r.put("msg", "Hey Bit Live Mic OFF");
        }
        call.resolve(r);
    }
    @PluginMethod public void syncPrefs(PluginCall call) {
        String un = call.getString("userName", null);
        if (un != null && !un.trim().isEmpty()) ChaosAlertHub.setUserName(getContext(), un);
        ChaosNativeBle.syncPrefs(
            call.getBoolean("enabled", true), call.getBoolean("calls", true), call.getBoolean("callBuzz", true),
            call.getBoolean("wa", true), call.getBoolean("sms", true), call.getBoolean("other", false),
            call.getBoolean("maps", true), call.getBoolean("bat", true), call.getBoolean("remote", false)
        );
        call.resolve();
    }
    @PluginMethod public void nativeConnect(final PluginCall call) {
        ChaosNativeBle.connect(getContext(), call.getString("deviceId", ""), call.getString("name", "BBC micro:bit"), new ChaosNativeBle.ConnectCallback() {
            @Override public void onSuccess() { call.resolve(); }
            @Override public void onError(String msg) { call.reject(msg); }
        });
    }
    @PluginMethod public void nativeDisconnect(PluginCall call) { ChaosNativeBle.disconnect(getContext()); call.resolve(); }
    @PluginMethod public void nativeWrite(PluginCall call) { ChaosNativeBle.writeFromUi(call.getString("text", "")); call.resolve(); }
    @PluginMethod public void nativeSetPriority(PluginCall call) { ChaosNativeBle.setPriority(call.getBoolean("high", false)); call.resolve(); }
    @PluginMethod public void updateShade(PluginCall call) {
        Integer mObj = call.getInt("mask");
        ChaosKeepAliveService.updateLive(
            call.getString("line1", "LINK ACTIVE"), call.getString("big", "CHAOS PROMISE CONNECTED"),
            call.getBoolean("theft", false), call.getBoolean("disp", true), mObj != null ? mObj : -1
        );
        call.resolve();
    }
    @SuppressWarnings("MissingPermission")
    @PluginMethod public void getLastGps(PluginCall call) {
        try {
            Context ctx = getContext();
            boolean okLoc = ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                || ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
            if (okLoc) {
                LocationManager lm = (LocationManager) ctx.getSystemService(Context.LOCATION_SERVICE);
                if (lm != null) {
                    Location best = null;
                    for (String p : lm.getProviders(true)) {
                        try { Location l = lm.getLastKnownLocation(p); if (l != null && (best == null || l.getAccuracy() < best.getAccuracy())) best = l; } catch (Exception ignored) {}
                    }
                    if (best != null) ChaosKeepAliveService.recordLocation(best);
                }
            }
        } catch (Exception ignored) {}
        JSObject r = new JSObject();
        if (ChaosKeepAliveService.hasGps) {
            r.put("ok", true); r.put("lat", String.format(Locale.US, "%.6f", ChaosKeepAliveService.lastLat));
            r.put("lng", String.format(Locale.US, "%.6f", ChaosKeepAliveService.lastLng));
            r.put("acc", Math.round(ChaosKeepAliveService.lastAcc)); r.put("t", ChaosKeepAliveService.lastGpsStr);
        } else { r.put("ok", false); }
        call.resolve(r);
    }
    @PluginMethod public void requestAllPermissions(PluginCall call) {
        List<String> want = new ArrayList<>();
        want.add(Manifest.permission.CAMERA); want.add(Manifest.permission.RECORD_AUDIO);
        want.add(Manifest.permission.ACCESS_FINE_LOCATION); want.add(Manifest.permission.ACCESS_COARSE_LOCATION);
        want.add(Manifest.permission.READ_PHONE_STATE); want.add(Manifest.permission.READ_CALL_LOG); want.add(Manifest.permission.READ_CONTACTS);
        if (Build.VERSION.SDK_INT >= 31) { want.add(Manifest.permission.BLUETOOTH_SCAN); want.add(Manifest.permission.BLUETOOTH_CONNECT); }
        if (Build.VERSION.SDK_INT >= 33) { want.add(Manifest.permission.POST_NOTIFICATIONS); want.add(Manifest.permission.READ_MEDIA_IMAGES); want.add(Manifest.permission.READ_MEDIA_AUDIO); }
        else { want.add(Manifest.permission.WRITE_EXTERNAL_STORAGE); want.add(Manifest.permission.READ_EXTERNAL_STORAGE); }
        List<String> miss = new ArrayList<>();
        for (String p : want) if (ContextCompat.checkSelfPermission(getContext(), p) != PackageManager.PERMISSION_GRANTED) miss.add(p);
        if (!miss.isEmpty() && getActivity() != null) ActivityCompat.requestPermissions(getActivity(), miss.toArray(new String[0]), 920);
        JSObject r = new JSObject(); r.put("requested", miss.size()); call.resolve(r);
    }
    @PluginMethod public void requestCameraPerm(PluginCall call) {
        boolean ok = ContextCompat.checkSelfPermission(getContext(), Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
            && ContextCompat.checkSelfPermission(getContext(), Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
        if (!ok && getActivity() != null) ActivityCompat.requestPermissions(getActivity(), new String[]{Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO}, 921);
        JSObject r = new JSObject(); r.put("granted", ok); call.resolve(r);
    }
    @PluginMethod public void requestOverlayPerm(PluginCall call) {
        boolean ok = Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(getContext());
        if (!ok && Build.VERSION.SDK_INT >= 23) {
            try { Intent i = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getContext().getPackageName())); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); } catch (Exception ignored) {}
        }
        JSObject r = new JSObject(); r.put("granted", ok); call.resolve(r);
    }
    @PluginMethod public void openAppSettings(PluginCall call) {
        try { Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName())); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); } catch (Exception ignored) {}
        call.resolve();
    }
    @PluginMethod public void openDndSettings(PluginCall call) {
        try { if (Build.VERSION.SDK_INT >= 23) { Intent i = new Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); } } catch (Exception ignored) {}
        call.resolve();
    }
    @PluginMethod public void isDndPermEnabled(PluginCall call) {
        boolean ok = true;
        try { if (Build.VERSION.SDK_INT >= 23) { NotificationManager nm = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE); ok = nm != null && nm.isNotificationPolicyAccessGranted(); } } catch (Exception ignored) { ok = false; }
        JSObject r = new JSObject(); r.put("enabled", ok); call.resolve(r);
    }
    @PluginMethod public void openAccessSettings(PluginCall call) {
        try { Intent i = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); } catch (Exception ignored) {}
        call.resolve();
    }
    @PluginMethod public void isAccessEnabled(PluginCall call) { JSObject r = new JSObject(); r.put("enabled", ChaosAccessService.isServiceEnabledInSettings(getContext())); call.resolve(r); }
    @PluginMethod public void toggleRecord(PluginCall call) {
        final Context ctx = getContext().getApplicationContext();
        final boolean on = call.getBoolean("on", !ChaosRecorder.isRecording());
        JSObject r = new JSObject();
        if (on) {
            String err = ChaosRecorder.start(ctx);
            r.put("recording", err.isEmpty()); r.put("saved", false); r.put("file", ChaosRecorder.getLastFile());
            r.put("msg", err.isEmpty() ? "Recording started" : err);
        } else {
            boolean wasRec = ChaosRecorder.stop(ctx);
            r.put("recording", false); r.put("saved", wasRec); r.put("file", ChaosRecorder.getLastFile());
            r.put("msg", wasRec ? "Saved to Music/CHAOS" : "Not recording");
        }
        call.resolve(r);
    }
    @PluginMethod public void savePhoto(PluginCall call) {
        try {
            String d = call.getString("dataUrl", "");
            int c = d.indexOf(','); byte[] bytes = Base64.decode(c >= 0 ? d.substring(c + 1) : d, Base64.DEFAULT);
            String mime = d.contains("image/png") ? "image/png" : "image/jpeg";
            String name = call.getString("filename", "CHAOS_" + System.currentTimeMillis() + (mime.equals("image/png") ? ".png" : ".jpg"));
            ContentValues cv = new ContentValues();
            cv.put(MediaStore.Images.Media.DISPLAY_NAME, name); cv.put(MediaStore.Images.Media.MIME_TYPE, mime);
            if (Build.VERSION.SDK_INT >= 29) cv.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/CHAOS");
            Uri uri = getContext().getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
            if (uri != null) { try (OutputStream os = getContext().getContentResolver().openOutputStream(uri)) { if (os != null) os.write(bytes); } }
            JSObject r = new JSObject(); r.put("ok", uri != null); call.resolve(r);
        } catch (Exception e) { call.reject(e.getMessage()); }
    }
    @PluginMethod public void start(PluginCall call) { try { ContextCompat.startForegroundService(getContext(), new Intent(getContext(), ChaosKeepAliveService.class)); call.resolve(); } catch (Exception e) { call.reject(e.getMessage()); } }
    @PluginMethod public void stop(PluginCall call) { try { ChaosKeepAliveService.stopClean(getContext()); } catch (Exception ignored) {} call.resolve(); }
    @PluginMethod public void requestBattery(PluginCall call) {
        try {
            PowerManager pm = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
            String pkg = getContext().getPackageName();
            if (Build.VERSION.SDK_INT >= 23 && pm != null && !pm.isIgnoringBatteryOptimizations(pkg)) {
                Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + pkg));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i);
            }
        } catch (Exception ignored) {} call.resolve();
    }
    @PluginMethod public void openNotifAccess(PluginCall call) { try { Intent i = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); } catch (Exception ignored) {} call.resolve(); }
    @PluginMethod public void isNotifEnabled(PluginCall call) {
        boolean ok = false;
        try { String f = Settings.Secure.getString(getContext().getContentResolver(), "enabled_notification_listeners"); ok = f != null && f.contains(getContext().getPackageName()); } catch (Exception ignored) {}
        JSObject r = new JSObject(); r.put("enabled", ok); call.resolve(r);
    }
`);
// PATCH-ANDROID PART 13/14 (V12.7 — ChaosBgPlugin 3/3: SILENT/DND + ALARM + WAKE + TORCH)
fs.appendFileSync(bgPluginPath, `
    public static String toggleSilentInternal(Context ctx) {
        try {
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (am != null) {
                if (am.getRingerMode() == AudioManager.RINGER_MODE_NORMAL) {
                    boolean dndOk = Build.VERSION.SDK_INT < 23 || (nm != null && nm.isNotificationPolicyAccessGranted());
                    if (dndOk) {
                        try { am.setRingerMode(AudioManager.RINGER_MODE_SILENT); }
                        catch (SecurityException se) { am.setRingerMode(AudioManager.RINGER_MODE_VIBRATE); }
                    } else { am.setRingerMode(AudioManager.RINGER_MODE_VIBRATE); }
                    return "SILENT ON";
                } else { am.setRingerMode(AudioManager.RINGER_MODE_NORMAL); return "SOUND ON"; }
            }
        } catch (Exception ignored) {}
        return "SILENT ERR";
    }
    public static String toggleDndInternal(Context ctx) {
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 23) {
                if (nm == null || !nm.isNotificationPolicyAccessGranted()) return "ALLOW DND";
                int cur = nm.getCurrentInterruptionFilter();
                if (cur == NotificationManager.INTERRUPTION_FILTER_ALL || cur == NotificationManager.INTERRUPTION_FILTER_UNKNOWN) {
                    nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALARMS); return "DND ON";
                } else { nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALL); return "DND OFF"; }
            }
            return "DND N/A";
        } catch (Exception e) { return "DND ERR"; }
    }
    public static void mediaKeyInternal(Context ctx, String a) {
        try {
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            if (am != null) {
                if ("mute".equals(a)) am.adjustStreamVolume(AudioManager.STREAM_RING, AudioManager.ADJUST_MUTE, 0);
                else {
                    int k = "next".equals(a) ? KeyEvent.KEYCODE_MEDIA_NEXT : KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE;
                    am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, k));
                    am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, k));
                }
            }
        } catch (Exception ignored) {}
    }
    @SuppressWarnings("deprecation")
    private static void wakeScreenBriefly(Context ctx) {
        try {
            PowerManager pm = (PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
            if (pm != null && !pm.isInteractive()) {
                PowerManager.WakeLock wl = pm.newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP | PowerManager.ON_AFTER_RELEASE, "CHAOSv12::AlarmWake");
                wl.acquire(5000L);
            }
        } catch (Exception ignored) {}
    }
    public static void wakeScreenPublic(Context ctx) { if (ctx != null) wakeScreenBriefly(ctx.getApplicationContext()); }
    @SuppressWarnings("deprecation")
    private static void requestAlarmFocus(Context ctx) {
        try {
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return;
            if (Build.VERSION.SDK_INT >= 26) {
                AudioAttributes aa = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
                focusReq = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE).setAudioAttributes(aa).setAcceptsDelayedFocusGain(false).build();
                am.requestAudioFocus(focusReq);
            } else { am.requestAudioFocus(null, AudioManager.STREAM_ALARM, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT); }
        } catch (Exception ignored) {}
    }
    @SuppressWarnings("deprecation")
    private static void releaseAlarmFocus(Context ctx) {
        try {
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return;
            if (Build.VERSION.SDK_INT >= 26 && focusReq != null) { am.abandonAudioFocusRequest(focusReq); focusReq = null; }
            else { am.abandonAudioFocus(null); }
        } catch (Exception ignored) {}
    }
    private static Vibrator getVibrator(Context ctx) {
        try {
            if (Build.VERSION.SDK_INT >= 31) { VibratorManager vm = (VibratorManager) ctx.getSystemService(Context.VIBRATOR_MANAGER_SERVICE); return vm != null ? vm.getDefaultVibrator() : null; }
            return (Vibrator) ctx.getSystemService(Context.VIBRATOR_SERVICE);
        } catch (Exception ignored) { return null; }
    }
    private static void startVibe(Context ctx, boolean theftMode) {
        try {
            Vibrator v = getVibrator(ctx);
            if (v == null || !v.hasVibrator()) return;
            long[] pat = theftMode ? new long[]{0, 500, 180, 500, 180, 750, 260} : new long[]{0, 450, 220, 450, 220};
            if (Build.VERSION.SDK_INT >= 33) v.vibrate(VibrationEffect.createWaveform(pat, 0), new VibrationAttributes.Builder().setUsage(VibrationAttributes.USAGE_ALARM).build());
            else if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(pat, 0), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            else v.vibrate(pat, 0);
        } catch (Exception ignored) {}
    }
    private static void stopVibe(Context ctx) { try { Vibrator v = getVibrator(ctx); if (v != null) v.cancel(); } catch (Exception ignored) {} }
    private static String findBackFlashId(CameraManager cm) {
        String fallback = null;
        try {
            for (String id : cm.getCameraIdList()) {
                CameraCharacteristics cc = cm.getCameraCharacteristics(id);
                if (!Boolean.TRUE.equals(cc.get(CameraCharacteristics.FLASH_INFO_AVAILABLE))) continue;
                Integer facing = cc.get(CameraCharacteristics.LENS_FACING);
                if (facing != null && facing == CameraCharacteristics.LENS_FACING_BACK) return id;
                if (fallback == null) fallback = id;
            }
        } catch (Exception ignored) {}
        return fallback;
    }
    private static void setTorch(Context ctx, boolean on) {
        try {
            CameraManager cm = (CameraManager) ctx.getSystemService(Context.CAMERA_SERVICE);
            if (cm == null) return;
            String id = findBackFlashId(cm);
            if (id != null) { cm.setTorchMode(id, on); return; }
            for (String cid : cm.getCameraIdList()) {
                try { if (Boolean.TRUE.equals(cm.getCameraCharacteristics(cid).get(CameraCharacteristics.FLASH_INFO_AVAILABLE))) { cm.setTorchMode(cid, on); return; } } catch (Exception ignored) {}
            }
        } catch (Exception ignored) {}
    }
    private static void stopAlarmNow(Context ctx) {
        finding = false; torchOn = false;
        fh.removeCallbacksAndMessages(null);
        setTorch(ctx, false); stopVibe(ctx);
        try { if (alarmPlayer != null) { if (alarmPlayer.isPlaying()) alarmPlayer.stop(); alarmPlayer.release(); alarmPlayer = null; } } catch (Exception ignored) { alarmPlayer = null; }
        try { if (alarmTone != null) { if (alarmTone.isPlaying()) alarmTone.stop(); alarmTone = null; } } catch (Exception ignored) { alarmTone = null; }
        try { if (fallbackTone != null) { fallbackTone.stopTone(); fallbackTone.release(); fallbackTone = null; } } catch (Exception ignored) { fallbackTone = null; }
        releaseAlarmFocus(ctx);
        try { NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE); if (nm != null) nm.cancel(ALARM_NOTIF_ID); } catch (Exception ignored) {}
        ChaosAlarmActivity.closeIfOpen();
    }
    public static void stopAlarmInternal(Context ctx) { final Context app = ctx.getApplicationContext(); fh.post(() -> stopAlarmNow(app)); }
    public static void startAlarmInternal(Context ctx, final boolean theftMode, final String mode) {
        final Context app = ctx.getApplicationContext();
        fh.post(() -> {
            stopAlarmNow(app);
            finding = true; lastAlarmTheft = theftMode;
            wakeScreenBriefly(app); showFullScreenAlarm(app, theftMode, mode);
            startVibe(app, theftMode); startLoopingAlarmSound(app);
            Runnable r = new Runnable() {
                @Override public void run() {
                    if (!finding) { setTorch(app, false); return; }
                    torchOn = !torchOn; setTorch(app, torchOn); fh.postDelayed(this, 500L);
                }
            };
            fh.postDelayed(r, 200L);
        });
    }
    public static void stopAlarmStatic(Context ctx) {
        final Context app = ctx.getApplicationContext();
        fh.post(() -> { stopAlarmNow(app); ChaosAlertHub.dispatchEvent("shade", "stop_phone", "shade", "", ""); });
    }
    public static void disarmBothStatic(Context ctx) {
        final Context app = ctx.getApplicationContext();
        lastAlarmTheft = false; ChaosKeepAliveService.theftState = false;
        fh.post(() -> { stopAlarmNow(app); ChaosAlertHub.dispatchEvent("shade", "disarm", "shade", "", ""); });
    }
    private static void showFullScreenAlarm(Context ctx, boolean theftMode, String mode) {
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            if (Build.VERSION.SDK_INT >= 26) {
                NotificationChannel ch = new NotificationChannel(ALARM_CHANNEL_ID, "CHAOS PROMISE Full-Screen Alarm", NotificationManager.IMPORTANCE_HIGH);
                ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC); ch.setBypassDnd(true); ch.setSound(null, null); ch.enableVibration(false);
                nm.createNotificationChannel(ch);
            }
            String owner = ChaosAlertHub.getUserName(ctx).toUpperCase();
            String m = (mode != null && !mode.isEmpty()) ? mode : (theftMode ? "theft" : "find");
            String nTitle = "theft".equals(m) ? "CHAOS PROMISE · THEFT" : ("clap".equals(m) ? "CHAOS PROMISE · CLAP" : "CHAOS PROMISE · FIND PHONE");
            String nBody = "theft".equals(m)
                ? ("HEY' " + owner + " SOMEONE TRY TO THEFT YOUR THINGS BE QUICK GET YOUR THINGS ON YOUR OWN")
                : ("clap".equals(m) ? ("HEY' " + owner + " SOMEONE MAKE VERY HIGH NOISE I CAN'T TOLERATE TAKE ME TO YOU")
                    : ("HEY' " + owner + " CAN YOU FIND THE PHONE USING MY FEATURES"));
            int fl = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT : PendingIntent.FLAG_UPDATE_CURRENT;
            Intent fsIntent = new Intent(ctx, ChaosAlarmActivity.class);
            fsIntent.putExtra("theft", theftMode); fsIntent.putExtra("mode", m);
            fsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
            PendingIntent fsPi = PendingIntent.getActivity(ctx, 300, fsIntent, fl);
            Intent stopI = new Intent(ctx, ChaosAlarmReceiver.class); stopI.setAction(ChaosAlarmReceiver.ACTION_STOP);
            PendingIntent stopPi = PendingIntent.getBroadcast(ctx, 301, stopI, fl);
            Intent disarmI = new Intent(ctx, ChaosAlarmReceiver.class); disarmI.setAction(ChaosAlarmReceiver.ACTION_DISARM);
            PendingIntent disarmPi = PendingIntent.getBroadcast(ctx, 302, disarmI, fl);
            int smIcon = ctx.getResources().getIdentifier("chaos_notif_icon", "drawable", ctx.getPackageName());
            if (smIcon == 0) smIcon = android.R.drawable.ic_lock_idle_alarm;
            Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(ctx, ALARM_CHANNEL_ID) : new Notification.Builder(ctx);
            nb.setContentTitle(nTitle).setContentText(nBody).setStyle(new Notification.BigTextStyle().bigText(nBody))
              .setSmallIcon(smIcon).setColor(Color.parseColor("#FF2D55")).setCategory(Notification.CATEGORY_ALARM)
              .setPriority(Notification.PRIORITY_MAX).setVisibility(Notification.VISIBILITY_PUBLIC)
              .setOngoing(true).setAutoCancel(false).setContentIntent(fsPi).setFullScreenIntent(fsPi, true);
            if (Build.VERSION.SDK_INT >= 23) {
                nb.addAction(new Notification.Action.Builder((Icon) null, "STOP PHONE", stopPi).build())
                  .addAction(new Notification.Action.Builder((Icon) null, "DISARM BOTH", disarmPi).build());
            }
            nm.notify(ALARM_NOTIF_ID, nb.build());
            try { ctx.startActivity(fsIntent); } catch (Exception ignored) {}
        } catch (Exception ignored) {}
    }
    private static void startFallbackBeep() {
        try {
            fallbackTone = new ToneGenerator(AudioManager.STREAM_ALARM, 100);
            Runnable beep = new Runnable() {
                @Override public void run() {
                    if (!finding || fallbackTone == null) return;
                    try { fallbackTone.startTone(ToneGenerator.TONE_CDMA_ALERT_CALL_GUARD, 650); } catch (Exception ignored) {}
                    fh.postDelayed(this, 850L);
                }
            };
            fh.post(beep);
        } catch (Exception ignored) {}
    }
    private static void startLoopingAlarmSound(Context ctx) {
        requestAlarmFocus(ctx);
        try {
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            if (am != null) {
                int max = am.getStreamMaxVolume(AudioManager.STREAM_ALARM);
                int cur = am.getStreamVolume(AudioManager.STREAM_ALARM);
                am.setStreamVolume(AudioManager.STREAM_ALARM, Math.max(cur, (int)(max * 0.88f)), 0);
            }
        } catch (Exception ignored) {}
        Uri u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
        if (u == null) { startFallbackBeep(); return; }
        try {
            MediaPlayer mp = new MediaPlayer();
            mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            mp.setDataSource(ctx, u); mp.setLooping(true); mp.prepare(); mp.start();
            alarmPlayer = mp;
        } catch (Exception e) {
            try {
                alarmTone = RingtoneManager.getRingtone(ctx, u);
                if (alarmTone != null) {
                    alarmTone.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
                    if (Build.VERSION.SDK_INT >= 28) alarmTone.setLooping(true);
                    alarmTone.play();
                } else { startFallbackBeep(); }
            } catch (Exception e2) { startFallbackBeep(); }
        }
    }
    @PluginMethod public void findPhone(PluginCall call) {
        final boolean on = call.getBoolean("on", false);
        final boolean theftMode = call.getBoolean("theft", false);
        final String mode = call.getString("mode", theftMode ? "theft" : "find");
        if (on) startAlarmInternal(getContext(), theftMode, mode);
        else stopAlarmInternal(getContext());
        call.resolve();
    }
}
`);
// PATCH-ANDROID PART 14/14 (V12.7 — MainActivity + Manifest + Same-Process Accessibility)
fs.writeFileSync(path.join(pkgDir, 'MainActivity.java'), `package ${pkgName};
import android.os.Build;
import android.os.Bundle;
import android.view.Display;
import android.view.Window;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private void enable120Hz() {
        try {
            Window w = getWindow();
            if (w == null) return;
            w.addFlags(WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED);
            if (Build.VERSION.SDK_INT < 23) return;
            Display d = Build.VERSION.SDK_INT >= 30 ? getDisplay() : getWindowManager().getDefaultDisplay();
            if (d == null) return;
            Display.Mode best = d.getMode();
            for (Display.Mode m : d.getSupportedModes()) {
                if (m.getPhysicalWidth() == best.getPhysicalWidth()
                        && m.getPhysicalHeight() == best.getPhysicalHeight()
                        && m.getRefreshRate() > best.getRefreshRate()) {
                    best = m;
                }
            }
            WindowManager.LayoutParams lp = w.getAttributes();
            lp.preferredDisplayModeId = best.getModeId();
            lp.preferredRefreshRate = best.getRefreshRate();
            w.setAttributes(lp);
        } catch (Exception ignored) {}
    }

    private void keepWebViewAlive() {
        try {
            if (getBridge() != null && getBridge().getWebView() != null) {
                getBridge().getWebView().onResume();
                getBridge().getWebView().resumeTimers();
            }
        } catch (Exception ignored) {}
    }

    @Override
    public void onCreate(Bundle s) {
        registerPlugin(ChaosBgPlugin.class);
        super.onCreate(s);
        enable120Hz();
        try {
            if (getBridge() != null && getBridge().getWebView() != null) {
                getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
                getBridge().getWebView().getSettings().setJavaScriptEnabled(true);
            }
        } catch (Exception ignored) {}
    }

    @Override public void onResume() { super.onResume(); enable120Hz(); }
    @Override public void onPause() { super.onPause(); keepWebViewAlive(); }
    @Override public void onStop() { super.onStop(); keepWebViewAlive(); }
}
`);

const mfPath = path.join('android', 'app', 'src', 'main', 'AndroidManifest.xml');
let mf = fs.readFileSync(mfPath, 'utf8');
mf = mf.replace(/\s+android:process=":screen"/g, '');
const perms = [
  'CAMERA', 'RECORD_AUDIO', 'MODIFY_AUDIO_SETTINGS', 'FLASHLIGHT', 'VIBRATE',
  'ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'ACCESS_BACKGROUND_LOCATION',
  'FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_CONNECTED_DEVICE', 'FOREGROUND_SERVICE_LOCATION',
  'FOREGROUND_SERVICE_MICROPHONE', 'FOREGROUND_SERVICE_CAMERA',
  'POST_NOTIFICATIONS', 'USE_FULL_SCREEN_INTENT', 'SYSTEM_ALERT_WINDOW',
  'ACCESS_NOTIFICATION_POLICY',
  'WAKE_LOCK', 'REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
  'READ_PHONE_STATE', 'READ_CALL_LOG', 'READ_CONTACTS', 'READ_MEDIA_IMAGES', 'READ_MEDIA_AUDIO'
];
for (const p of perms) {
  const full = `android.permission.${p}`;
  if (!mf.includes(full)) mf = mf.replace('<application', `<uses-permission android:name="${full}" />\n    <application`);
}
for (const lp of ['WRITE_EXTERNAL_STORAGE', 'READ_EXTERNAL_STORAGE']) {
  const full = `android.permission.${lp}`;
  if (!mf.includes(full)) mf = mf.replace('<application', `<uses-permission android:name="${full}" android:maxSdkVersion="32" />\n    <application`);
}
for (const feat of ['android.hardware.camera', 'android.hardware.camera.autofocus', 'android.hardware.camera.flash']) {
  if (!mf.includes(feat)) mf = mf.replace('<application', `<uses-feature android:name="${feat}" android:required="false" />\n    <application`);
}
if (!mf.includes('android.speech.RecognitionService')) {
  mf = mf.replace('<application', `<queries>\n        <intent>\n            <action android:name="android.speech.RecognitionService" />\n        </intent>\n    </queries>\n    <application`);
}
if (!mf.includes('android:hardwareAccelerated="true"')) {
  mf = mf.replace(/<application\b/, '<application android:hardwareAccelerated="true"');
}
if (!mf.includes('ChaosKeepAliveService')) mf = mf.replace('</application>', `    <service android:name="${pkgName}.ChaosKeepAliveService" android:enabled="true" android:exported="false" android:stopWithTask="false" android:foregroundServiceType="connectedDevice|location|microphone|camera" />\n    </application>`);
if (!mf.includes('ChaosNotifListener')) mf = mf.replace('</application>', `    <service android:name="${pkgName}.ChaosNotifListener" android:label="CHAOS PROMISE Alerts" android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE" android:exported="true"><intent-filter><action android:name="android.service.notification.NotificationListenerService" /></intent-filter></service>\n    </application>`);
if (!mf.includes('ChaosAccessService')) mf = mf.replace('</application>', `    <service android:name="${pkgName}.ChaosAccessService" android:label="CHAOS PROMISE Lock &amp; Screenshot" android:stopWithTask="false" android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE" android:exported="true"><intent-filter><action android:name="android.accessibilityservice.AccessibilityService" /></intent-filter><meta-data android:name="android.accessibilityservice" android:resource="@xml/chaos_access_config" /></service>\n    </application>`);
if (!mf.includes('ChaosAlarmActivity')) mf = mf.replace('</application>', `    <activity android:name="${pkgName}.ChaosAlarmActivity" android:exported="false" android:launchMode="singleTop" android:showWhenLocked="true" android:turnScreenOn="true" android:excludeFromRecents="true" android:theme="@android:style/Theme.DeviceDefault.NoActionBar.Fullscreen" />\n    </application>`);
if (!mf.includes('ChaosAlarmReceiver')) mf = mf.replace('</application>', `    <receiver android:name="${pkgName}.ChaosAlarmReceiver" android:exported="false"><intent-filter><action android:name="${pkgName}.ALARM_STOP" /><action android:name="${pkgName}.ALARM_DISARM" /></intent-filter></receiver>\n    </application>`);
fs.writeFileSync(mfPath, mf);
console.log('CHAOS PROMISE (V12.7 Final) Android patch complete for', pkgName);
// END PATCH-ANDROID
