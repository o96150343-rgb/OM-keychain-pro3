// PATCH-ANDROID PART 1/8 (V11.9 FINAL — OPS BIT CHAIN NAME + ROBOT LOGO + ALERT HUB)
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
  sx = sx.replace(/(<string\s+name="app_name">)[\s\S]*?(<\/string>)/, '$1OPS bit chain$2');
  sx = sx.replace(/(<string\s+name="title_activity_main">)[\s\S]*?(<\/string>)/, '$1OPS bit chain$2');
  fs.writeFileSync(strPath, sx);
}

fs.writeFileSync(path.join(valDir, 'chaos_strings.xml'), `<?xml version="1.0" encoding="utf-8"?><resources><string name="chaos_acc_desc">OPS bit chain 4x Button A Screenshot Service</string></resources>`);
fs.writeFileSync(path.join(xmlDir, 'chaos_access_config.xml'), `<?xml version="1.0" encoding="utf-8"?><accessibility-service xmlns:android="http://schemas.android.com/apk/res/android" android:accessibilityEventTypes="typeWindowStateChanged" android:accessibilityFeedbackType="feedbackGeneric" android:accessibilityFlags="flagDefault" android:canTakeScreenshot="true" android:notificationTimeout="100" android:description="@string/chaos_acc_desc" />`);

fs.writeFileSync(path.join(drawDir, 'chaos_icon_bg.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#080B12" android:pathData="M0,0h108v108h-108z"/><path android:fillColor="#111827" android:pathData="M24,14 L84,14 L94,24 L94,84 L84,94 L24,94 L14,84 L14,24 Z"/><path android:fillColor="#0B1120" android:pathData="M27,18 L81,18 L90,27 L90,81 L81,90 L27,90 L18,81 L18,27 Z"/><path android:fillColor="#26FF2D55" android:pathData="M54,28 a26,26 0 1,0 0,52 a26,26 0 1,0 0,-52 z"/></vector>`);
fs.writeFileSync(path.join(drawDir, 'chaos_icon_fg.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#CBD5E1" android:pathData="M52.5,30 L55.5,30 L55.5,37 L52.5,37 Z"/><path android:fillColor="#FF2D55" android:pathData="M54,24.5 a3,3 0 1,0 0,6 a3,3 0 1,0 0,-6 z"/><path android:fillColor="#94A3B8" android:pathData="M24,50 L29,48 L29,66 L24,64 Z M84,50 L79,48 L79,66 L84,64 Z"/><path android:fillColor="#FF2D55" android:pathData="M25.5,53 L27.5,53 L27.5,61 L25.5,61 Z M80.5,53 L82.5,53 L82.5,61 L80.5,61 Z"/><path android:fillColor="#F8FAFC" android:pathData="M36,36 L72,36 L79,43 L79,69 L70,79 L38,79 L29,69 L29,43 Z"/><path android:fillColor="#CBD5E1" android:pathData="M43,36 L65,36 L62,41 L46,41 Z M39,74 L69,74 L66,79 L42,79 Z"/><path android:fillColor="#0B1120" android:pathData="M34,46 L74,46 L76,49 L76,62 L73,65 L35,65 L32,62 L32,49 Z"/><path android:fillColor="#55FF2D55" android:pathData="M37,51 L50,51 L50,60 L37,60 Z M58,51 L71,51 L71,60 L58,60 Z"/><path android:fillColor="#FF2D55" android:pathData="M38.5,52.5 L49,52.5 L47.5,58.5 L38.5,58.5 Z M59,52.5 L69.5,52.5 L69.5,58.5 L60.5,58.5 Z"/><path android:fillColor="#FFFFFF" android:pathData="M40,53.8 L43,53.8 L43,55.5 L40,55.5 Z M61,53.8 L64,53.8 L64,55.5 L61,55.5 Z"/><path android:fillColor="#0B1120" android:pathData="M42,68 L66,68 L66,72 L42,72 Z"/><path android:fillColor="#FF2D55" android:pathData="M44,69 L47.5,69 L47.5,71 L44,71 Z M49.5,69 L53,69 L53,71 L49.5,71 Z M55,69 L58.5,69 L58.5,71 L55,71 Z M60.5,69 L64,69 L64,71 L60.5,71 Z"/></vector>`);
fs.writeFileSync(path.join(drawDir, 'chaos_notif_icon.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24"><path android:fillColor="#FFFFFF" android:pathData="M11,2 L13,2 L13,5 L11,5 Z M6,5 L18,5 L20,7 L20,10 L4,10 L4,7 Z M4,10 L7,10 L7,14 L4,14 Z M11,10 L13,10 L13,14 L11,14 Z M17,10 L20,10 L20,14 L17,14 Z M4,14 L20,14 L20,18 L17,21 L7,21 L4,18 Z M2,10 L3.5,10 L3.5,16 L2,16 Z M20.5,10 L22,10 L22,16 L20.5,16 Z"/></vector>`);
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
    private static String activeCaller = "INCOMING", lastSig = "", lastMapDir = "", lastMapText = "";
    private static long lastTs = 0, lastMapTs = 0;

    public static void setCallback(AlertCallback cb) { callback = cb; }
    public static void dispatchEvent(final String type, final String phase, final String app, final String title, final String text) {
        final AlertCallback cb = callback;
        if (cb == null) return;
        handler.post(() -> { try { cb.onAlert(type, phase, app, title == null ? "" : title, text == null ? "" : text); } catch (Exception ignored) {} });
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
// PATCH-ANDROID PART 2/8 (V11.9 FINAL — MULTI-FIELD MAPS + CUSTOM LOCK-SCREEN POPUPS)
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
                PowerManager.WakeLock wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "CHAOSv11::NotifPulse");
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
// PATCH-ANDROID PART 3/8 (V11.9 FINAL — SCREENSHOT + VOICE RECORDER + SELFIE CAMERA)
fs.writeFileSync(path.join(pkgDir, 'ChaosAccessService.java'), `package ${pkgName};
import android.accessibilityservice.AccessibilityService;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.hardware.HardwareBuffer;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.view.Display;
import android.view.accessibility.AccessibilityEvent;
import java.io.OutputStream;

public class ChaosAccessService extends AccessibilityService {
    private static volatile ChaosAccessService instance;

    public static boolean isRunning() { return instance != null; }

    @Override protected void onServiceConnected() { super.onServiceConnected(); instance = this; }
    @Override public void onAccessibilityEvent(AccessibilityEvent event) {}
    @Override public void onInterrupt() {}
    @Override public boolean onUnbind(Intent intent) { instance = null; return super.onUnbind(intent); }
    @Override public void onDestroy() { instance = null; super.onDestroy(); }

    public static boolean captureScreen(final Context ctx) {
        final ChaosAccessService svc = instance;
        if (svc == null) return false;
        if (Build.VERSION.SDK_INT >= 30) {
            try {
                svc.takeScreenshot(Display.DEFAULT_DISPLAY, svc.getMainExecutor(), new AccessibilityService.TakeScreenshotCallback() {
                    @Override
                    public void onSuccess(AccessibilityService.ScreenshotResult res) {
                        if (res == null) return;
                        HardwareBuffer hb = res.getHardwareBuffer();
                        if (hb == null) return;
                        Bitmap hw = null, soft = null;
                        try {
                            hw = Bitmap.wrapHardwareBuffer(hb, res.getColorSpace());
                            if (hw != null) {
                                soft = hw.copy(Bitmap.Config.ARGB_8888, false);
                                if (soft != null) saveBitmapToGallery(ctx, soft, "CHAOS_SCR_" + System.currentTimeMillis() + ".jpg");
                            }
                        } catch (Exception ignored) {
                        } finally {
                            try { if (soft != null) soft.recycle(); } catch (Exception ignored) {}
                            try { if (hw != null) hw.recycle(); } catch (Exception ignored) {}
                            try { hb.close(); } catch (Exception ignored) {}
                        }
                    }
                    @Override public void onFailure(int errorCode) {}
                });
                return true;
            } catch (Exception ignored) { return false; }
        } else if (Build.VERSION.SDK_INT >= 28) {
            try { return svc.performGlobalAction(AccessibilityService.GLOBAL_ACTION_TAKE_SCREENSHOT); }
            catch (Exception ignored) { return false; }
        }
        return false;
    }

    private static void saveBitmapToGallery(Context ctx, Bitmap bmp, String name) {
        try {
            ContentValues cv = new ContentValues();
            cv.put(MediaStore.Images.Media.DISPLAY_NAME, name);
            cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
            if (Build.VERSION.SDK_INT >= 29) cv.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/CHAOS");
            Uri uri = ctx.getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
            if (uri != null) {
                try (OutputStream os = ctx.getContentResolver().openOutputStream(uri)) {
                    if (os != null) bmp.compress(Bitmap.CompressFormat.JPEG, 90, os);
                }
            }
        } catch (Exception ignored) {}
    }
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
        if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            return "Grant Microphone permission in HUB";
        }
        try {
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
                File f = new File(dir, activeFileName);
                mr.setOutputFile(f.getAbsolutePath());
            }

            mr.prepare();
            mr.start();
            recorder = mr;
            recording = true;
            return "";
        } catch (Exception e) {
            cleanup(ctx, false);
            return e.getMessage() != null ? e.getMessage() : "Recorder error";
        }
    }

    public static synchronized boolean stop(Context ctx) {
        if (!recording && recorder == null) return false;
        cleanup(ctx, true);
        return true;
    }

    private static void cleanup(Context ctx, boolean finalizeFile) {
        recording = false;
        if (recorder != null) {
            try { recorder.stop(); } catch (Exception ignored) {}
            try { recorder.reset(); } catch (Exception ignored) {}
            try { recorder.release(); } catch (Exception ignored) {}
            recorder = null;
        }
        if (activePfd != null) {
            try { activePfd.close(); } catch (Exception ignored) {}
            activePfd = null;
        }
        if (activeUri != null && Build.VERSION.SDK_INT >= 29) {
            try {
                if (finalizeFile) {
                    ContentValues cv = new ContentValues();
                    cv.put(MediaStore.Audio.Media.IS_PENDING, 0);
                    ctx.getContentResolver().update(activeUri, cv, null, null);
                } else {
                    ctx.getContentResolver().delete(activeUri, null, null);
                }
            } catch (Exception ignored) {}
            activeUri = null;
        }
    }
}
`);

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
                        if (uri != null) {
                            try (OutputStream os = appCtx.getContentResolver().openOutputStream(uri)) { if (os != null) os.write(bytes); }
                        }
                    }
                } catch (Exception ignored) {
                } finally {
                    try { if (img != null) img.close(); } catch (Exception ignored) {}
                    cleanup.run();
                }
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
        } catch (Exception e) {
            busy.set(false);
            return false;
        }
    }
}
`);
// PATCH-ANDROID PART 4/8 (V11.9 FINAL — OPS BIT CHAIN LIVE 5x5 SHADE + GPS + FGS)
fs.writeFileSync(path.join(pkgDir, 'ChaosKeepAliveService.java'), `package ${pkgName};
import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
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
                try {
                    if (locMgr.isProviderEnabled(p)) recordLocation(locMgr.getLastKnownLocation(p));
                } catch (Exception ignored) {}
            }
            locListener = new LocationListener() {
                @Override public void onLocationChanged(Location loc) { recordLocation(loc); }
                @Override public void onStatusChanged(String p, int s, Bundle e) {}
                @Override public void onProviderEnabled(String p) {}
                @Override public void onProviderDisabled(String p) {}
            };
            try {
                if (locMgr.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
                    locMgr.requestLocationUpdates(LocationManager.GPS_PROVIDER, 15000L, 5f, locListener, Looper.getMainLooper());
                }
            } catch (Exception ignored) {}
            try {
                if (locMgr.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) {
                    locMgr.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 30000L, 20f, locListener, Looper.getMainLooper());
                }
            } catch (Exception ignored) {}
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
        p.setColor(Color.parseColor("#0B1120"));
        c.drawRoundRect(new RectF(4, 4, 124, 124), 32, 32, p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3f); p.setColor(Color.parseColor("#2A3B5E"));
        c.drawRoundRect(new RectF(5, 5, 123, 123), 31, 31, p);
        p.setStyle(Paint.Style.FILL);
        p.setColor(Color.parseColor("#F8FAFC"));
        c.drawRoundRect(new RectF(26, 32, 102, 98), 18, 18, p);
        p.setColor(Color.parseColor("#0B1120"));
        c.drawRoundRect(new RectF(34, 46, 94, 72), 10, 10, p);
        p.setColor(Color.parseColor("#FF2D55"));
        c.drawCircle(50, 59, 7f, p);
        c.drawCircle(78, 59, 7f, p);
        c.drawCircle(64, 21, 5f, p);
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
        nb.setContentTitle(theftOn ? "OPS bit chain  ●  GUARD / REC ACTIVE" : "OPS bit chain  ●  LINK ACTIVE")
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
          .setStyle(new Notification.BigTextStyle().bigText(bigText).setSummaryText("OPS BIT CHAIN · 24/7 LIVE"));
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
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "OPS bit chain Live Shade", NotificationManager.IMPORTANCE_LOW);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
        Notification notif = buildShadeNotif("SIGNAL READY  ·  120Hz ENGINE", "LINK ▸ CONNECTED\\nALERTS ▸ CALLS · WHATSAPP · MAPS ACTIVE", theftState, true, lastMask);
        try {
            if (Build.VERSION.SDK_INT >= 34) {
                int fgsType = ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE;
                if (hasLocationPerm()) fgsType |= ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION;
                if (hasPerm(Manifest.permission.RECORD_AUDIO)) fgsType |= ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE;
                if (hasPerm(Manifest.permission.CAMERA)) fgsType |= ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA;
                startForeground(NOTIF_ID, notif, fgsType);
            } else {
                startForeground(NOTIF_ID, notif);
            }
        } catch (Exception e) {
            try {
                if (Build.VERSION.SDK_INT >= 34) startForeground(NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE);
                else startForeground(NOTIF_ID, notif);
            } catch (Exception e2) { try { startForeground(NOTIF_ID, notif); } catch (Exception ignored) {} }
        }
        try { if (wakeLock != null && !wakeLock.isHeld()) wakeLock.acquire(12 * 60 * 60 * 1000L); } catch (Exception ignored) {}
        if (locListener == null) startGpsTracking();
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        instance = null; connectedAt = 0L;
        ChaosRecorder.stop(this);
        stopGpsTracking();
        try { if (sysReceiver != null) unregisterReceiver(sysReceiver); } catch (Exception ignored) {}
        try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); } catch (Exception ignored) {}
        super.onDestroy();
    }
    @Override public IBinder onBind(Intent intent) { return null; }
}
`);
// PATCH-ANDROID PART 5/8 (V11.9 FINAL — ChaosBgPlugin Top: REC + SNAP + DND + SILENT + GPS)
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
            call.getString("big", "OPS bit chain CONNECTED"),
            call.getBoolean("theft", false),
            call.getBoolean("disp", true),
            mask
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
                        try {
                            Location l = lm.getLastKnownLocation(p);
                            if (l != null && (best == null || l.getAccuracy() < best.getAccuracy())) best = l;
                        } catch (Exception ignored) {}
                    }
                    if (best != null) ChaosKeepAliveService.recordLocation(best);
                }
            }
        } catch (Exception ignored) {}
        JSObject r = new JSObject();
        if (ChaosKeepAliveService.hasGps) {
            r.put("ok", true);
            r.put("lat", String.format(Locale.US, "%.6f", ChaosKeepAliveService.lastLat));
            r.put("lng", String.format(Locale.US, "%.6f", ChaosKeepAliveService.lastLng));
            r.put("acc", Math.round(ChaosKeepAliveService.lastAcc));
            r.put("t", ChaosKeepAliveService.lastGpsStr);
        } else {
            r.put("ok", false);
        }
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
    @PluginMethod public void openDndSettings(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT >= 23) {
                Intent i = new Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
            }
        } catch (Exception ignored) {}
        call.resolve();
    }
    @PluginMethod public void isDndPermEnabled(PluginCall call) {
        boolean ok = true;
        try {
            if (Build.VERSION.SDK_INT >= 23) {
                NotificationManager nm = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
                ok = nm != null && nm.isNotificationPolicyAccessGranted();
            }
        } catch (Exception ignored) { ok = false; }
        JSObject r = new JSObject(); r.put("enabled", ok); call.resolve(r);
    }
    @PluginMethod public void openAccessSettings(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        } catch (Exception ignored) {}
        call.resolve();
    }
    @PluginMethod public void isAccessEnabled(PluginCall call) {
        JSObject r = new JSObject(); r.put("enabled", ChaosAccessService.isRunning()); call.resolve(r);
    }
    @PluginMethod public void toggleDnd(PluginCall call) {
        JSObject r = new JSObject();
        try {
            NotificationManager nm = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 23) {
                if (nm == null || !nm.isNotificationPolicyAccessGranted()) {
                    r.put("needPerm", true); r.put("dnd", false); r.put("label", "ALLOW DND");
                    call.resolve(r); return;
                }
                int cur = nm.getCurrentInterruptionFilter();
                if (cur == NotificationManager.INTERRUPTION_FILTER_ALL || cur == NotificationManager.INTERRUPTION_FILTER_UNKNOWN) {
                    nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALARMS);
                    r.put("dnd", true); r.put("needPerm", false); r.put("label", "DND ON");
                } else {
                    nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALL);
                    r.put("dnd", false); r.put("needPerm", false); r.put("label", "DND OFF");
                }
            } else {
                r.put("dnd", false); r.put("needPerm", false); r.put("label", "DND N/A");
            }
        } catch (Exception e) {
            r.put("dnd", false); r.put("needPerm", false); r.put("label", "DND ERR");
        }
        call.resolve(r);
    }
    @PluginMethod public void toggleRecord(PluginCall call) {
        final Context ctx = getContext().getApplicationContext();
        final boolean on = call.getBoolean("on", !ChaosRecorder.isRecording());
        JSObject r = new JSObject();
        if (on) {
            String err = ChaosRecorder.start(ctx);
            r.put("recording", err.isEmpty());
            r.put("saved", false);
            r.put("file", ChaosRecorder.getLastFile());
            r.put("msg", err.isEmpty() ? "Recording started" : err);
        } else {
            boolean wasRec = ChaosRecorder.stop(ctx);
            r.put("recording", false);
            r.put("saved", wasRec);
            r.put("file", ChaosRecorder.getLastFile());
            r.put("msg", wasRec ? "Saved to Music/CHAOS" : "Not recording");
        }
        call.resolve(r);
    }
    @PluginMethod public void captureCombo(PluginCall call) {
        final Context ctx = getContext().getApplicationContext();
        boolean scrOk = ChaosAccessService.captureScreen(ctx);
        boolean camOk = ChaosSelfieCapture.capture(ctx);
        JSObject r = new JSObject();
        r.put("screenOk", scrOk);
        r.put("selfieOk", camOk);
        String msg;
        if (scrOk && camOk) msg = "Screenshot + Selfie saved to Pictures/CHAOS";
        else if (camOk) msg = "Selfie saved · Turn ON Screenshot Access in HUB";
        else if (scrOk) msg = "Screenshot saved · Grant Camera permission";
        else msg = "Enable Camera & Screenshot Access in HUB";
        r.put("msg", msg);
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
// PATCH-ANDROID PART 6/8 (V11.9 FINAL — ChaosBgPlugin Bottom: ALARM + TORCH + FOCUS)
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
                NotificationChannel ch = new NotificationChannel(ALARM_CHANNEL_ID, "OPS bit chain Full-Screen Alarm", NotificationManager.IMPORTANCE_HIGH);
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
// PATCH-ANDROID PART 7/8 (V11.9 FINAL — MainActivity 120Hz + ALWAYS-ALIVE WEBVIEW)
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
// PATCH-ANDROID PART 8/8 (V11.9 FINAL — AndroidManifest + OPS BIT CHAIN SERVICES)
const mfPath = path.join('android', 'app', 'src', 'main', 'AndroidManifest.xml');
let mf = fs.readFileSync(mfPath, 'utf8');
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
if (!mf.includes('android:hardwareAccelerated="true"')) {
  mf = mf.replace(/<application\b/, '<application android:hardwareAccelerated="true"');
}
if (!mf.includes('ChaosKeepAliveService')) mf = mf.replace('</application>', `    <service android:name="${pkgName}.ChaosKeepAliveService" android:enabled="true" android:exported="false" android:foregroundServiceType="connectedDevice|location|microphone|camera" />\n    </application>`);
if (!mf.includes('ChaosNotifListener')) mf = mf.replace('</application>', `    <service android:name="${pkgName}.ChaosNotifListener" android:label="OPS bit chain Alerts" android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE" android:exported="true"><intent-filter><action android:name="android.service.notification.NotificationListenerService" /></intent-filter></service>\n    </application>`);
if (!mf.includes('ChaosAccessService')) mf = mf.replace('</application>', `    <service android:name="${pkgName}.ChaosAccessService" android:label="OPS bit chain Screenshot" android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE" android:exported="true"><intent-filter><action android:name="android.accessibilityservice.AccessibilityService" /></intent-filter><meta-data android:name="android.accessibilityservice" android:resource="@xml/chaos_access_config" /></service>\n    </application>`);
if (!mf.includes('ChaosAlarmActivity')) mf = mf.replace('</application>', `    <activity android:name="${pkgName}.ChaosAlarmActivity" android:exported="false" android:launchMode="singleTop" android:showWhenLocked="true" android:turnScreenOn="true" android:excludeFromRecents="true" android:theme="@android:style/Theme.DeviceDefault.NoActionBar.Fullscreen" />\n    </application>`);
if (!mf.includes('ChaosAlarmReceiver')) mf = mf.replace('</application>', `    <receiver android:name="${pkgName}.ChaosAlarmReceiver" android:exported="false"><intent-filter><action android:name="${pkgName}.ALARM_STOP" /><action android:name="${pkgName}.ALARM_DISARM" /></intent-filter></receiver>\n    </application>`);
fs.writeFileSync(mfPath, mf);
console.log('OPS bit chain (V11.9) Final Android patch complete for', pkgName);
// END PATCH-ANDROID
