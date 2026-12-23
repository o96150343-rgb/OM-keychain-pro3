// PATCH-ANDROID PART 1/7 (V11.7 FINAL)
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
const javaRoot = path.join('android', 'app', 'src', 'main', 'java');
const foundMain = findMainActivity(javaRoot);
const pkgDir = foundMain ? path.dirname(foundMain) : path.join(javaRoot, 'com', 'chaos', 'keychainv11');
const pkgName = foundMain ? ((fs.readFileSync(foundMain, 'utf8').match(/^\s*package\s+([\w.]+)\s*;/m) || [])[1] || 'com.chaos.keychainv11') : 'com.chaos.keychainv11';
console.log('Detected Android package:', pkgName, 'at', pkgDir);
fs.mkdirSync(drawDir, { recursive: true });
fs.mkdirSync(mipDir, { recursive: true });
fs.mkdirSync(pkgDir, { recursive: true });

fs.writeFileSync(path.join(drawDir, 'chaos_icon_bg.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#0B1120" android:pathData="M0,0h108v108h-108z"/></vector>`);
fs.writeFileSync(path.join(drawDir, 'chaos_icon_fg.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#FFFFFF" android:pathData="M41,34a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M51,34a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M61,34a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M31,44a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M41,44a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M51,44a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M61,44a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M71,44a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M31,54a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M41,54a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M61,54a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M71,54a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M31,64a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M41,64a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M51,64a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M61,64a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M71,64a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M41,74a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0M61,74a3.5,3.5 0 1,0 7,0a3.5,3.5 0 1,0 -7,0"/><path android:fillColor="#FF2D55" android:pathData="M50.5,74a4,4 0 1,0 8,0a4,4 0 1,0 -8,0"/></vector>`);
fs.writeFileSync(path.join(drawDir, 'chaos_notif_icon.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24"><path android:fillColor="#FFFFFF" android:pathData="M7,4a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M10.4,4a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M13.8,4a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M3.6,8a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M7,8a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M10.4,8a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M13.8,8a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M17.2,8a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M3.6,12a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M7,12a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M13.8,12a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M17.2,12a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M3.6,16a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M7,16a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M10.4,16a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M13.8,16a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M17.2,16a1.6,1.6 0 1,0 3.2,0a1.6,1.6 0 1,0 -3.2,0M10.4,20a1.8,1.8 0 1,0 3.6,0a1.8,1.8 0 1,0 -3.6,0"/></vector>`);
const iconXml = `<?xml version="1.0" encoding="utf-8"?><adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@drawable/chaos_icon_bg"/><foreground android:drawable="@drawable/chaos_icon_fg"/></adaptive-icon>`;
fs.writeFileSync(path.join(mipDir, 'ic_launcher.xml'), iconXml);
fs.writeFileSync(path.join(mipDir, 'ic_launcher_round.xml'), iconXml);

fs.writeFileSync(path.join(pkgDir, 'ChaosAlertHub.java'), `package ${pkgName};
import android.os.Handler;
import android.os.Looper;

public class ChaosAlertHub {
    public interface AlertCallback { void onAlert(String type, String phase, String app, String title, String text); }
    private static volatile AlertCallback callback;
    private static final Handler handler = new Handler(Looper.getMainLooper());
    private static Runnable pendingCallText;
    private static boolean callActive = false, callTextSent = false;
    private static String activeCaller = "INCOMING", lastSig = "", lastMapDir = "";
    private static long lastTs = 0;

    public static void setCallback(AlertCallback cb) { callback = cb; }
    public static void dispatchEvent(final String type, final String phase, final String app, final String title, final String text) {
        final AlertCallback cb = callback;
        if (cb == null) return;
        handler.post(() -> { try { cb.onAlert(type, phase, app, title == null ? "" : title, text == null ? "" : text); } catch (Exception ignored) {} });
    }
    public static synchronized void dispatchNotification(String appTag, String title, String text, boolean isCall) {
        if (isCall) { triggerCall((title != null && !title.trim().isEmpty()) ? title.trim() : "INCOMING"); return; }
        if ("maps".equals(appTag)) { if (title.equals(lastMapDir)) return; lastMapDir = title; dispatchEvent("maps", "arrow", "maps", title, text); return; }
        String sig = appTag + "|" + title + "|" + text;
        long now = System.currentTimeMillis();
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
// PATCH-ANDROID PART 2/7 (V11.7 — CUSTOM LOCK-SCREEN POPUP MESSAGES)
fs.writeFileSync(path.join(pkgDir, 'ChaosNotifListener.java'), `package ${pkgName};
import android.app.Notification;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

public class ChaosNotifListener extends NotificationListenerService {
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
        CharSequence tCs = ex.getCharSequence(Notification.EXTRA_TITLE);
        CharSequence mCs = ex.getCharSequence(Notification.EXTRA_TEXT);
        if (mCs == null || mCs.length() == 0) mCs = ex.getCharSequence(Notification.EXTRA_BIG_TEXT);
        String title = tCs != null ? tCs.toString().replace('\\n', ' ').trim() : "";
        String text = mCs != null ? mCs.toString().replace('\\n', ' ').trim() : "";
        if (!isCall && title.isEmpty() && text.isEmpty()) return;
        String low = (title + " " + text).toLowerCase();
        if (isMaps) {
            String dir = "";
            if (low.contains("u-turn") || low.contains("u turn")) dir = "uturn";
            else if (low.contains("left")) dir = "left";
            else if (low.contains("right")) dir = "right";
            else if (low.contains("straight") || low.contains("continue") || low.contains("head")) dir = "up";
            if (!dir.isEmpty()) ChaosAlertHub.dispatchNotification("maps", dir, text, false);
            return;
        }
        if (!isCall && (low.contains("checking for new messages") || low.contains("backup in progress") || low.contains("whatsapp web") || title.equalsIgnoreCase("whatsapp"))) return;
        String appTag = "other";
        if (isCall) appTag = "call";
        else if ("com.whatsapp".equals(pkg) || "com.whatsapp.w4b".equals(pkg)) appTag = "wa";
        else if ("com.google.android.apps.messaging".equals(pkg) || "com.android.mms".equals(pkg) || "com.samsung.android.messaging".equals(pkg) || "com.miui.mms".equals(pkg)) appTag = "sms";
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

fs.writeFileSync(path.join(pkgDir, 'ChaosAlarmActivity.java'), `package ${pkgName};
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

public class ChaosAlarmActivity extends Activity {
    private static volatile ChaosAlarmActivity active;
    private TextView badgeTv, titleTv, subTv;

    public static void closeIfOpen() {
        ChaosAlarmActivity a = active;
        if (a != null) {
            a.runOnUiThread(() -> { try { a.finish(); } catch (Exception ignored) {} });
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
        String mode = intent != null ? intent.getStringExtra("mode") : null;
        if (mode == null || mode.isEmpty()) {
            boolean isTheft = intent != null && intent.getBooleanExtra("theft", false);
            mode = isTheft ? "theft" : "find";
        }
        if ("theft".equals(mode)) {
            badgeTv.setText("●  SECURITY ALERT  ·  THEFT DETECTED");
            titleTv.setText("HEY' OM SOMEONE TRY TO THEFT YOUR THINGS BE QUICK GET YOUR THINGS ON YOUR OWN");
            subTv.setText("Ring, Flash & Vibration Active.");
        } else if ("clap".equals(mode)) {
            badgeTv.setText("●  CLAP FINDER  ·  HIGH NOISE ALERT");
            titleTv.setText("HEY' OM SOMEONE MAKE VERY HIGH NOISE I CAN'T TOLERATE TAKE ME TO YOU");
            subTv.setText("High Noise Detected. Ring, Flash & Vibration Active.");
        } else {
            badgeTv.setText("●  FIND MY PHONE  ·  MICRO:BIT PING");
            titleTv.setText("HEY' OM CAN YOU FIND THE PHONE USING MY FEATURES");
            subTv.setText("Triggered from micro:bit V2. Alarm stays active until stopped.");
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        active = this;
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON |
            WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED |
            WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON |
            WindowManager.LayoutParams.FLAG_ALLOW_LOCK_WHILE_SCREEN_ON
        );

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setBackgroundColor(Color.parseColor("#0B0D14"));
        root.setPadding(56, 90, 56, 90);

        badgeTv = new TextView(this);
        badgeTv.setTextColor(Color.parseColor("#FF2D55"));
        badgeTv.setTextSize(13f);
        badgeTv.setTypeface(Typeface.DEFAULT_BOLD);
        badgeTv.setGravity(Gravity.CENTER);
        root.addView(badgeTv);

        titleTv = new TextView(this);
        titleTv.setTextColor(Color.WHITE);
        titleTv.setTextSize(23f);
        titleTv.setLineSpacing(6f, 1.18f);
        titleTv.setTypeface(Typeface.DEFAULT_BOLD);
        titleTv.setGravity(Gravity.CENTER);
        titleTv.setPadding(0, 34, 0, 22);
        root.addView(titleTv);

        subTv = new TextView(this);
        subTv.setTextColor(Color.parseColor("#A8B3CF"));
        subTv.setTextSize(14f);
        subTv.setGravity(Gravity.CENTER);
        subTv.setPadding(0, 0, 0, 76);
        root.addView(subTv);

        applyModeUi(getIntent());

        Button btnStop = makeBtn("STOP PHONE", Color.parseColor("#1E2538"), Color.WHITE);
        btnStop.setOnClickListener(v -> {
            ChaosBgPlugin.stopAlarmStatic(this);
            finish();
        });
        root.addView(btnStop);

        Button btnDisarm = makeBtn("DISARM BOTH", Color.parseColor("#FF2D55"), Color.WHITE);
        btnDisarm.setOnClickListener(v -> {
            ChaosBgPlugin.disarmBothStatic(this);
            finish();
        });
        root.addView(btnDisarm);

        setContentView(root);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        applyModeUi(intent);
    }

    @Override public void onBackPressed() { }
    @Override protected void onDestroy() { if (active == this) active = null; super.onDestroy(); }
}
`);
// PATCH-ANDROID PART 3/7 (V11.7 — LIVE 5x5 ANIMATED MINI-DISPLAY IN NOTIFICATION SHADE)
fs.writeFileSync(path.join(pkgDir, 'ChaosKeepAliveService.java'), `package ${pkgName};
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.drawable.Icon;
import android.os.BatteryManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.telephony.TelephonyManager;

public class ChaosKeepAliveService extends Service {
    private static final String CHANNEL_ID = "chaos_ble_shade_v2";
    private static final String ACTION_SHADE = "${pkgName}.SHADE_ACTION";
    private static final int NOTIF_ID = 1101;
    private static volatile ChaosKeepAliveService instance;
    public static volatile boolean theftState = false;
    private PowerManager.WakeLock wakeLock;
    private BroadcastReceiver sysReceiver;
    private Bitmap defaultBadge;
    private int lastMask = -1;
    private long connectedAt = 0L;
    private int lastBatState = 0;

    private Bitmap createDefaultBadge() {
        Bitmap b = Bitmap.createBitmap(128, 128, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(Color.parseColor("#0B1120"));
        c.drawRoundRect(new RectF(4, 4, 124, 124), 32, 32, p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3f); p.setColor(Color.parseColor("#2A3B5E"));
        c.drawRoundRect(new RectF(5, 5, 123, 123), 31, 31, p);
        p.setStyle(Paint.Style.FILL);
        int[][] dots = {{48,36},{64,36},{80,36},{32,52},{48,52},{64,52},{80,52},{96,52},{32,68},{48,68},{80,68},{96,68},{32,84},{48,84},{64,84},{80,84},{96,84},{48,100},{80,100}};
        p.setColor(Color.WHITE);
        for (int[] d : dots) c.drawCircle(d[0], d[1], 5.2f, p);
        p.setColor(Color.parseColor("#FF2D55"));
        c.drawCircle(64, 100, 6.4f, p);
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
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(3f);
        p.setColor(Color.parseColor(theftOn ? "#FF2D55" : "#2A3B5E"));
        c.drawRoundRect(new RectF(5, 5, 123, 123), 27, 27, p);
        p.setStyle(Paint.Style.FILL);
        int onColor = Color.parseColor(theftOn ? "#FF2D55" : "#FF3B5C");
        int glowColor = Color.parseColor("#55FF2D55");
        int offColor = Color.parseColor("#1B2438");
        for (int y = 0; y < 5; y++) {
            for (int x = 0; x < 5; x++) {
                float cx = 24f + x * 20f;
                float cy = 24f + y * 20f;
                boolean lit = ((mask >> ((4 - y) * 5 + (4 - x))) & 1) == 1;
                if (lit) {
                    p.setColor(glowColor);
                    c.drawCircle(cx, cy, 8.2f, p);
                    p.setColor(onColor);
                    c.drawCircle(cx, cy, 5.8f, p);
                } else {
                    p.setColor(offColor);
                    c.drawCircle(cx, cy, 3.8f, p);
                }
            }
        }
        return b;
    }

    private PendingIntent shadeActionIntent(String cmd, int code) {
        Intent i = new Intent(ACTION_SHADE);
        i.setPackage(getPackageName());
        i.putExtra("cmd", cmd);
        int fl = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT : PendingIntent.FLAG_UPDATE_CURRENT;
        return PendingIntent.getBroadcast(this, code, i, fl);
    }

    private Notification buildShadeNotif(String line1, String bigText, boolean theftOn, boolean dispOn, int mask) {
        theftState = theftOn;
        lastMask = mask;
        Bitmap large = createMatrixBadge(dispOn ? mask : 0, theftOn);
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int fl = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT : PendingIntent.FLAG_UPDATE_CURRENT;
        PendingIntent pi = PendingIntent.getActivity(this, 0, open, fl);
        int smIcon = getResources().getIdentifier("chaos_notif_icon", "drawable", getPackageName());
        if (smIcon == 0) smIcon = android.R.drawable.stat_sys_data_bluetooth;

        Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CHANNEL_ID) : new Notification.Builder(this);
        nb.setContentTitle(theftOn ? "CHAOS v11  ●  GUARD ARMED" : "CHAOS v11  ●  LINK ACTIVE")
          .setContentText(line1)
          .setSubText("MICRO:BIT V2")
          .setSmallIcon(smIcon)
          .setLargeIcon(large)
          .setColor(Color.parseColor("#FF2D55"))
          .setOngoing(true)
          .setOnlyAlertOnce(true)
          .setShowWhen(true)
          .setWhen(connectedAt > 0 ? connectedAt : System.currentTimeMillis())
          .setUsesChronometer(true)
          .setVisibility(Notification.VISIBILITY_PUBLIC)
          .setCategory(Notification.CATEGORY_SERVICE)
          .setContentIntent(pi)
          .setStyle(new Notification.BigTextStyle().bigText(bigText).setSummaryText("CHAOS LABS · 24/7 LIVE"));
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
        try {
            NotificationManager nm = (NotificationManager) svc.getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(NOTIF_ID, svc.buildShadeNotif(line1, bigText, theftOn, dispOn, mask));
        } catch (Exception ignored) {}
    }

    @Override
    public void onCreate() {
        super.onCreate();
        instance = this;
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        if (pm != null) { wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "CHAOSv11::BleKeepAlive"); wakeLock.setReferenceCounted(false); }
        sysReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context ctx, Intent intent) {
                if (intent == null) return;
                String act = intent.getAction();
                if (ACTION_SHADE.equals(act)) {
                    String cmd = intent.getStringExtra("cmd");
                    if ("theft".equals(cmd)) {
                        ChaosBgPlugin.stopAlarmStatic(ctx);
                        ChaosAlertHub.dispatchEvent("shade", "theft", "shade", "", "");
                    } else if (cmd != null) {
                        ChaosAlertHub.dispatchEvent("shade", cmd, "shade", "", "");
                    }
                } else if (TelephonyManager.ACTION_PHONE_STATE_CHANGED.equals(act)) {
                    String st = intent.getStringExtra(TelephonyManager.EXTRA_STATE);
                    if (TelephonyManager.EXTRA_STATE_RINGING.equals(st)) {
                        String num = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER);
                        ChaosAlertHub.triggerCall(num != null && !num.trim().isEmpty() ? num.trim() : "INCOMING");
                    } else if (TelephonyManager.EXTRA_STATE_OFFHOOK.equals(st) || TelephonyManager.EXTRA_STATE_IDLE.equals(st)) {
                        ChaosAlertHub.endCall();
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
            f.addAction(ACTION_SHADE); f.addAction(TelephonyManager.ACTION_PHONE_STATE_CHANGED); f.addAction(Intent.ACTION_BATTERY_CHANGED);
            if (Build.VERSION.SDK_INT >= 33) registerReceiver(sysReceiver, f, Context.RECEIVER_EXPORTED);
            else registerReceiver(sysReceiver, f);
        } catch (Exception ignored) {}
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (connectedAt == 0L) connectedAt = System.currentTimeMillis();
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "CHAOS v11 Live Shade", NotificationManager.IMPORTANCE_LOW);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
        Notification notif = buildShadeNotif("SIGNAL READY  ·  120Hz ENGINE", "LINK ▸ CONNECTED\\nALERTS ▸ CALLS · WHATSAPP · MAPS ACTIVE", theftState, true, lastMask);
        try {
            if (Build.VERSION.SDK_INT >= 34) startForeground(NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE);
            else startForeground(NOTIF_ID, notif);
        } catch (Exception e) { try { startForeground(NOTIF_ID, notif); } catch (Exception ignored) {} }
        try { if (wakeLock != null && !wakeLock.isHeld()) wakeLock.acquire(12 * 60 * 60 * 1000L); } catch (Exception ignored) {}
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        instance = null; connectedAt = 0L;
        try { if (sysReceiver != null) unregisterReceiver(sysReceiver); } catch (Exception ignored) {}
        try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); } catch (Exception ignored) {}
        super.onDestroy();
    }
    @Override public IBinder onBind(Intent intent) { return null; }
}
`);
// PATCH-ANDROID PART 4/7 (V11.7 — ChaosBgPlugin Top: 5x5 Mask + Silent Toggle + Overlay)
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
        ChaosAlertHub.setCallback((type, phase, app, title, text) -> {
            JSObject r = new JSObject();
            r.put("type", type); r.put("phase", phase); r.put("app", app); r.put("title", title); r.put("text", text);
            notifyListeners("chaosAlert", r);
        });
    }
    @PluginMethod public void updateShade(PluginCall call) {
        Integer mObj = call.getInt("mask");
        int mask = mObj != null ? mObj : -1;
        ChaosKeepAliveService.updateLive(
            call.getString("line1", "LINK ACTIVE"),
            call.getString("big", "CHAOS v11 CONNECTED"),
            call.getBoolean("theft", false),
            call.getBoolean("disp", true),
            mask
        );
        call.resolve();
    }
    @PluginMethod public void requestAllPermissions(PluginCall call) {
        List<String> want = new ArrayList<>();
        want.add(Manifest.permission.CAMERA); want.add(Manifest.permission.RECORD_AUDIO);
        want.add(Manifest.permission.ACCESS_FINE_LOCATION); want.add(Manifest.permission.ACCESS_COARSE_LOCATION);
        want.add(Manifest.permission.READ_PHONE_STATE); want.add(Manifest.permission.READ_CALL_LOG); want.add(Manifest.permission.READ_CONTACTS);
        if (Build.VERSION.SDK_INT >= 31) { want.add(Manifest.permission.BLUETOOTH_SCAN); want.add(Manifest.permission.BLUETOOTH_CONNECT); }
        if (Build.VERSION.SDK_INT >= 33) { want.add(Manifest.permission.POST_NOTIFICATIONS); want.add(Manifest.permission.READ_MEDIA_IMAGES); }
        else { want.add(Manifest.permission.WRITE_EXTERNAL_STORAGE); want.add(Manifest.permission.READ_EXTERNAL_STORAGE); }
        List<String> miss = new ArrayList<>();
        for (String p : want) if (ContextCompat.checkSelfPermission(getContext(), p) != PackageManager.PERMISSION_GRANTED) miss.add(p);
        if (!miss.isEmpty() && getActivity() != null) ActivityCompat.requestPermissions(getActivity(), miss.toArray(new String[0]), 920);
        JSObject r = new JSObject(); r.put("requested", miss.size()); call.resolve(r);
    }
    @PluginMethod public void requestCameraPerm(PluginCall call) {
        boolean ok = ContextCompat.checkSelfPermission(getContext(), Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
        if (!ok && getActivity() != null) ActivityCompat.requestPermissions(getActivity(), new String[]{Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO}, 921);
        JSObject r = new JSObject(); r.put("granted", ok); call.resolve(r);
    }
    @PluginMethod public void requestOverlayPerm(PluginCall call) {
        boolean ok = Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(getContext());
        if (!ok && Build.VERSION.SDK_INT >= 23) {
            try {
                Intent i = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getContext().getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
            } catch (Exception ignored) {}
        }
        JSObject r = new JSObject(); r.put("granted", ok); call.resolve(r);
    }
    @PluginMethod public void openAppSettings(PluginCall call) {
        try { Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName())); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); } catch (Exception ignored) {}
        call.resolve();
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
    @PluginMethod public void stop(PluginCall call) { try { getContext().stopService(new Intent(getContext(), ChaosKeepAliveService.class)); } catch (Exception ignored) {} call.resolve(); }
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
    @PluginMethod public void toggleSilent(PluginCall call) {
        boolean nowSilent = false;
        String label = "SOUND ON";
        try {
            Context ctx = getContext();
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (am != null) {
                int cur = am.getRingerMode();
                if (cur == AudioManager.RINGER_MODE_NORMAL) {
                    boolean dndOk = Build.VERSION.SDK_INT < 23 || (nm != null && nm.isNotificationPolicyAccessGranted());
                    if (dndOk) {
                        try { am.setRingerMode(AudioManager.RINGER_MODE_SILENT); }
                        catch (SecurityException se) { am.setRingerMode(AudioManager.RINGER_MODE_VIBRATE); }
                    } else {
                        am.setRingerMode(AudioManager.RINGER_MODE_VIBRATE);
                    }
                    nowSilent = true;
                    label = "SILENT ON";
                } else {
                    am.setRingerMode(AudioManager.RINGER_MODE_NORMAL);
                    nowSilent = false;
                    label = "SOUND ON";
                }
            }
        } catch (Exception ignored) {}
        JSObject r = new JSObject(); r.put("silent", nowSilent); r.put("label", label); call.resolve(r);
    }
    @PluginMethod public void mediaKey(PluginCall call) {
        String a = call.getString("action", "play");
        try {
            AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
            if (am != null) {
                if ("mute".equals(a)) am.adjustStreamVolume(AudioManager.STREAM_RING, AudioManager.ADJUST_MUTE, 0);
                else { int k = "next".equals(a) ? KeyEvent.KEYCODE_MEDIA_NEXT : KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE; am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, k)); am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, k)); }
            }
        } catch (Exception ignored) {} call.resolve();
    }
`);
// PATCH-ANDROID PART 5/7 (V11.7 — EXCLUSIVE AUDIO FOCUS + FALLBACK SIREN + CUSTOM MODES)
fs.appendFileSync(bgPluginPath, `
    @SuppressWarnings("deprecation")
    private static void wakeScreenBriefly(Context ctx) {
        try {
            PowerManager pm = (PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
            if (pm != null && !pm.isInteractive()) {
                PowerManager.WakeLock wl = pm.newWakeLock(
                    PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP | PowerManager.ON_AFTER_RELEASE,
                    "CHAOSv11::AlarmWake"
                );
                wl.acquire(5000L);
            }
        } catch (Exception ignored) {}
    }

    @SuppressWarnings("deprecation")
    private static void requestAlarmFocus(Context ctx) {
        try {
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return;
            if (Build.VERSION.SDK_INT >= 26) {
                AudioAttributes aa = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build();
                focusReq = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE)
                    .setAudioAttributes(aa)
                    .setAcceptsDelayedFocusGain(false)
                    .build();
                am.requestAudioFocus(focusReq);
            } else {
                am.requestAudioFocus(null, AudioManager.STREAM_ALARM, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT);
            }
        } catch (Exception ignored) {}
    }

    @SuppressWarnings("deprecation")
    private static void releaseAlarmFocus(Context ctx) {
        try {
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return;
            if (Build.VERSION.SDK_INT >= 26 && focusReq != null) {
                am.abandonAudioFocusRequest(focusReq);
                focusReq = null;
            } else {
                am.abandonAudioFocus(null);
            }
        } catch (Exception ignored) {}
    }

    private static Vibrator getVibrator(Context ctx) {
        try {
            if (Build.VERSION.SDK_INT >= 31) {
                VibratorManager vm = (VibratorManager) ctx.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
                return vm != null ? vm.getDefaultVibrator() : null;
            }
            return (Vibrator) ctx.getSystemService(Context.VIBRATOR_SERVICE);
        } catch (Exception ignored) { return null; }
    }
    private static void startVibe(Context ctx, boolean theftMode) {
        try {
            Vibrator v = getVibrator(ctx);
            if (v == null || !v.hasVibrator()) return;
            long[] pat = theftMode ? new long[]{0, 500, 180, 500, 180, 750, 260} : new long[]{0, 450, 220, 450, 220};
            if (Build.VERSION.SDK_INT >= 33) {
                v.vibrate(VibrationEffect.createWaveform(pat, 0), new VibrationAttributes.Builder().setUsage(VibrationAttributes.USAGE_ALARM).build());
            } else if (Build.VERSION.SDK_INT >= 26) {
                v.vibrate(VibrationEffect.createWaveform(pat, 0), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            } else { v.vibrate(pat, 0); }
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
                try {
                    if (Boolean.TRUE.equals(cm.getCameraCharacteristics(cid).get(CameraCharacteristics.FLASH_INFO_AVAILABLE))) {
                        cm.setTorchMode(cid, on);
                        return;
                    }
                } catch (Exception ignored) {}
            }
        } catch (Exception ignored) {}
    }

    private static void stopAlarmNow(Context ctx) {
        finding = false;
        torchOn = false;
        fh.removeCallbacksAndMessages(null);
        setTorch(ctx, false);
        stopVibe(ctx);
        try { if (alarmPlayer != null) { if (alarmPlayer.isPlaying()) alarmPlayer.stop(); alarmPlayer.release(); alarmPlayer = null; } } catch (Exception ignored) { alarmPlayer = null; }
        try { if (alarmTone != null) { if (alarmTone.isPlaying()) alarmTone.stop(); alarmTone = null; } } catch (Exception ignored) { alarmTone = null; }
        try { if (fallbackTone != null) { fallbackTone.stopTone(); fallbackTone.release(); fallbackTone = null; } } catch (Exception ignored) { fallbackTone = null; }
        releaseAlarmFocus(ctx);
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.cancel(ALARM_NOTIF_ID);
        } catch (Exception ignored) {}
        ChaosAlarmActivity.closeIfOpen();
    }

    public static void stopAlarmStatic(Context ctx) {
        final Context app = ctx.getApplicationContext();
        fh.post(() -> {
            stopAlarmNow(app);
            ChaosAlertHub.dispatchEvent("shade", "stop_phone", "shade", "", "");
        });
    }

    public static void disarmBothStatic(Context ctx) {
        final Context app = ctx.getApplicationContext();
        lastAlarmTheft = false;
        ChaosKeepAliveService.theftState = false;
        fh.post(() -> {
            stopAlarmNow(app);
            ChaosAlertHub.dispatchEvent("shade", "disarm", "shade", "", "");
        });
    }

    private static void showFullScreenAlarm(Context ctx, boolean theftMode, String mode) {
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            if (Build.VERSION.SDK_INT >= 26) {
                NotificationChannel ch = new NotificationChannel(ALARM_CHANNEL_ID, "CHAOS v11 Full-Screen Alarm", NotificationManager.IMPORTANCE_HIGH);
                ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                ch.setBypassDnd(true);
                ch.setSound(null, null);
                ch.enableVibration(false);
                nm.createNotificationChannel(ch);
            }
            String m = (mode != null && !mode.isEmpty()) ? mode : (theftMode ? "theft" : "find");
            String nTitle = "theft".equals(m) ? "SECURITY ALERT · THEFT" : ("clap".equals(m) ? "CLAP FINDER ALERT" : "FIND MY PHONE");
            String nBody = "theft".equals(m)
                ? "HEY' OM SOMEONE TRY TO THEFT YOUR THINGS BE QUICK GET YOUR THINGS ON YOUR OWN"
                : ("clap".equals(m)
                    ? "HEY' OM SOMEONE MAKE VERY HIGH NOISE I CAN'T TOLERATE TAKE ME TO YOU"
                    : "HEY' OM CAN YOU FIND THE PHONE USING MY FEATURES");

            int fl = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT : PendingIntent.FLAG_UPDATE_CURRENT;
            Intent fsIntent = new Intent(ctx, ChaosAlarmActivity.class);
            fsIntent.putExtra("theft", theftMode);
            fsIntent.putExtra("mode", m);
            fsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
            PendingIntent fsPi = PendingIntent.getActivity(ctx, 300, fsIntent, fl);

            Intent stopI = new Intent(ctx, ChaosAlarmReceiver.class);
            stopI.setAction(ChaosAlarmReceiver.ACTION_STOP);
            PendingIntent stopPi = PendingIntent.getBroadcast(ctx, 301, stopI, fl);

            Intent disarmI = new Intent(ctx, ChaosAlarmReceiver.class);
            disarmI.setAction(ChaosAlarmReceiver.ACTION_DISARM);
            PendingIntent disarmPi = PendingIntent.getBroadcast(ctx, 302, disarmI, fl);

            int smIcon = ctx.getResources().getIdentifier("chaos_notif_icon", "drawable", ctx.getPackageName());
            if (smIcon == 0) smIcon = android.R.drawable.ic_lock_idle_alarm;

            Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(ctx, ALARM_CHANNEL_ID) : new Notification.Builder(ctx);
            nb.setContentTitle(nTitle)
              .setContentText(nBody)
              .setStyle(new Notification.BigTextStyle().bigText(nBody))
              .setSmallIcon(smIcon)
              .setColor(Color.parseColor("#FF2D55"))
              .setCategory(Notification.CATEGORY_ALARM)
              .setPriority(Notification.PRIORITY_MAX)
              .setVisibility(Notification.VISIBILITY_PUBLIC)
              .setOngoing(true)
              .setAutoCancel(false)
              .setContentIntent(fsPi)
              .setFullScreenIntent(fsPi, true);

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
                int target = Math.max(cur, (int)(max * 0.88f));
                am.setStreamVolume(AudioManager.STREAM_ALARM, target, 0);
            }
        } catch (Exception ignored) {}
        Uri u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
        if (u == null) { startFallbackBeep(); return; }
        try {
            MediaPlayer mp = new MediaPlayer();
            mp.setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build());
            mp.setDataSource(ctx, u);
            mp.setLooping(true);
            mp.prepare();
            mp.start();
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
        final Context ctx = getContext().getApplicationContext();
        final boolean on = call.getBoolean("on", false);
        final boolean theftMode = call.getBoolean("theft", false);
        final String mode = call.getString("mode", theftMode ? "theft" : "find");
        fh.post(() -> {
            if (!on) { stopAlarmNow(ctx); return; }
            stopAlarmNow(ctx);
            finding = true;
            lastAlarmTheft = theftMode;
            wakeScreenBriefly(ctx);
            showFullScreenAlarm(ctx, theftMode, mode);
            startVibe(ctx, theftMode);
            startLoopingAlarmSound(ctx);
            Runnable r = new Runnable() {
                @Override public void run() {
                    if (!finding) { setTorch(ctx, false); return; }
                    torchOn = !torchOn;
                    setTorch(ctx, torchOn);
                    fh.postDelayed(this, 500L);
                }
            };
            fh.postDelayed(r, 200L);
        });
        call.resolve();
    }
}
`);
// PATCH-ANDROID PART 6/7 (V11.7 — 120Hz + ALWAYS-ALIVE BACKGROUND WEBVIEW)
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
// PATCH-ANDROID PART 7/7 (V11.7 — AndroidManifest + Overlay + Silent Policy)
const mfPath = path.join('android', 'app', 'src', 'main', 'AndroidManifest.xml');
let mf = fs.readFileSync(mfPath, 'utf8');
const perms = [
  'CAMERA', 'RECORD_AUDIO', 'MODIFY_AUDIO_SETTINGS', 'FLASHLIGHT', 'VIBRATE',
  'ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION',
  'FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_CONNECTED_DEVICE',
  'POST_NOTIFICATIONS', 'USE_FULL_SCREEN_INTENT', 'SYSTEM_ALERT_WINDOW',
  'ACCESS_NOTIFICATION_POLICY',
  'WAKE_LOCK', 'REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
  'READ_PHONE_STATE', 'READ_CALL_LOG', 'READ_CONTACTS', 'READ_MEDIA_IMAGES'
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
if (!mf.includes('android:hardwareAccelerated="true"')) {
  mf = mf.replace(/<application\b/, '<application android:hardwareAccelerated="true"');
}
if (!mf.includes('ChaosKeepAliveService')) mf = mf.replace('</application>', `    <service android:name="${pkgName}.ChaosKeepAliveService" android:enabled="true" android:exported="false" android:foregroundServiceType="connectedDevice" />\n    </application>`);
if (!mf.includes('ChaosNotifListener')) mf = mf.replace('</application>', `    <service android:name="${pkgName}.ChaosNotifListener" android:label="CHAOS v11 Alerts" android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE" android:exported="true"><intent-filter><action android:name="android.service.notification.NotificationListenerService" /></intent-filter></service>\n    </application>`);
if (!mf.includes('ChaosAlarmActivity')) mf = mf.replace('</application>', `    <activity android:name="${pkgName}.ChaosAlarmActivity" android:exported="false" android:launchMode="singleTop" android:showWhenLocked="true" android:turnScreenOn="true" android:excludeFromRecents="true" android:theme="@android:style/Theme.DeviceDefault.NoActionBar.Fullscreen" />\n    </application>`);
if (!mf.includes('ChaosAlarmReceiver')) mf = mf.replace('</application>', `    <receiver android:name="${pkgName}.ChaosAlarmReceiver" android:exported="false"><intent-filter><action android:name="${pkgName}.ALARM_STOP" /><action android:name="${pkgName}.ALARM_DISARM" /></intent-filter></receiver>\n    </application>`);
fs.writeFileSync(mfPath, mf);
console.log('CHAOS v11.7 Final Android patch complete for', pkgName);
// END PATCH-ANDROID
o
