// === PATCH-ANDROID PART 1/20 START (V13.7 — SETUP, FULL-BLEED NOTCH XMLS & ADAPTIVE ICONS) ===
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
const layoutDir = path.join(resDir, 'layout');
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

const oldVoice = path.join(pkgDir, 'ChaosVoiceEngine.java');
if (fs.existsSync(oldVoice)) fs.unlinkSync(oldVoice);

for (const cfgFile of ['capacitor.config.json', path.join('android', 'app', 'src', 'main', 'assets', 'capacitor.config.json')]) {
  if (fs.existsSync(cfgFile)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(cfgFile, 'utf8'));
      cfg.android = Object.assign({}, cfg.android || {}, { adjustMarginsForEdgeToEdge: 'disable' });
      cfg.plugins = Object.assign({}, cfg.plugins || {});
      cfg.plugins.SystemBars = Object.assign({}, cfg.plugins.SystemBars || {}, { insetsHandling: 'disable', hidden: true });
      fs.writeFileSync(cfgFile, JSON.stringify(cfg, null, 2));
      console.log('Patched', cfgFile, 'for full-bleed notch mode');
    } catch (e) { console.log(cfgFile, 'patch skipped:', e.message); }
  }
}

const actLayout = path.join(layoutDir, 'activity_main.xml');
if (fs.existsSync(actLayout)) {
  let lx = fs.readFileSync(actLayout, 'utf8');
  lx = lx.replace(/android:fitsSystemWindows="true"/g, 'android:fitsSystemWindows="false"');
  if (!lx.includes('android:fitsSystemWindows=')) {
    lx = lx.replace(/<(androidx\.coordinatorlayout\.widget\.CoordinatorLayout|FrameLayout|LinearLayout)\b/, '<$1 android:fitsSystemWindows="false"');
  }
  fs.writeFileSync(actLayout, lx);
}

const strPath = path.join(valDir, 'strings.xml');
if (fs.existsSync(strPath)) {
  let sx = fs.readFileSync(strPath, 'utf8');
  sx = sx.replace(/(<string\s+name="app_name">)[\s\S]*?(<\/string>)/, '$1CHAOS PROMISE$2');
  sx = sx.replace(/(<string\s+name="title_activity_main">)[\s\S]*?(<\/string>)/, '$1CHAOS PROMISE$2');
  fs.writeFileSync(strPath, sx);
}

const stylesPath = path.join(valDir, 'styles.xml');
if (fs.existsSync(stylesPath)) {
  let stx = fs.readFileSync(stylesPath, 'utf8');
  if (!stx.includes('xmlns:tools=')) stx = stx.replace('<resources', '<resources xmlns:tools="http://schemas.android.com/tools"');
  const styleBlock = [
    '<item name="android:windowBackground">#070A12</item>',
    '<item name="android:statusBarColor">#00000000</item>',
    '<item name="android:navigationBarColor">#00000000</item>',
    '<item name="android:windowFullscreen">true</item>',
    '<item name="android:windowLayoutInDisplayCutoutMode" tools:targetApi="28">shortEdges</item>'
  ];
  for (const sName of ['AppTheme.NoActionBar', 'AppTheme.NoActionBarLaunch']) {
    const re = new RegExp(`(<style\\s+name="${sName.replace('.', '\\.')}"[^>]*>)([\\s\\S]*?)(<\\/style>)`);
    stx = stx.replace(re, (m, open, body, close) => {
      let out = body;
      for (const item of styleBlock) {
        const key = item.match(/name="([^"]+)"/)[1];
        if (!out.includes(key)) out = `\n        ${item}${out}`;
      }
      return open + out + close;
    });
  }
  fs.writeFileSync(stylesPath, stx);
}

fs.writeFileSync(path.join(valDir, 'chaos_strings.xml'), `<?xml version="1.0" encoding="utf-8"?><resources><string name="chaos_acc_desc">CHAOS PROMISE Lock, Screenshot, Scroll and 120Hz Air Mouse Service</string></resources>`);
fs.writeFileSync(path.join(xmlDir, 'chaos_access_config.xml'), `<?xml version="1.0" encoding="utf-8"?><accessibility-service xmlns:android="http://schemas.android.com/apk/res/android" android:accessibilityEventTypes="typeWindowStateChanged" android:accessibilityFeedbackType="feedbackGeneric" android:accessibilityFlags="flagDefault|flagRetrieveInteractiveWindows" android:canRetrieveWindowContent="true" android:canPerformGestures="true" android:canTakeScreenshot="true" android:notificationTimeout="100" android:description="@string/chaos_acc_desc" />`);

fs.writeFileSync(path.join(drawDir, 'chaos_icon_bg.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#070A12" android:pathData="M0,0h108v108h-108z"/><path android:fillColor="#150B16" android:pathData="M54,8 L94,31 L94,77 L54,100 L14,77 L14,31 Z"/><path android:strokeColor="#FF2D55" android:strokeWidth="1.6" android:fillColor="#00000000" android:pathData="M54,18 L84,35 L84,73 L54,90 L24,73 L24,35 Z"/></vector>`);
fs.writeFileSync(path.join(drawDir, 'chaos_icon_fg.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:strokeColor="#F8FAFC" android:strokeWidth="3.6" android:fillColor="#0B1120" android:pathData="M54,10 L91,31 L91,77 L54,98 L17,77 L17,31 Z"/><path android:strokeColor="#FFFFFF" android:strokeWidth="6.5" android:strokeLineCap="square" android:fillColor="#00000000" android:pathData="M68,38 H46 L36,48 V60 L46,70 H68"/><path android:strokeColor="#FF2D55" android:strokeWidth="5.2" android:strokeLineCap="round" android:strokeLineJoin="round" android:fillColor="#00000000" android:pathData="M56,47 L66,54 L56,61"/><path android:fillColor="#FF2D55" android:pathData="M48,54 m-3.6,0 a3.6,3.6 0 1,0 7.2,0 a3.6,3.6 0 1,0 -7.2,0"/></vector>`);
fs.writeFileSync(path.join(drawDir, 'chaos_notif_icon.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24"><path android:fillColor="#FFFFFF" android:pathData="M12,2 L21,7 V17 L12,22 L3,17 V7 Z M16,8 H11 L8.5,10.5 V13.5 L11,16 H16 V14 H11.8 L10.5,12.7 V11.3 L11.8,10 H16 Z"/></vector>`);
const iconXml = `<?xml version="1.0" encoding="utf-8"?><adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@drawable/chaos_icon_bg"/><foreground android:drawable="@drawable/chaos_icon_fg"/></adaptive-icon>`;
fs.writeFileSync(path.join(mipDir, 'ic_launcher.xml'), iconXml);
fs.writeFileSync(path.join(mipDir, 'ic_launcher_round.xml'), iconXml);
// === PATCH-ANDROID PART 1/20 END ===
// === PATCH-ANDROID PART 2/20 START (V13.7 — ChaosAlertHub + ChaosAlarmReceiver) ===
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
      if ("INCOMING".equals(activeCaller) && !"INCOMING".equals(clean)) {
        activeCaller = clean;
        if (callTextSent) dispatchEvent("call", "text", "call", activeCaller, "");
      }
      return;
    }
    callActive = true; callTextSent = false; activeCaller = clean;
    if (pendingCallText != null) handler.removeCallbacks(pendingCallText);
    dispatchEvent("call", "buzz", "call", activeCaller, "");
    pendingCallText = () -> {
      synchronized (ChaosAlertHub.class) {
        if (!callActive) return;
        callTextSent = true;
        dispatchEvent("call", "text", "call", activeCaller, "");
      }
    };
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
// === PATCH-ANDROID PART 2/20 END ===
// === PATCH-ANDROID PART 3/20 START (V13.7 — ChaosNotifListener + ChaosRecorder) ===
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
// === PATCH-ANDROID PART 3/20 END ===
// === PATCH-ANDROID PART 4/20 START (V13.7 — ChaosAccessService 1/4: 120HZ STABLE ENGINE + 5 GLOWING CURSORS) ===
const accessPath = path.join(pkgDir, 'ChaosAccessService.java');
fs.writeFileSync(accessPath, `package ${pkgName};
import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.GestureDescription;
import android.animation.ValueAnimator;
import android.content.Context;
import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.DashPathEffect;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PixelFormat;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.util.DisplayMetrics;
import android.view.Choreographer;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.animation.LinearInterpolator;
import java.util.ArrayDeque;
import java.util.Locale;

public class ChaosAccessService extends AccessibilityService {
  private static final Handler mainH = new Handler(Looper.getMainLooper());
  private static final int CUR_SIZE = 140;
  private static final int CUR_HALF = 70;
  private static volatile ChaosAccessService instance;
  private static volatile String savedStyle = "medium";
  private static volatile int savedColor = Color.parseColor("#39FF14");
  private static volatile int savedSpeed = 5;
  private static volatile int savedSmooth = 7;

  private WindowManager wm;
  private CursorView cursorView;
  private WindowManager.LayoutParams cursorLp;
  private CatExitView catOverlayView;
  private boolean cursorShown = false, frameLoopOn = false;
  private float curX = 540f, curY = 960f;
  private float filtAx = 0f, filtAy = 0f;
  private float targetVx = 0f, targetVy = 0f, smoothVx = 0f, smoothVy = 0f;
  private long lastTiltMs = 0L, lastFrameNs = 0L;
  private int lastLpX = -9999, lastLpY = -9999;
  private int scrW = 1080, scrH = 2200;
  private boolean dragging = false, copyArmed = false;
  private float dragStartX = 540f, dragStartY = 960f;

  private final Choreographer.FrameCallback frameCb = new Choreographer.FrameCallback() {
    @Override public void doFrame(long frameTimeNanos) {
      if (!frameLoopOn || !cursorShown) { frameLoopOn = false; lastFrameNs = 0L; return; }
      float dt = lastFrameNs > 0L ? Math.min(0.05f, (frameTimeNanos - lastFrameNs) / 1000000000f) : 0.0083f;
      lastFrameNs = frameTimeNanos;
      if ((System.currentTimeMillis() - lastTiltMs) > 220L) { targetVx = 0f; targetVy = 0f; }
      int sm = Math.max(1, Math.min(10, savedSmooth));
      float baseRate = 28f - (sm - 1) * 1.9f;
      float rateX = (targetVx == 0f) ? (baseRate * 1.75f) : baseRate;
      float rateY = (targetVy == 0f) ? (baseRate * 1.75f) : baseRate;
      smoothVx += (targetVx - smoothVx) * (1f - (float) Math.exp(-dt * rateX));
      smoothVy += (targetVy - smoothVy) * (1f - (float) Math.exp(-dt * rateY));
      if (Math.abs(smoothVx) < 3.5f && targetVx == 0f) smoothVx = 0f;
      if (Math.abs(smoothVy) < 3.5f && targetVy == 0f) smoothVy = 0f;
      if (smoothVx != 0f || smoothVy != 0f) {
        curX = Math.max(12f, Math.min(scrW - 12f, curX + smoothVx * dt));
        curY = Math.max(12f, Math.min(scrH - 12f, curY + smoothVy * dt));
        applyCursorPos();
      }
      Choreographer.getInstance().postFrameCallback(this);
    }
  };

  private static class CursorView extends View {
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint glowP = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final DashPathEffect dashFx = new DashPathEffect(new float[]{9f, 7f}, 0f);
    private String style = "medium";
    private int accent = Color.parseColor("#39FF14");
    private boolean flash = false, dragOn = false, copyOn = false;
    private Shader idleGlow, flashGlow;

    CursorView(Context c) { super(c); rebuildShaders(); }

    private void rebuildShaders() {
      int r = Color.red(accent), g = Color.green(accent), b = Color.blue(accent);
      idleGlow = new RadialGradient(CUR_HALF, CUR_HALF, 62f,
        new int[]{Color.argb(175, r, g, b), Color.argb(85, r, g, b), Color.argb(0, r, g, b)},
        new float[]{0f, 0.45f, 1f}, Shader.TileMode.CLAMP);
      flashGlow = new RadialGradient(CUR_HALF, CUR_HALF, 68f,
        new int[]{Color.argb(230, r, g, b), Color.argb(135, r, g, b), Color.argb(0, r, g, b)},
        new float[]{0f, 0.52f, 1f}, Shader.TileMode.CLAMP);
    }

    void setStyleAndColor(String st, int col) {
      style = (st == null || st.isEmpty()) ? "medium" : st;
      accent = col; rebuildShaders(); invalidate();
    }
    void setDragState(boolean d, boolean cp) { dragOn = d; copyOn = cp; invalidate(); }
    void pulse() { flash = true; invalidate(); postDelayed(() -> { flash = false; invalidate(); }, 160L); }

    @Override protected void onDraw(Canvas c) {
      float cx = getWidth() * 0.5f, cy = getHeight() * 0.5f;
      int r = Color.red(accent), g = Color.green(accent), b = Color.blue(accent);
      glowP.setStyle(Paint.Style.FILL);
      glowP.setShader(flash ? flashGlow : idleGlow);
      c.drawCircle(cx, cy, flash ? 66f : 56f, glowP);

      p.setPathEffect(null);
      if (dragOn || copyOn) {
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(4.0f);
        p.setColor(dragOn ? Color.argb(245, 56, 189, 248) : Color.argb(245, 250, 204, 21));
        c.drawCircle(cx, cy, 42f, p);
      }

      if ("mini".equals(style)) {
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3.4f); p.setColor(Color.argb(185, 0, 0, 0));
        c.drawCircle(cx, cy, 8.2f, p);
        p.setStyle(Paint.Style.FILL); p.setColor(accent); c.drawCircle(cx, cy, 6.8f, p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(2.2f); p.setColor(Color.WHITE);
        c.drawCircle(cx, cy, 7.2f, p);
      } else if ("round".equals(style)) {
        p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(175, r, g, b)); c.drawCircle(cx, cy, 17f, p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(4.5f); p.setColor(Color.argb(175, 0, 0, 0)); c.drawCircle(cx, cy, 18.5f, p);
        p.setStrokeWidth(3.0f); p.setColor(Color.WHITE); c.drawCircle(cx, cy, 18.5f, p);
        p.setStyle(Paint.Style.FILL); p.setColor(Color.WHITE); c.drawCircle(cx, cy, 4.5f, p);
      } else if ("ghost".equals(style)) {
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(4.4f); p.setColor(Color.argb(145, 0, 0, 0)); c.drawCircle(cx, cy, 26f, p);
        p.setStrokeWidth(2.8f); p.setPathEffect(dashFx); p.setColor(Color.argb(245, r, g, b)); c.drawCircle(cx, cy, 26f, p);
        p.setPathEffect(null); p.setStrokeWidth(2.0f); p.setColor(Color.argb(215, 255, 255, 255)); c.drawCircle(cx, cy, 13f, p);
        p.setStyle(Paint.Style.FILL); p.setColor(accent); c.drawCircle(cx, cy, 4.4f, p);
      } else if ("transparent".equals(style)) {
        p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(flash ? 90 : 42, r, g, b)); c.drawCircle(cx, cy, 24f, p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3.8f); p.setColor(Color.argb(150, 0, 0, 0)); c.drawCircle(cx, cy, 24f, p);
        p.setStrokeWidth(2.2f); p.setColor(Color.argb(230, 255, 255, 255)); c.drawCircle(cx, cy, 24f, p);
        p.setStyle(Paint.Style.FILL); p.setColor(accent); c.drawCircle(cx, cy, 4.2f, p);
      } else {
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(5.0f); p.setColor(Color.argb(180, 0, 0, 0));
        c.drawCircle(cx, cy, 15.5f, p);
        p.setStrokeWidth(3.0f); p.setColor(Color.WHITE); c.drawCircle(cx, cy, 15.5f, p);
        p.setStrokeWidth(4.4f); p.setColor(Color.argb(170, 0, 0, 0));
        c.drawLine(cx - 28f, cy, cx - 10f, cy, p); c.drawLine(cx + 10f, cy, cx + 28f, cy, p);
        c.drawLine(cx, cy - 28f, cx, cy - 10f, p); c.drawLine(cx, cy + 10f, cx, cy + 28f, p);
        p.setStrokeWidth(2.6f); p.setColor(accent);
        c.drawLine(cx - 28f, cy, cx - 10f, cy, p); c.drawLine(cx + 10f, cy, cx + 28f, cy, p);
        c.drawLine(cx, cy - 28f, cx, cy - 10f, p); c.drawLine(cx, cy + 10f, cx, cy + 28f, p);
        p.setStyle(Paint.Style.FILL); p.setColor(accent); c.drawCircle(cx, cy, 5.2f, p);
        p.setColor(Color.WHITE); c.drawCircle(cx, cy, 2.2f, p);
      }
    }
  }
`);
// === PATCH-ANDROID PART 4/20 END ===
// === PATCH-ANDROID PART 5/20 START (V13.7 — ChaosAccessService 2/4: 4.5S BLACK & LIME CAT EATS AIR MOUSE ANIM) ===
fs.appendFileSync(accessPath, `
  private static class CatExitView extends View {
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint tp = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Path path = new Path();
    private final ValueAnimator anim;
    private float t = 0f;

    CatExitView(Context c) {
      super(c);
      tp.setTextAlign(Paint.Align.CENTER);
      tp.setTypeface(Typeface.create(Typeface.MONOSPACE, Typeface.BOLD));
      anim = ValueAnimator.ofFloat(0f, 1f);
      anim.setDuration(4500L);
      anim.setInterpolator(new LinearInterpolator());
      anim.addUpdateListener(a -> { t = (Float) a.getAnimatedValue(); invalidate(); });
    }

    void startAnim() { anim.start(); }
    void stopAnim() { try { anim.cancel(); } catch (Exception ignored) {} }

    private void drawAirMouseLogo(Canvas c, float x, float y, float sc, float alpha) {
      if (sc <= 0.02f || alpha <= 0.02f) return;
      c.save(); c.translate(x, y); c.scale(sc, sc);
      int a = Math.max(0, Math.min(255, (int) (alpha * 255f)));
      p.setStyle(Paint.Style.FILL); p.setColor(Color.argb((int) (a * 0.25f), 57, 255, 20));
      c.drawCircle(0, 0, 68f, p);
      p.setColor(Color.argb(a, 10, 20, 12)); c.drawRoundRect(new RectF(-34f, -48f, 34f, 48f), 32f, 32f, p);
      p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(4.5f); p.setColor(Color.argb(a, 57, 255, 20));
      c.drawRoundRect(new RectF(-34f, -48f, 34f, 48f), 32f, 32f, p);
      c.drawLine(0, -48f, 0, -10f, p); c.drawLine(-34f, -10f, 34f, -10f, p);
      p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(a, 190, 255, 130));
      c.drawRoundRect(new RectF(-5f, -36f, 5f, -18f), 5f, 5f, p);
      p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3f); p.setColor(Color.argb(a, 57, 255, 20));
      c.drawArc(new RectF(-52f, -78f, 52f, -26f), 215f, 110f, false, p);
      c.drawArc(new RectF(-36f, -68f, 36f, -34f), 220f, 100f, false, p);
      c.restore();
    }

    private void drawCyberCat(Canvas c, float x, float y, float sc, float jawOpen, float tailAng, boolean wink, int a) {
      c.save(); c.translate(x, y); c.scale(sc, sc);
      p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(11f); p.setStrokeCap(Paint.Cap.ROUND);
      p.setColor(Color.argb(a, 57, 255, 20));
      path.reset(); path.moveTo(-64f, 22f);
      path.quadTo(-115f, -10f + tailAng, -98f, -62f + tailAng * 0.6f);
      c.drawPath(path, p);

      p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(a, 8, 14, 9));
      c.drawOval(new RectF(-72f, -22f, 54f, 64f), p);
      p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(4.5f); p.setColor(Color.argb(a, 57, 255, 20));
      c.drawOval(new RectF(-72f, -22f, 54f, 64f), p);

      float hx = 34f, hy = -34f;
      path.reset(); path.moveTo(hx - 36f, hy - 26f); path.lineTo(hx - 48f, hy - 78f); path.lineTo(hx - 8f, hy - 44f); path.close();
      p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(a, 8, 14, 9)); c.drawPath(path, p);
      p.setStyle(Paint.Style.STROKE); p.setColor(Color.argb(a, 57, 255, 20)); c.drawPath(path, p);

      path.reset(); path.moveTo(hx + 36f, hy - 26f); path.lineTo(hx + 48f, hy - 78f); path.lineTo(hx + 8f, hy - 44f); path.close();
      p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(a, 8, 14, 9)); c.drawPath(path, p);
      p.setStyle(Paint.Style.STROKE); p.setColor(Color.argb(a, 57, 255, 20)); c.drawPath(path, p);

      p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(a, 10, 18, 11)); c.drawCircle(hx, hy, 48f, p);
      p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(4.8f); p.setColor(Color.argb(a, 57, 255, 20)); c.drawCircle(hx, hy, 48f, p);

      p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(a, 57, 255, 20));
      c.drawOval(new RectF(hx - 28f, hy - 20f, hx - 8f, hy - 4f), p);
      p.setColor(Color.argb(a, 5, 10, 5)); c.drawRect(hx - 20f, hy - 20f, hx - 16f, hy - 4f, p);
      if (wink) {
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(4.5f); p.setColor(Color.argb(a, 57, 255, 20));
        c.drawLine(hx + 8f, hy - 12f, hx + 26f, hy - 18f, p); c.drawLine(hx + 8f, hy - 12f, hx + 26f, hy - 6f, p);
      } else {
        p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(a, 57, 255, 20));
        c.drawOval(new RectF(hx + 8f, hy - 20f, hx + 28f, hy - 4f), p);
        p.setColor(Color.argb(a, 5, 10, 5)); c.drawRect(hx + 16f, hy - 20f, hx + 20f, hy - 4f, p);
      }

      p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3f); p.setColor(Color.argb(a, 163, 255, 110));
      c.drawLine(hx - 34f, hy + 4f, hx - 66f, hy - 2f, p); c.drawLine(hx - 34f, hy + 14f, hx - 64f, hy + 18f, p);
      c.drawLine(hx + 34f, hy + 4f, hx + 66f, hy - 2f, p); c.drawLine(hx + 34f, hy + 14f, hx + 64f, hy + 18f, p);

      if (jawOpen > 0.08f) {
        float mh = 34f * jawOpen;
        p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(a, 24, 5, 14));
        c.drawOval(new RectF(hx - 24f, hy + 6f, hx + 24f, hy + 16f + mh), p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3.5f); p.setColor(Color.argb(a, 57, 255, 20));
        c.drawOval(new RectF(hx - 24f, hy + 6f, hx + 24f, hy + 16f + mh), p);
        p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(a, 240, 255, 235));
        path.reset(); path.moveTo(hx - 15f, hy + 10f); path.lineTo(hx - 10f, hy + 24f); path.lineTo(hx - 5f, hy + 10f); path.close(); c.drawPath(path, p);
        path.reset(); path.moveTo(hx + 5f, hy + 10f); path.lineTo(hx + 10f, hy + 24f); path.lineTo(hx + 15f, hy + 10f); path.close(); c.drawPath(path, p);
      } else {
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3.6f); p.setColor(Color.argb(a, 57, 255, 20));
        c.drawArc(new RectF(hx - 16f, hy + 6f, hx, hy + 20f), 0f, 180f, false, p);
        c.drawArc(new RectF(hx, hy + 6f, hx + 16f, hy + 20f), 0f, 180f, false, p);
      }
      c.restore();
    }

    @Override protected void onDraw(Canvas c) {
      float w = getWidth(), h = getHeight();
      if (w <= 0 || h <= 0) return;
      float masterA = t < 0.08f ? (t / 0.08f) : (t > 0.87f ? Math.max(0f, (1f - t) / 0.13f) : 1f);
      int a = Math.max(0, Math.min(255, (int) (masterA * 255f)));

      p.setStyle(Paint.Style.FILL);
      p.setColor(Color.argb((int) (a * 0.94f), 3, 6, 3));
      c.drawRect(0, 0, w, h, p);

      p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(1.5f);
      p.setColor(Color.argb((int) (a * 0.16f), 57, 255, 20));
      float step = 64f;
      for (float gx = 0; gx < w; gx += step) c.drawLine(gx, 0, gx, h, p);
      for (float gy = (t * 240f) % step; gy < h; gy += step) c.drawLine(0, gy, w, gy, p);

      p.setStrokeWidth(6f); p.setColor(Color.argb((int) (a * 0.72f), 57, 255, 20));
      c.drawRect(12f, 12f, w - 12f, h - 12f, p);

      float cx = w * 0.5f, cy = h * 0.47f;
      float shakeX = (t >= 0.44f && t <= 0.54f) ? (float) (Math.sin(t * 240f) * 14f) : 0f;
      float shakeY = (t >= 0.44f && t <= 0.54f) ? (float) (Math.cos(t * 210f) * 10f) : 0f;
      c.save(); c.translate(shakeX, shakeY);

      if (t < 0.48f) {
        float wobble = (float) Math.sin(t * 28f) * 6f;
        float mScale = t < 0.40f ? (1.0f + 0.06f * (float) Math.sin(t * 22f)) : Math.max(0f, 1f - (t - 0.40f) / 0.08f);
        drawAirMouseLogo(c, cx + 72f + wobble, cy, mScale, masterA);
      }

      float catX, catY, jaw = 0f;
      boolean wink = (t >= 0.72f && t <= 0.85f);
      float tail = (float) Math.sin(t * 24f) * 24f;
      if (t < 0.14f) {
        float k = t / 0.14f;
        catX = -120f + (cx - 120f + 120f) * k; catY = cy + 28f;
      } else if (t < 0.44f) {
        float k = (t - 0.14f) / 0.30f;
        catX = (cx - 120f) + 152f * k;
        catY = cy + 28f - (float) Math.sin(k * Math.PI) * 115f;
        jaw = k > 0.45f ? Math.min(1f, (k - 0.45f) * 2.2f) : 0f;
      } else if (t < 0.54f) {
        float k = (t - 0.44f) / 0.10f;
        catX = cx + 32f - 48f * k; catY = cy + 16f;
        jaw = Math.max(0f, 1f - k * 1.4f);
      } else {
        catX = cx - 16f; catY = cy + 16f;
        jaw = t < 0.72f ? (float) Math.abs(Math.sin((t - 0.54f) * 42f)) * 0.48f : 0f;
      }
      drawCyberCat(c, catX, catY, Math.min(1.25f, w / 860f), jaw, tail, wink, a);

      if (t >= 0.43f && t <= 0.66f) {
        float k = (t - 0.43f) / 0.23f;
        int sa = Math.max(0, (int) ((1f - k) * a));
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(6f * (1f - k) + 1f);
        p.setColor(Color.argb(sa, 57, 255, 20));
        c.drawCircle(cx + 52f, cy - 12f, 26f + k * 210f, p);
        p.setStyle(Paint.Style.FILL);
        for (int i = 0; i < 16; i++) {
          double ang = i * (Math.PI * 2.0 / 16.0);
          float dist = 24f + k * (150f + (i % 3) * 48f);
          float sx = cx + 52f + (float) Math.cos(ang) * dist;
          float sy = cy - 12f + (float) Math.sin(ang) * dist;
          p.setColor(i % 2 == 0 ? Color.argb(sa, 57, 255, 20) : Color.argb(sa, 217, 255, 160));
          c.drawCircle(sx, sy, 6.5f * (1f - k) + 1.5f, p);
        }
      }
      c.restore();

      tp.setTextSize(w * 0.064f);
      tp.setColor(Color.argb(a, 57, 255, 20));
      String head = t < 0.45f ? "AIR MOUSE SHUTDOWN..." : "AIR MOUSE GONE!";
      c.drawText(head, cx, cy + 178f, tp);

      tp.setTextSize(w * 0.032f);
      tp.setColor(Color.argb((int) (a * 0.85f), 217, 255, 179));
      String sub = t < 0.45f ? "TARGET LOCKED · POUNCING" : (t < 0.72f ? "CHOMP! DEVOURED BY CHAOS CAT" : "CURSOR CLEARED · NORMAL MODE");
      c.drawText(sub, cx, cy + 224f, tp);
    }
  }
`);
// === PATCH-ANDROID PART 5/20 END ===
// === PATCH-ANDROID PART 6/20 START (V13.7 — ChaosAccessService 3/4: CURSOR, CAT EXIT OVERLAY & 2-STAGE STABILITY) ===
fs.appendFileSync(accessPath, `
  public static void setCursorAppearance(final String style, final String hexColor) {
    if (style != null && !style.trim().isEmpty()) savedStyle = style.trim().toLowerCase(Locale.US);
    if (hexColor != null && !hexColor.trim().isEmpty()) { try { savedColor = Color.parseColor(hexColor.trim()); } catch (Exception ignored) {} }
    final ChaosAccessService svc = instance;
    if (svc != null) mainH.post(() -> { if (svc.cursorView != null) svc.cursorView.setStyleAndColor(savedStyle, savedColor); });
  }

  public static void setMouseTuning(final int speed1To10, final int smooth1To10) {
    savedSpeed = Math.max(1, Math.min(10, speed1To10));
    savedSmooth = Math.max(1, Math.min(10, smooth1To10));
  }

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
    mainH.post(() -> { try { svc.performGlobalAction(AccessibilityService.GLOBAL_ACTION_TAKE_SCREENSHOT); } catch (Exception ignored) {} });
    return true;
  }

  public static boolean lockPhoneScreen(final Context ctx) {
    final ChaosAccessService svc = instance;
    if (svc == null || Build.VERSION.SDK_INT < 28) return false;
    mainH.post(() -> { try { svc.performGlobalAction(AccessibilityService.GLOBAL_ACTION_LOCK_SCREEN); } catch (Exception ignored) {} });
    return true;
  }

  public static boolean performBack() {
    final ChaosAccessService svc = instance;
    if (svc == null) return false;
    mainH.post(() -> { try { svc.performGlobalAction(AccessibilityService.GLOBAL_ACTION_BACK); } catch (Exception ignored) {} });
    return true;
  }

  public static boolean performHome() {
    final ChaosAccessService svc = instance;
    if (svc == null) return false;
    mainH.post(() -> { try { svc.performGlobalAction(AccessibilityService.GLOBAL_ACTION_HOME); } catch (Exception ignored) {} });
    return true;
  }

  private void refreshMetrics() {
    try {
      DisplayMetrics dm = getResources().getDisplayMetrics();
      if (dm != null && dm.widthPixels > 0 && dm.heightPixels > 0) { scrW = dm.widthPixels; scrH = dm.heightPixels; }
    } catch (Exception ignored) {}
  }

  private void applyCursorPos() {
    if (!cursorShown || wm == null || cursorView == null || cursorLp == null) return;
    int nx = Math.round(curX) - CUR_HALF, ny = Math.round(curY) - CUR_HALF;
    if (nx == lastLpX && ny == lastLpY) return;
    lastLpX = nx; lastLpY = ny; cursorLp.x = nx; cursorLp.y = ny;
    try { wm.updateViewLayout(cursorView, cursorLp); } catch (Exception ignored) {}
  }

  private void removeCatExitNow() {
    if (catOverlayView != null) {
      try { catOverlayView.stopAnim(); } catch (Exception ignored) {}
      try { if (wm != null) wm.removeView(catOverlayView); } catch (Exception ignored) {}
      catOverlayView = null;
    }
  }

  private void playCatExitInternal() {
    if (wm == null) wm = (WindowManager) getSystemService(WINDOW_SERVICE);
    if (wm == null) return;
    removeCatExitNow();
    final CatExitView v = new CatExitView(this);
    int type = Build.VERSION.SDK_INT >= 22 ? WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
    WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
      WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT, type,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
      | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
      PixelFormat.TRANSLUCENT);
    if (Build.VERSION.SDK_INT >= 28) lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    try {
      wm.addView(v, lp);
      catOverlayView = v;
      v.startAnim();
      mainH.postDelayed(() -> { if (catOverlayView == v) removeCatExitNow(); }, 4550L);
    } catch (Exception ignored) {}
  }

  private void ensureCursorInternal(boolean show, boolean playCatExit) {
    refreshMetrics();
    if (!show) {
      boolean wasVisible = cursorShown;
      frameLoopOn = false; dragging = false; copyArmed = false;
      filtAx = 0f; filtAy = 0f; targetVx = 0f; targetVy = 0f; smoothVx = 0f; smoothVy = 0f;
      if (cursorShown && wm != null && cursorView != null) { try { wm.removeView(cursorView); } catch (Exception ignored) {} }
      cursorShown = false;
      if (playCatExit && wasVisible) playCatExitInternal();
      return;
    }
    removeCatExitNow();
    if (wm == null) wm = (WindowManager) getSystemService(WINDOW_SERVICE);
    if (wm == null) return;
    if (cursorView == null) cursorView = new CursorView(this);
    cursorView.setStyleAndColor(savedStyle, savedColor);
    if (!cursorShown) {
      curX = scrW * 0.5f; curY = scrH * 0.5f; lastLpX = -9999; lastLpY = -9999;
      filtAx = 0f; filtAy = 0f; targetVx = 0f; targetVy = 0f; smoothVx = 0f; smoothVy = 0f;
      int type = Build.VERSION.SDK_INT >= 22 ? WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
      cursorLp = new WindowManager.LayoutParams(CUR_SIZE, CUR_SIZE, type,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
        | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS, PixelFormat.TRANSLUCENT);
      cursorLp.gravity = Gravity.TOP | Gravity.START;
      cursorLp.x = Math.round(curX) - CUR_HALF; cursorLp.y = Math.round(curY) - CUR_HALF;
      try { wm.addView(cursorView, cursorLp); cursorShown = true; } catch (Exception ignored) {}
    }
    if (cursorShown && !frameLoopOn) {
      frameLoopOn = true; lastFrameNs = 0L;
      Choreographer.getInstance().postFrameCallback(frameCb);
    }
  }

  public static boolean setAirMouseVisible(final boolean show, final boolean playCatExit) {
    final ChaosAccessService svc = instance;
    if (svc == null) return false;
    mainH.post(() -> svc.ensureCursorInternal(show, playCatExit));
    return true;
  }

  public static boolean setAirMouseVisible(final boolean show) { return setAirMouseVisible(show, false); }

  public static void centerAirMouse() {
    final ChaosAccessService svc = instance;
    if (svc == null) return;
    mainH.post(() -> {
      svc.ensureCursorInternal(true, false);
      svc.curX = svc.scrW * 0.5f; svc.curY = svc.scrH * 0.5f;
      svc.filtAx = 0f; svc.filtAy = 0f; svc.targetVx = 0f; svc.targetVy = 0f; svc.smoothVx = 0f; svc.smoothVy = 0f;
      svc.applyCursorPos();
    });
  }

  private static float tiltToVel(float filtered, int spd1To10, int sm1To10) {
    float dead = 55f + (sm1To10 - 1) * 7.5f;
    float a = Math.abs(filtered);
    if (a < dead) return 0f;
    float norm = Math.min(1f, (a - dead) / (680f - dead * 0.35f));
    float curve = norm * 0.28f + norm * norm * 0.52f + norm * norm * norm * 0.40f;
    float speedMult = 0.42f + (spd1To10 - 1) * 0.25f;
    float vel = curve * 1250f * speedMult;
    return filtered < 0f ? -vel : vel;
  }

  public static void moveAirMouse(final float ax, final float ay) {
    final ChaosAccessService svc = instance;
    if (svc == null) return;
    mainH.post(() -> {
      svc.ensureCursorInternal(true, false);
      svc.lastTiltMs = System.currentTimeMillis();
      int sm = Math.max(1, Math.min(10, savedSmooth));
      float alpha = 0.62f - (sm - 1) * 0.044f;
      if (Math.abs(ax - svc.filtAx) > 220f) alpha = Math.min(0.75f, alpha + 0.18f);
      svc.filtAx += (ax - svc.filtAx) * alpha;
      float alphaY = 0.62f - (sm - 1) * 0.044f;
      if (Math.abs(ay - svc.filtAy) > 220f) alphaY = Math.min(0.75f, alphaY + 0.18f);
      svc.filtAy += (ay - svc.filtAy) * alphaY;
      svc.targetVx = tiltToVel(svc.filtAx, savedSpeed, sm);
      svc.targetVy = tiltToVel(svc.filtAy, savedSpeed, sm);
    });
  }
`);
// === PATCH-ANDROID PART 6/20 END ===
// === PATCH-ANDROID PART 7/20 START (V13.7 — ChaosAccessService 4/4: TAP, COPY, DRAG, ZOOM, PAUSE & SCROLL) ===
fs.appendFileSync(accessPath, `
  public static boolean airMouseTap(final boolean longPress) {
    final ChaosAccessService svc = instance;
    if (svc == null || Build.VERSION.SDK_INT < 24) return false;
    mainH.post(() -> {
      try {
        svc.ensureCursorInternal(true, false);
        if (svc.cursorView != null) svc.cursorView.pulse();
        Path p = new Path(); p.moveTo(svc.curX, svc.curY);
        svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p, 0, longPress ? 600 : 38)).build(), null, null);
      } catch (Exception ignored) {}
    });
    return true;
  }

  public static boolean airMouseStartCopy() {
    final ChaosAccessService svc = instance;
    if (svc == null || Build.VERSION.SDK_INT < 24) return false;
    mainH.post(() -> {
      try {
        svc.ensureCursorInternal(true, false); svc.copyArmed = true;
        if (svc.cursorView != null) { svc.cursorView.setDragState(svc.dragging, true); svc.cursorView.pulse(); }
        Path p = new Path(); p.moveTo(svc.curX, svc.curY);
        svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p, 0, 620)).build(), null, null);
      } catch (Exception ignored) {}
    });
    return true;
  }

  public static boolean airMouseDragStart() {
    final ChaosAccessService svc = instance;
    if (svc == null) return false;
    mainH.post(() -> {
      svc.ensureCursorInternal(true, false); svc.dragging = true;
      svc.dragStartX = svc.curX; svc.dragStartY = svc.curY;
      if (svc.cursorView != null) svc.cursorView.setDragState(true, svc.copyArmed);
    });
    return true;
  }

  public static boolean airMouseDragEnd() {
    final ChaosAccessService svc = instance;
    if (svc == null || Build.VERSION.SDK_INT < 24) return false;
    mainH.post(() -> {
      try {
        if (!svc.dragging) return;
        svc.dragging = false; boolean wasCopy = svc.copyArmed; svc.copyArmed = false;
        if (svc.cursorView != null) { svc.cursorView.setDragState(false, false); svc.cursorView.pulse(); }
        float dist = (float) Math.hypot(svc.curX - svc.dragStartX, svc.curY - svc.dragStartY);
        Path p = new Path(); p.moveTo(svc.dragStartX, svc.dragStartY);
        if (dist >= 18f) {
          p.lineTo(svc.curX, svc.curY);
          long dur = wasCopy ? 420L : Math.max(160L, Math.min(320L, (long) (dist * 0.40f)));
          svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p, 0, dur)).build(), null, null);
        } else {
          svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p, 0, 38)).build(), null, null);
        }
      } catch (Exception ignored) {}
    });
    return true;
  }

  public static boolean airMouseZoom(final boolean zoomIn) {
    final ChaosAccessService svc = instance;
    if (svc == null || Build.VERSION.SDK_INT < 24) return false;
    mainH.post(() -> {
      try {
        svc.ensureCursorInternal(true, false);
        if (svc.cursorView != null) svc.cursorView.pulse();
        float cx = Math.max(160f, Math.min(svc.scrW - 160f, svc.curX));
        float cy = Math.max(220f, Math.min(svc.scrH - 220f, svc.curY));
        float d0 = zoomIn ? 40f : 185f, d1 = zoomIn ? 195f : 40f;
        Path p1 = new Path(); p1.moveTo(cx - d0, cy - d0); p1.lineTo(cx - d1, cy - d1);
        Path p2 = new Path(); p2.moveTo(cx + d0, cy + d0); p2.lineTo(cx + d1, cy + d1);
        GestureDescription.Builder gb = new GestureDescription.Builder();
        gb.addStroke(new GestureDescription.StrokeDescription(p1, 0, 260));
        gb.addStroke(new GestureDescription.StrokeDescription(p2, 0, 260));
        svc.dispatchGesture(gb.build(), null, null);
      } catch (Exception ignored) {}
    });
    return true;
  }

  public static boolean performCenterTap() {
    final ChaosAccessService svc = instance;
    if (svc == null || Build.VERSION.SDK_INT < 24) return false;
    mainH.post(() -> {
      try {
        svc.refreshMetrics();
        Path p = new Path(); p.moveTo(svc.scrW * 0.5f, svc.scrH * 0.48f);
        svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p, 0, 40)).build(), null, null);
      } catch (Exception ignored) {}
    });
    return true;
  }

  public static boolean performDoubleTapCenter() {
    final ChaosAccessService svc = instance;
    if (svc == null || Build.VERSION.SDK_INT < 24) return false;
    mainH.post(() -> {
      try {
        svc.refreshMetrics();
        float cx = svc.scrW * 0.5f, cy = svc.scrH * 0.48f;
        Path p1 = new Path(); p1.moveTo(cx, cy);
        Path p2 = new Path(); p2.moveTo(cx + 3f, cy - 2f);
        svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p1, 0, 35)).build(), null, null);
        mainH.postDelayed(() -> {
          try { svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p2, 0, 35)).build(), null, null); } catch (Exception ignored) {}
        }, 115L);
      } catch (Exception ignored) {}
    });
    return true;
  }

  public static boolean performSaveReel(final int fallbackXPercent, final int fallbackYPercent) {
    final ChaosAccessService svc = instance;
    if (svc == null || Build.VERSION.SDK_INT < 24) return false;
    mainH.post(() -> {
      try {
        AccessibilityNodeInfo root = svc.getRootInActiveWindow();
        if (root != null) {
          ArrayDeque<AccessibilityNodeInfo> q = new ArrayDeque<>();
          q.add(root); int checked = 0;
          while (!q.isEmpty() && checked < 160) {
            AccessibilityNodeInfo node = q.poll();
            if (node == null) continue;
            checked++;
            CharSequence cd = node.getContentDescription(), tx = node.getText();
            String s = ((cd != null ? cd.toString() : "") + " " + (tx != null ? tx.toString() : "")).toLowerCase(Locale.US);
            if ((s.contains("save") || s.contains("bookmark")) && !s.contains("message")) {
              AccessibilityNodeInfo target = node; int up = 0;
              while (target != null && !target.isClickable() && up < 4) { target = target.getParent(); up++; }
              if (target != null && target.isClickable()) { target.performAction(AccessibilityNodeInfo.ACTION_CLICK); return; }
            }
            for (int i = 0; i < node.getChildCount(); i++) { AccessibilityNodeInfo ch = node.getChild(i); if (ch != null) q.add(ch); }
          }
        }
        svc.refreshMetrics();
        float x = svc.scrW * (Math.max(5, Math.min(99, fallbackXPercent)) / 100f);
        float y = svc.scrH * (Math.max(5, Math.min(99, fallbackYPercent)) / 100f);
        Path p = new Path(); p.moveTo(x, y);
        svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p, 0, 45)).build(), null, null);
      } catch (Exception ignored) {}
    });
    return true;
  }

  public static boolean performScroll(final String dir, final int distPx) {
    final ChaosAccessService svc = instance;
    if (svc == null || Build.VERSION.SDK_INT < 24) return false;
    mainH.post(() -> {
      try {
        svc.refreshMetrics();
        float cx = svc.scrW * 0.5f, cy = svc.scrH * 0.52f;
        float half = Math.max(140f, Math.min(svc.scrH * 0.38f, distPx * 0.5f));
        float x1 = cx, y1 = cy, x2 = cx, y2 = cy;
        if ("next".equals(dir) || "up".equals(dir)) { y1 = cy + half; y2 = cy - half; }
        else if ("prev".equals(dir) || "down".equals(dir)) { y1 = cy - half; y2 = cy + half; }
        else if ("left".equals(dir)) { float h = Math.min(svc.scrW * 0.38f, half); x1 = cx + h; x2 = cx - h; }
        else if ("right".equals(dir)) { float h = Math.min(svc.scrW * 0.38f, half); x1 = cx - h; x2 = cx + h; }
        else if ("tap".equals(dir)) {
          Path tp = new Path(); tp.moveTo(cx, cy);
          svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(tp, 0, 40)).build(), null, null);
          return;
        }
        Path p = new Path(); p.moveTo(x1, y1); p.lineTo(x2, y2);
        svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p, 0, 190)).build(), null, null);
      } catch (Exception ignored) {}
    });
    return true;
  }

  @Override protected void onServiceConnected() { super.onServiceConnected(); instance = this; refreshMetrics(); }
  @Override public void onAccessibilityEvent(AccessibilityEvent event) {}
  @Override public void onInterrupt() {}
  @Override public boolean onUnbind(Intent intent) { removeCatExitNow(); ensureCursorInternal(false, false); instance = null; return super.onUnbind(intent); }
  @Override public void onDestroy() { removeCatExitNow(); ensureCursorInternal(false, false); instance = null; super.onDestroy(); }
}
`);
// === PATCH-ANDROID PART 7/20 END ===
// === PATCH-ANDROID PART 8/20 START (V13.7 — ChaosAlarmActivity: LOCKSCREEN ANIMATED THEFT / CLAP / FIND POPUP) ===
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
    if (a != null) a.runOnUiThread(() -> { try { a.finish(); } catch (Exception ignored) {} });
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
      anim.setDuration(1450L); anim.setRepeatCount(ValueAnimator.INFINITE);
      anim.setInterpolator(new AccelerateDecelerateInterpolator());
      anim.addUpdateListener(a -> { t = (Float) a.getAnimatedValue(); invalidate(); });
      anim.start();
    }
    void setMode(String m) { mode = (m == null || m.isEmpty()) ? "find" : m; invalidate(); }

    private void drawMicrobit(Canvas c, float cx, float cy, float s, boolean glow) {
      p.setStyle(Paint.Style.FILL); p.setColor(Color.parseColor("#0A0F1C"));
      c.drawRoundRect(new RectF(cx - s, cy - s * 0.8f, cx + s, cy + s * 0.8f), 14f, 14f, p);
      p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3.2f);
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
      p.setStyle(Paint.Style.FILL); p.setColor(Color.parseColor("#111827"));
      c.drawRoundRect(new RectF(cx - w, cy - h, cx + w, cy + h), 18f, 18f, p);
      p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3f); p.setColor(Color.parseColor("#38BDF8"));
      c.drawRoundRect(new RectF(cx - w, cy - h, cx + w, cy + h), 18f, 18f, p);
      p.setStyle(Paint.Style.FILL); p.setColor(Color.parseColor("#0B253A"));
      c.drawRoundRect(new RectF(cx - w + 7, cy - h + 14, cx + w - 7, cy + h - 14), 10f, 10f, p);
    }

    @Override protected void onDraw(Canvas c) {
      super.onDraw(c);
      float w = getWidth(), h = getHeight();
      if (w <= 0 || h <= 0) return;
      float cy = h * 0.56f;
      p.setStyle(Paint.Style.FILL); p.setColor(Color.parseColor("#12192C"));
      c.drawRoundRect(new RectF(0, 0, w, h), 32f, 32f, p);

      if ("theft".equals(mode)) {
        float bitX = w * 0.72f; drawMicrobit(c, bitX, cy, 42f, true);
        float reach = (float) Math.sin(t * Math.PI * 2f) * 16f;
        float shX = w * 0.24f + Math.max(0f, reach);
        p.setColor(Color.parseColor("#050609")); c.drawCircle(shX, cy - 52f, 17f, p);
        c.drawRoundRect(new RectF(shX - 18f, cy - 32f, shX + 18f, cy + 36f), 14f, 14f, p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(13f); p.setStrokeCap(Paint.Cap.ROUND);
        path.reset(); path.moveTo(shX + 12f, cy - 16f); path.lineTo(bitX - 36f, cy - 6f + reach * 0.35f); c.drawPath(path, p);
        p.setStrokeWidth(3f); p.setColor(Color.argb((int) ((1f - t) * 220), 255, 45, 85));
        c.drawCircle(bitX - 36f, cy, 18f + t * 28f, p);
      } else if ("clap".equals(mode)) {
        float bitX = w * 0.74f; drawMicrobit(c, bitX, cy, 40f, true);
        float spX = w * 0.22f, open = (float) Math.abs(Math.sin(t * Math.PI * 2f)) * 11f;
        p.setStyle(Paint.Style.FILL); p.setColor(Color.parseColor("#050609"));
        c.drawCircle(spX, cy - 48f, 17f, p);
        c.drawRoundRect(new RectF(spX - 18f, cy - 28f, spX + 18f, cy + 38f), 14f, 14f, p);
        p.setColor(Color.parseColor("#FF2D55")); c.drawOval(new RectF(spX + 10f, cy - 52f - open, spX + 26f, cy - 38f + open), p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3.5f);
        for (int i = 0; i < 3; i++) {
          float pProg = (t + i * 0.33f) % 1f, x0 = spX + 34f + pProg * (bitX - spX - 78f);
          p.setColor(Color.argb((int) ((1f - pProg) * 230), 255, 45, 85));
          path.reset(); path.moveTo(x0 - 8f, cy - 34f - pProg * 14f); path.quadTo(x0 + 8f, cy - 20f, x0 - 8f, cy - 6f + pProg * 14f); c.drawPath(path, p);
        }
      } else {
        float bitX = w * 0.24f, phX = w * 0.76f; drawMicrobit(c, bitX, cy, 38f, false); drawPhone(c, phX, cy, 32f, 52f);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3.5f);
        for (int i = 0; i < 3; i++) {
          float pProg = (t + i * 0.33f) % 1f, x = bitX + 42f + pProg * (phX - bitX - 80f);
          p.setColor(Color.argb((int) (Math.sin(pProg * Math.PI) * 235), 56, 189, 248));
          path.reset(); path.moveTo(x - 10f, cy - 24f); path.lineTo(x + 8f, cy); path.lineTo(x - 10f, cy + 24f); c.drawPath(path, p);
        }
      }
    }
  }

  private Button makeBtn(String label, int bgColor, int txtColor) {
    Button b = new Button(this);
    b.setText(label); b.setTextColor(txtColor); b.setTextSize(17f); b.setTypeface(Typeface.DEFAULT_BOLD); b.setAllCaps(true);
    GradientDrawable gd = new GradientDrawable(); gd.setColor(bgColor); gd.setCornerRadius(90f); b.setBackground(gd);
    b.setPadding(40, 46, 40, 46);
    LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
    lp.setMargins(0, 26, 0, 0); b.setLayoutParams(lp);
    return b;
  }

  private void applyModeUi(Intent intent) {
    String name = ChaosAlertHub.getUserName(this).toUpperCase();
    String mode = intent != null ? intent.getStringExtra("mode") : null;
    if (mode == null || mode.isEmpty()) mode = (intent != null && intent.getBooleanExtra("theft", false)) ? "theft" : "find";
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

  @Override protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState); active = this;
    if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED |
      WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON | WindowManager.LayoutParams.FLAG_ALLOW_LOCK_WHILE_SCREEN_ON);
    LinearLayout root = new LinearLayout(this);
    root.setOrientation(LinearLayout.VERTICAL); root.setGravity(Gravity.CENTER);
    root.setBackgroundColor(Color.parseColor("#0B0D14")); root.setPadding(48, 72, 48, 72);
    badgeTv = new TextView(this); badgeTv.setTextColor(Color.parseColor("#FF2D55")); badgeTv.setTextSize(13f);
    badgeTv.setTypeface(Typeface.DEFAULT_BOLD); badgeTv.setGravity(Gravity.CENTER); root.addView(badgeTv);
    sceneView = new SceneAnimView(this);
    LinearLayout.LayoutParams slp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 310);
    slp.setMargins(0, 24, 0, 12); sceneView.setLayoutParams(slp); root.addView(sceneView);
    titleTv = new TextView(this); titleTv.setTextColor(Color.WHITE); titleTv.setTextSize(21f); titleTv.setLineSpacing(5f, 1.16f);
    titleTv.setTypeface(Typeface.DEFAULT_BOLD); titleTv.setGravity(Gravity.CENTER); titleTv.setPadding(0, 20, 0, 14); root.addView(titleTv);
    subTv = new TextView(this); subTv.setTextColor(Color.parseColor("#A8B3CF")); subTv.setTextSize(13.5f);
    subTv.setGravity(Gravity.CENTER); subTv.setPadding(0, 0, 0, 48); root.addView(subTv);
    applyModeUi(getIntent());
    Button btnStop = makeBtn("STOP PHONE", Color.parseColor("#1E2538"), Color.WHITE);
    btnStop.setOnClickListener(v -> { ChaosBgPlugin.stopAlarmStatic(this); finish(); }); root.addView(btnStop);
    Button btnDisarm = makeBtn("DISARM BOTH", Color.parseColor("#FF2D55"), Color.WHITE);
    btnDisarm.setOnClickListener(v -> { ChaosBgPlugin.disarmBothStatic(this); finish(); }); root.addView(btnDisarm);
    setContentView(root);
  }

  @Override protected void onNewIntent(Intent intent) { super.onNewIntent(intent); setIntent(intent); applyModeUi(intent); }
  @Override public void onBackPressed() { }
  @Override protected void onDestroy() { if (active == this) active = null; super.onDestroy(); }
}
`);
// === PATCH-ANDROID PART 8/20 END ===
// === PATCH-ANDROID PART 9/20 START (V13.7 — ChaosSelfieCapture 1/2: DUAL REQUEST + WATERMARK) ===
const selfiePath = path.join(pkgDir, 'ChaosSelfieCapture.java');
fs.writeFileSync(selfiePath, `package ${pkgName};
import android.Manifest;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ImageFormat;
import android.graphics.LinearGradient;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.SurfaceTexture;
import android.graphics.Typeface;
import android.hardware.camera2.CameraCaptureSession;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraDevice;
import android.hardware.camera2.CameraManager;
import android.hardware.camera2.CaptureRequest;
import android.hardware.camera2.params.StreamConfigurationMap;
import android.media.ExifInterface;
import android.media.Image;
import android.media.ImageReader;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Size;
import android.view.Surface;
import androidx.core.content.ContextCompat;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicBoolean;

public class ChaosSelfieCapture {
  public interface DualCallback { void onDone(boolean frontOk, boolean backOk); }
  private interface SingleCallback { void onDone(boolean ok); }
  private static final AtomicBoolean busy = new AtomicBoolean(false);
  private static final Handler mainH = new Handler(Looper.getMainLooper());

  public static boolean captureRequested(final Context appCtx, final boolean wantFront, final boolean wantBack, final boolean withStamp, final DualCallback cb) {
    if (!wantFront && !wantBack) { if (cb != null) mainH.post(() -> cb.onDone(false, false)); return false; }
    if (ContextCompat.checkSelfPermission(appCtx, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
      if (cb != null) mainH.post(() -> cb.onDone(false, false)); return false;
    }
    if (!busy.compareAndSet(false, true)) return false;
    if (wantFront && wantBack) {
      captureOne(appCtx, true, withStamp, frontOk -> mainH.postDelayed(() -> captureOne(appCtx, false, withStamp, backOk -> {
        busy.set(false); if (cb != null) mainH.post(() -> cb.onDone(frontOk, backOk));
      }), 450L));
    } else if (wantFront) {
      captureOne(appCtx, true, withStamp, frontOk -> { busy.set(false); if (cb != null) mainH.post(() -> cb.onDone(frontOk, false)); });
    } else {
      captureOne(appCtx, false, withStamp, backOk -> { busy.set(false); if (cb != null) mainH.post(() -> cb.onDone(false, backOk)); });
    }
    return true;
  }

  private static byte[] stampPhoto(byte[] raw, boolean isFront) {
    try {
      int deg = 0;
      if (Build.VERSION.SDK_INT >= 24) {
        try (ByteArrayInputStream bis = new ByteArrayInputStream(raw)) {
          int ori = new ExifInterface(bis).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
          if (ori == ExifInterface.ORIENTATION_ROTATE_90) deg = 90;
          else if (ori == ExifInterface.ORIENTATION_ROTATE_180) deg = 180;
          else if (ori == ExifInterface.ORIENTATION_ROTATE_270) deg = 270;
        } catch (Exception ignored) {}
      }
      Bitmap src = BitmapFactory.decodeByteArray(raw, 0, raw.length);
      if (src == null) return raw;
      if (deg != 0) {
        Matrix m = new Matrix(); m.postRotate(deg);
        Bitmap rot = Bitmap.createBitmap(src, 0, 0, src.getWidth(), src.getHeight(), m, true);
        if (rot != src) src.recycle();
        src = rot;
      }
      Bitmap out = src.isMutable() ? src : src.copy(Bitmap.Config.ARGB_8888, true);
      if (out != src) src.recycle();

      int w = out.getWidth(), h = out.getHeight();
      float u = Math.max(0.75f, Math.min(w, h) / 1080f);
      Canvas c = new Canvas(out);
      Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);

      Date now = new Date();
      String title = "CHAOS PROMISE";
      String line2 = "T- " + new SimpleDateFormat("hh:mm:ss a", Locale.US).format(now) + "   D- " + new SimpleDateFormat("dd MMM yyyy", Locale.US).format(now);
      String camPrefix = "Cam - ", camTag = isFront ? "{f}" : "{b}";
      int accent = isFront ? Color.parseColor("#FF2D55") : Color.parseColor("#38BDF8");

      Paint tp = new Paint(Paint.ANTI_ALIAS_FLAG);
      tp.setColor(Color.WHITE); tp.setTypeface(Typeface.DEFAULT_BOLD); tp.setTextSize(19.5f * u);
      tp.setShadowLayer(3.2f * u, 0f, 1.2f * u, Color.argb(195, 0, 0, 0));

      Paint mp = new Paint(Paint.ANTI_ALIAS_FLAG);
      mp.setColor(Color.parseColor("#F1F5F9")); mp.setTypeface(Typeface.MONOSPACE); mp.setTextSize(15.0f * u);
      mp.setShadowLayer(3.0f * u, 0f, 1.1f * u, Color.argb(195, 0, 0, 0));

      Paint cp = new Paint(mp); cp.setColor(accent); cp.setTypeface(Typeface.create(Typeface.MONOSPACE, Typeface.BOLD));

      float padX = 16f * u, padY = 12f * u, gap1 = 22f * u, gap2 = 21f * u;
      float w1 = tp.measureText(title) + 18f * u, w2 = mp.measureText(line2), w3 = mp.measureText(camPrefix) + cp.measureText(camTag);
      float boxW = Math.min(w - 32f * u, Math.max(w1, Math.max(w2, w3)) + padX * 2f);
      float boxH = padY * 2f + 16f * u + gap1 + gap2;
      float left = 18f * u, top = h - boxH - 18f * u, rad = 14f * u;
      RectF box = new RectF(left, top, left + boxW, top + boxH);

      p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(78, 10, 16, 28)); c.drawRoundRect(box, rad, rad, p);
      Paint sheen = new Paint(Paint.ANTI_ALIAS_FLAG); sheen.setStyle(Paint.Style.FILL);
      sheen.setShader(new LinearGradient(left, top, left, top + boxH, Color.argb(62, 255, 255, 255), Color.argb(10, 255, 255, 255), Shader.TileMode.CLAMP));
      c.drawRoundRect(box, rad, rad, sheen);
      p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(1.5f * u); p.setColor(Color.argb(135, 255, 255, 255)); c.drawRoundRect(box, rad, rad, p);

      float tx = left + padX, y1 = top + padY + 15f * u, y2 = y1 + gap1, y3 = y2 + gap2;
      c.drawText(title, tx, y1, tp);
      float dotX = tx + tp.measureText(title) + 11f * u, dotY = y1 - 6.2f * u;
      p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(90, Color.red(accent), Color.green(accent), Color.blue(accent))); c.drawCircle(dotX, dotY, 6.4f * u, p);
      p.setColor(accent); c.drawCircle(dotX, dotY, 3.8f * u, p);
      c.drawText(line2, tx, y2, mp); c.drawText(camPrefix, tx, y3, mp); c.drawText(camTag, tx + mp.measureText(camPrefix), y3, cp);

      ByteArrayOutputStream baos = new ByteArrayOutputStream();
      out.compress(Bitmap.CompressFormat.JPEG, 92, baos); out.recycle();
      return baos.toByteArray();
    } catch (Exception ignored) { return raw; }
  }
`);
// === PATCH-ANDROID PART 9/20 END ===
// === PATCH-ANDROID PART 10/20 START (V13.7 — ChaosSelfieCapture 2/2: SILENT CAMERA2 CAPTURE TO PICTURES/CHAOS) ===
fs.appendFileSync(selfiePath, `
  @SuppressWarnings({"MissingPermission", "deprecation"})
  private static void captureOne(final Context appCtx, final boolean wantFront, final boolean withStamp, final SingleCallback doneCb) {
    try {
      final CameraManager cm = (CameraManager) appCtx.getSystemService(Context.CAMERA_SERVICE);
      if (cm == null) { doneCb.onDone(false); return; }
      int targetFacing = wantFront ? CameraCharacteristics.LENS_FACING_FRONT : CameraCharacteristics.LENS_FACING_BACK;
      String chosenId = null; int sensorOrient = wantFront ? 270 : 90;
      for (String id : cm.getCameraIdList()) {
        CameraCharacteristics cc = cm.getCameraCharacteristics(id);
        Integer facing = cc.get(CameraCharacteristics.LENS_FACING);
        if (facing != null && facing == targetFacing) {
          chosenId = id;
          Integer so = cc.get(CameraCharacteristics.SENSOR_ORIENTATION);
          if (so != null) sensorOrient = so;
          break;
        }
      }
      if (chosenId == null) { doneCb.onDone(false); return; }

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
      final HandlerThread ht = new HandlerThread(wantFront ? "ChaosFrontCam" : "ChaosBackCam");
      ht.start();
      final Handler h = new Handler(ht.getLooper());
      final ImageReader reader = ImageReader.newInstance(pick.getWidth(), pick.getHeight(), ImageFormat.JPEG, 2);
      final SurfaceTexture dummyTex = new SurfaceTexture(wantFront ? 10 : 11);
      dummyTex.setDefaultBufferSize(640, 480);
      final Surface previewSurface = new Surface(dummyTex);
      final CameraDevice[] camRef = new CameraDevice[1];
      final CameraCaptureSession[] sessRef = new CameraCaptureSession[1];
      final AtomicBoolean closed = new AtomicBoolean(false);
      final AtomicBoolean savedOk = new AtomicBoolean(false);

      final Runnable cleanup = () -> {
        if (!closed.compareAndSet(false, true)) return;
        try { if (sessRef[0] != null) sessRef[0].close(); } catch (Exception ignored) {}
        try { if (camRef[0] != null) camRef[0].close(); } catch (Exception ignored) {}
        try { reader.close(); } catch (Exception ignored) {}
        try { previewSurface.release(); } catch (Exception ignored) {}
        try { dummyTex.release(); } catch (Exception ignored) {}
        try { ht.quitSafely(); } catch (Exception ignored) {}
        doneCb.onDone(savedOk.get());
      };
      h.postDelayed(cleanup, 6000L);

      reader.setOnImageAvailableListener(r -> {
        Image img = null;
        try {
          img = r.acquireLatestImage();
          if (img != null) {
            ByteBuffer buf = img.getPlanes()[0].getBuffer();
            byte[] rawBytes = new byte[buf.remaining()]; buf.get(rawBytes);
            byte[] outBytes = withStamp ? stampPhoto(rawBytes, wantFront) : rawBytes;
            String ts = new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(new Date());
            String fname = (wantFront ? "CHAOS_F_" : "CHAOS_B_") + ts + ".jpg";
            ContentValues cv = new ContentValues();
            cv.put(MediaStore.Images.Media.DISPLAY_NAME, fname);
            cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
            if (Build.VERSION.SDK_INT >= 29) cv.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/CHAOS");
            Uri uri = appCtx.getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
            if (uri != null) {
              try (OutputStream os = appCtx.getContentResolver().openOutputStream(uri)) {
                if (os != null) { os.write(outBytes); savedOk.set(true); }
              }
            }
          }
        } catch (Exception ignored) {
        } finally { try { if (img != null) img.close(); } catch (Exception ignored) {} cleanup.run(); }
      }, h);

      cm.openCamera(chosenId, new CameraDevice.StateCallback() {
        @Override public void onOpened(final CameraDevice dev) {
          camRef[0] = dev;
          try {
            dev.createCaptureSession(Arrays.asList(previewSurface, reader.getSurface()), new CameraCaptureSession.StateCallback() {
              @Override public void onConfigured(final CameraCaptureSession session) {
                sessRef[0] = session;
                try {
                  CaptureRequest.Builder prev = dev.createCaptureRequest(CameraDevice.TEMPLATE_PREVIEW);
                  prev.addTarget(previewSurface);
                  prev.set(CaptureRequest.CONTROL_AE_MODE, CaptureRequest.CONTROL_AE_MODE_ON);
                  prev.set(CaptureRequest.CONTROL_AF_MODE, CaptureRequest.CONTROL_AF_MODE_CONTINUOUS_PICTURE);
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
                  }, 550L);
                } catch (Exception e) { cleanup.run(); }
              }
              @Override public void onConfigureFailed(CameraCaptureSession s) { cleanup.run(); }
            }, h);
          } catch (Exception e) { cleanup.run(); }
        }
        @Override public void onDisconnected(CameraDevice dev) { camRef[0] = dev; cleanup.run(); }
        @Override public void onError(CameraDevice dev, int err) { camRef[0] = dev; cleanup.run(); }
      }, h);
    } catch (Exception e) { doneCb.onDone(false); }
  }
}
`);
// === PATCH-ANDROID PART 10/20 END ===
// === PATCH-ANDROID PART 11/20 START (V13.7 — ChaosFrontVideo: UNLIMITED FRONT/BACK VIDEO + MIC ALWAYS ON) ===
fs.writeFileSync(path.join(pkgDir, 'ChaosFrontVideo.java'), `package ${pkgName};
import android.Manifest;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageManager;
import android.hardware.camera2.CameraCaptureSession;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraDevice;
import android.hardware.camera2.CameraManager;
import android.hardware.camera2.CaptureRequest;
import android.hardware.camera2.params.StreamConfigurationMap;
import android.media.MediaRecorder;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.provider.MediaStore;
import android.util.Size;
import android.view.Surface;
import androidx.core.content.ContextCompat;
import java.io.File;
import java.text.SimpleDateFormat;
import java.util.Collections;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicBoolean;

public class ChaosFrontVideo {
  public interface DoneCallback { void onDone(boolean ok, String fileName, String msg); }
  private static final AtomicBoolean recording = new AtomicBoolean(false);
  private static final Handler mainH = new Handler(Looper.getMainLooper());
  private static volatile String lastFile = "";
  private static volatile Handler activeCamH;
  private static volatile Runnable activeFinishTask;

  public static boolean isRecording() { return recording.get(); }
  public static String getLastFile() { return lastFile; }

  public static boolean stop() {
    Handler h = activeCamH;
    Runnable fin = activeFinishTask;
    if (!recording.get() || h == null || fin == null) return false;
    try { h.post(fin); return true; } catch (Exception ignored) { return false; }
  }

  @SuppressWarnings({"MissingPermission", "deprecation"})
  public static boolean start(final Context appCtx, final boolean useBackCamera, final DoneCallback cb) {
    if (ContextCompat.checkSelfPermission(appCtx, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
      if (cb != null) mainH.post(() -> cb.onDone(false, "", "Grant Camera permission in HUB"));
      return false;
    }
    if (!recording.compareAndSet(false, true)) {
      if (cb != null) mainH.post(() -> cb.onDone(false, lastFile, "Video already recording"));
      return false;
    }
    final boolean hasMic = ContextCompat.checkSelfPermission(appCtx, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
    final String lensTag = useBackCamera ? "Back [B]" : "Front [F]";
    try {
      final CameraManager cm = (CameraManager) appCtx.getSystemService(Context.CAMERA_SERVICE);
      if (cm == null) { recording.set(false); if (cb != null) mainH.post(() -> cb.onDone(false, "", "Camera unavailable")); return false; }
      int targetFacing = useBackCamera ? CameraCharacteristics.LENS_FACING_BACK : CameraCharacteristics.LENS_FACING_FRONT;
      String chosenId = null; int sensorOrient = useBackCamera ? 90 : 270;
      for (String id : cm.getCameraIdList()) {
        CameraCharacteristics cc = cm.getCameraCharacteristics(id);
        Integer facing = cc.get(CameraCharacteristics.LENS_FACING);
        if (facing != null && facing == targetFacing) {
          chosenId = id;
          Integer so = cc.get(CameraCharacteristics.SENSOR_ORIENTATION);
          if (so != null) sensorOrient = so;
          break;
        }
      }
      if (chosenId == null) { recording.set(false); if (cb != null) mainH.post(() -> cb.onDone(false, "", lensTag + " camera not found")); return false; }

      Size pick = new Size(640, 480);
      try {
        StreamConfigurationMap map = cm.getCameraCharacteristics(chosenId).get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP);
        if (map != null) {
          Size[] sizes = map.getOutputSizes(MediaRecorder.class);
          if (sizes != null) {
            for (Size s : sizes) {
              if (s.getWidth() == 1280 && s.getHeight() == 720) { pick = s; break; }
              if (s.getWidth() <= 1280 && s.getHeight() <= 720 && (s.getWidth() * s.getHeight()) > (pick.getWidth() * pick.getHeight())) pick = s;
            }
          }
        }
      } catch (Exception ignored) {}

      final String ts = new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(new Date());
      final String fname = (useBackCamera ? "CHAOS_VID_B_" : "CHAOS_VID_F_") + ts + ".mp4";
      lastFile = fname;
      final MediaRecorder mr = Build.VERSION.SDK_INT >= 31 ? new MediaRecorder(appCtx) : new MediaRecorder();
      final Uri[] uriRef = new Uri[1];
      final ParcelFileDescriptor[] pfdRef = new ParcelFileDescriptor[1];

      if (hasMic) mr.setAudioSource(MediaRecorder.AudioSource.MIC);
      mr.setVideoSource(MediaRecorder.VideoSource.SURFACE);
      mr.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
      if (Build.VERSION.SDK_INT >= 29) {
        ContentValues cv = new ContentValues();
        cv.put(MediaStore.Video.Media.DISPLAY_NAME, fname);
        cv.put(MediaStore.Video.Media.MIME_TYPE, "video/mp4");
        cv.put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/CHAOS");
        cv.put(MediaStore.Video.Media.IS_PENDING, 1);
        uriRef[0] = appCtx.getContentResolver().insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, cv);
        if (uriRef[0] == null) throw new IllegalStateException("Cannot create video file");
        pfdRef[0] = appCtx.getContentResolver().openFileDescriptor(uriRef[0], "w");
        if (pfdRef[0] == null) throw new IllegalStateException("Cannot open video descriptor");
        mr.setOutputFile(pfdRef[0].getFileDescriptor());
      } else {
        File dir = new File(appCtx.getExternalFilesDir(Environment.DIRECTORY_MOVIES), "CHAOS");
        if (!dir.exists()) dir.mkdirs();
        mr.setOutputFile(new File(dir, fname).getAbsolutePath());
      }
      mr.setVideoEncoder(MediaRecorder.VideoEncoder.H264);
      if (hasMic) { mr.setAudioEncoder(MediaRecorder.AudioEncoder.AAC); mr.setAudioEncodingBitRate(128000); mr.setAudioSamplingRate(44100); }
      mr.setVideoSize(pick.getWidth(), pick.getHeight());
      mr.setVideoFrameRate(30); mr.setVideoEncodingBitRate(2500000); mr.setOrientationHint(sensorOrient);
      mr.prepare();

      final Surface recSurface = mr.getSurface();
      final HandlerThread ht = new HandlerThread("ChaosVidUnlim"); ht.start();
      final Handler h = new Handler(ht.getLooper());
      final CameraDevice[] camRef = new CameraDevice[1];
      final CameraCaptureSession[] sessRef = new CameraCaptureSession[1];
      final AtomicBoolean closed = new AtomicBoolean(false);
      final AtomicBoolean started = new AtomicBoolean(false);

      final Runnable finish = () -> {
        if (!closed.compareAndSet(false, true)) return;
        activeCamH = null; activeFinishTask = null;
        boolean ok = false;
        try { if (sessRef[0] != null) { sessRef[0].stopRepeating(); sessRef[0].close(); } } catch (Exception ignored) {}
        try { if (camRef[0] != null) camRef[0].close(); } catch (Exception ignored) {}
        try { if (started.get()) { mr.stop(); ok = true; } } catch (Exception ignored) { ok = false; }
        try { mr.reset(); mr.release(); } catch (Exception ignored) {}
        try { if (pfdRef[0] != null) pfdRef[0].close(); } catch (Exception ignored) {}
        if (uriRef[0] != null && Build.VERSION.SDK_INT >= 29) {
          try {
            if (ok) { ContentValues cv = new ContentValues(); cv.put(MediaStore.Video.Media.IS_PENDING, 0); appCtx.getContentResolver().update(uriRef[0], cv, null, null); }
            else { appCtx.getContentResolver().delete(uriRef[0], null, null); }
          } catch (Exception ignored) {}
        }
        try { ht.quitSafely(); } catch (Exception ignored) {}
        recording.set(false);
        final boolean saved = ok;
        final String note = saved ? ("Saved " + lensTag + (hasMic ? " [Mic ON] " : " ") + "Movies/CHAOS/" + fname) : (lensTag + " video failed");
        if (cb != null) mainH.post(() -> cb.onDone(saved, fname, note));
      };

      activeCamH = h; activeFinishTask = finish;
      cm.openCamera(chosenId, new CameraDevice.StateCallback() {
        @Override public void onOpened(final CameraDevice dev) {
          camRef[0] = dev;
          try {
            dev.createCaptureSession(Collections.singletonList(recSurface), new CameraCaptureSession.StateCallback() {
              @Override public void onConfigured(final CameraCaptureSession session) {
                sessRef[0] = session;
                try {
                  CaptureRequest.Builder req = dev.createCaptureRequest(CameraDevice.TEMPLATE_RECORD);
                  req.addTarget(recSurface);
                  req.set(CaptureRequest.CONTROL_AE_MODE, CaptureRequest.CONTROL_AE_MODE_ON);
                  req.set(CaptureRequest.CONTROL_AF_MODE, CaptureRequest.CONTROL_AF_MODE_CONTINUOUS_VIDEO);
                  session.setRepeatingRequest(req.build(), null, h);
                  mr.start(); started.set(true);
                } catch (Exception e) { finish.run(); }
              }
              @Override public void onConfigureFailed(CameraCaptureSession s) { finish.run(); }
            }, h);
          } catch (Exception e) { finish.run(); }
        }
        @Override public void onDisconnected(CameraDevice dev) { camRef[0] = dev; finish.run(); }
        @Override public void onError(CameraDevice dev, int err) { camRef[0] = dev; finish.run(); }
      }, h);
      return true;
    } catch (Exception e) {
      recording.set(false); activeCamH = null; activeFinishTask = null;
      if (cb != null) mainH.post(() -> cb.onDone(false, "", e.getMessage() != null ? e.getMessage() : "Video error"));
      return false;
    }
  }
}
`);
// === PATCH-ANDROID PART 11/20 END ===
// === PATCH-ANDROID PART 12/20 START (V13.7 — ChaosNativeBle 1/5: FIELDS, BUTTON STUDIO & DEV CONFIG) ===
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
import android.bluetooth.le.BluetoothLeScanner;
import android.bluetooth.le.ScanCallback;
import android.bluetooth.le.ScanFilter;
import android.bluetooth.le.ScanResult;
import android.bluetooth.le.ScanSettings;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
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
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.json.JSONArray;
import org.json.JSONObject;

public class ChaosNativeBle {
  private static final UUID UART_SVC = UUID.fromString("6e400001-b5a3-f393-e0a9-e50e24dcca9e");
  private static final UUID UART_TX_NOTIFY = UUID.fromString("6e400002-b5a3-f393-e0a9-e50e24dcca9e");
  private static final UUID UART_RX_WRITE = UUID.fromString("6e400003-b5a3-f393-e0a9-e50e24dcca9e");
  private static final UUID CCCD_UUID = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
  private static final String PREFS_NAME = "chaos_v12_prefs";
  private static final String KEY_BTN_MAP = "btn_studio_json_v1";
  private static final long RECONN_CAP_MS = 180000L;

  public interface ConnectCallback { void onSuccess(); void onError(String msg); }
  public interface UiListener {
    void onRxLine(String line);
    void onState(Boolean connected, Boolean reconnecting, Boolean reconnected, Integer rssi, String zone, Boolean rec, String log, String phase);
  }
  private static class TxChunk {
    final byte[] data; final long delayAfter; int retries = 0;
    TxChunk(byte[] d, long ms) { data = d; delayAfter = ms; }
  }

  private static final Handler mainH = new Handler(Looper.getMainLooper());
  private static final ArrayDeque<TxChunk> txQueue = new ArrayDeque<>();
  private static volatile UiListener uiListener;
  private static Context appCtx;
  private static BluetoothGatt activeGatt;
  private static BluetoothGattCharacteristic txNotifyChar, rxWriteChar;
  private static BluetoothLeScanner activeScanner;
  private static ConnectCallback pendingConnCb;
  private static TxChunk currentChunk;
  private static String targetDevId = "", targetDevName = "BBC micro:bit";
  private static boolean connected = false, reconnecting = false, manualDisc = false, scanning = false;
  private static boolean txBusy = false, rssiBusy = false, useNoRespWrite = true, useCrLf = false, txProbeVerified = false, wasConnectedOnce = false;
  private static boolean dispOn = true, theftOn = false, recOn = false, callBuzzed = false, callActive = false;
  private static int lastRssi = 0, lastTemp = -999, lastSteps = 0, customMask = -1;
  private static int cccdRetries = 0, gatt133Retries = 0, txOkCount = 0, txProbeStep = 0;
  private static int lastWriteCode = 0, lastWriteStatus = 0, lastRxProps = 0;
  private static volatile int remoteMode = 0;
  private static int pendingVidBack = -1;
  private static String lastZone = "READY";
  private static long lastTxMs = 0L, lastRxMs = 0L, lastShadeMs = 0L, reconnStartMs = 0L, lastCloseMs = 0L, currentDelayAfter = 28L;
  private static final StringBuilder rxAccum = new StringBuilder();
  private static Runnable cccdRetryTask;

  private static volatile String devTxMode = "auto", devScrollPauseMode = "tap";
  private static volatile long devTxDelayMs = 28L, devHbMs = 9000L, devDeadMs = 32000L;
  private static volatile boolean devPreScan = true, devAutoReconn = true;
  private static volatile boolean devActLock = true, devActSilent = true, devActDnd = true;
  private static volatile boolean devCapScreen = true, devCapFront = true, devCapBack = true, devCapStamp = true;
  private static volatile int devMouseSpeed = 5, devMouseSmooth = 7, devRmLatMs = 160;
  private static volatile int devScrollDist = 540, devSaveX = 92, devSaveY = 78;
  private static volatile boolean devVidBack = false;

  private static boolean btnLoaded = false;
  private static volatile int btnTapGapMs = 440, btnHoldAMs = 6000, btnHoldBMs = 6000, btnHoldABMs = 5000, btnAbDblMs = 900;
  private static volatile int btnMaskA = 0, btnMaskB = 0, btnMaskH = 0;
  private static final String[] btnMapA = new String[]{"bit_next_anim","lock","silent","cap3","dnd","none","none","none","none","none"};
  private static final String[] btnMapB = new String[]{"bit_next_mode","bit_txt_dnt","bit_txt_name","rm_cycle","none","none","none","none","none","none"};
  private static volatile String btnHoldA = "rec", btnHoldB = "find", btnHoldAB = "vid";
  private static final String[] btnExtraCmds = new String[]{"G:EXTRA 1","G:EXTRA 2","G:EXTRA 3","G:EXTRA 4"};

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
  public static int getRemoteMode() { return remoteMode; }

  private static void applyBtnJson(String json) {
    if (json == null || json.trim().isEmpty()) return;
    try {
      JSONObject o = new JSONObject(json);
      btnTapGapMs = Math.max(220, Math.min(900, o.optInt("tapGapMs", btnTapGapMs)));
      btnHoldAMs = Math.max(1000, Math.min(10000, o.optInt("holdAMs", btnHoldAMs)));
      btnHoldBMs = Math.max(1000, Math.min(10000, o.optInt("holdBMs", btnHoldBMs)));
      btnHoldABMs = Math.max(1000, Math.min(10000, o.optInt("holdABMs", btnHoldABMs)));
      btnAbDblMs = Math.max(350, Math.min(1500, o.optInt("abDblMs", btnAbDblMs)));
      btnHoldA = o.optString("holdA", btnHoldA); btnHoldB = o.optString("holdB", btnHoldB); btnHoldAB = o.optString("holdAB", btnHoldAB);
      JSONArray aArr = o.optJSONArray("a");
      if (aArr != null) for (int i = 0; i < 10 && i < aArr.length(); i++) btnMapA[i] = aArr.optString(i, "none");
      JSONArray bArr = o.optJSONArray("b");
      if (bArr != null) for (int i = 0; i < 10 && i < bArr.length(); i++) btnMapB[i] = bArr.optString(i, "none");
      JSONArray exArr = o.optJSONArray("extraCmds");
      if (exArr != null) for (int i = 0; i < 4 && i < exArr.length(); i++) btnExtraCmds[i] = exArr.optString(i, "G:EXTRA " + (i + 1));
      int ma = 0, mb = 0, mh = 0;
      if (!"bit_next_anim".equals(btnMapA[0])) ma |= 1;
      if (!"bit_next_mode".equals(btnMapB[0])) mb |= 1;
      if (!"bit_txt_dnt".equals(btnMapB[1])) mb |= 2;
      if (!"bit_txt_name".equals(btnMapB[2])) mb |= 4;
      if (!"rm_cycle".equals(btnMapB[3])) mb |= 8;
      if (!"rec".equals(btnHoldA)) mh |= 1;
      if (!"find".equals(btnHoldB)) mh |= 2;
      if (!"vid".equals(btnHoldAB)) mh |= 4;
      btnMaskA = ma; btnMaskB = mb; btnMaskH = mh;
    } catch (Exception ignored) {}
  }

  private static void ensureBtnLoaded(Context ctx) {
    if (btnLoaded || ctx == null) return;
    btnLoaded = true;
    try {
      String saved = ctx.getApplicationContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).getString(KEY_BTN_MAP, "");
      if (saved != null && !saved.isEmpty()) applyBtnJson(saved);
    } catch (Exception ignored) {}
  }

  public static void syncButtonConfig(final Context ctx, final String mapJson, final int tapGap, final int hA, final int hB, final int hAB, final int abDbl, final int ma, final int mb, final int mh) {
    if (ctx != null) appCtx = ctx.getApplicationContext();
    mainH.post(() -> {
      btnLoaded = true;
      if (mapJson != null && !mapJson.isEmpty()) {
        applyBtnJson(mapJson);
        if (appCtx != null) try { appCtx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit().putString(KEY_BTN_MAP, mapJson).apply(); } catch (Exception ignored) {}
      }
      btnTapGapMs = Math.max(220, Math.min(900, tapGap));
      btnHoldAMs = Math.max(1000, Math.min(10000, hA));
      btnHoldBMs = Math.max(1000, Math.min(10000, hB));
      btnHoldABMs = Math.max(1000, Math.min(10000, hAB));
      btnAbDblMs = Math.max(350, Math.min(1500, abDbl));
      btnMaskA = ma; btnMaskB = mb; btnMaskH = mh;
    });
  }

  public static void syncDevConfig(String txMode, int txDelayMs, boolean preScan, boolean autoReconn,
                                   int hbSec, int deadSec, boolean actLock, boolean actSilent, boolean actDnd,
                                   boolean capScreen, boolean capFront, boolean capBack, boolean capStamp,
                                   int mouseSpeed, int mouseSmooth, int rmLatMs, String scrollPauseMode,
                                   int scrollDist, int saveX, int saveY,
                                   String cursorStyle, String cursorColor, boolean vidBack) {
    mainH.post(() -> {
      devTxMode = (txMode == null || txMode.isEmpty()) ? "auto" : txMode.toLowerCase(Locale.US);
      devTxDelayMs = Math.max(10L, Math.min(150L, txDelayMs));
      devPreScan = preScan; devAutoReconn = autoReconn;
      devHbMs = Math.max(5000L, Math.min(30000L, hbSec * 1000L));
      devDeadMs = Math.max(15000L, Math.min(90000L, deadSec * 1000L));
      devActLock = actLock; devActSilent = actSilent; devActDnd = actDnd;
      devCapScreen = capScreen; devCapFront = capFront; devCapBack = capBack; devCapStamp = capStamp;
      devMouseSpeed = Math.max(1, Math.min(10, mouseSpeed));
      devMouseSmooth = Math.max(1, Math.min(10, mouseSmooth));
      devRmLatMs = Math.max(0, Math.min(350, rmLatMs));
      devScrollPauseMode = "media".equals(scrollPauseMode) ? "media" : "tap";
      devScrollDist = Math.max(150, Math.min(1200, scrollDist));
      devSaveX = Math.max(5, Math.min(99, saveX)); devSaveY = Math.max(5, Math.min(99, saveY));
      devVidBack = vidBack;
      ChaosAccessService.setMouseTuning(devMouseSpeed, devMouseSmooth);
      ChaosAccessService.setCursorAppearance(cursorStyle, cursorColor);
      if ("rsp".equals(devTxMode)) useNoRespWrite = false;
      else if ("nr".equals(devTxMode)) useNoRespWrite = true;
    });
  }

  public static void syncPrefs(boolean en, boolean calls, boolean callBuzz, boolean wa, boolean sms, boolean other, boolean maps, boolean bat, boolean remote) {
    prefEnabled = en; prefCalls = calls; prefCallBuzz = callBuzz;
    prefWa = wa; prefSms = sms; prefOther = other; prefMaps = maps; prefBat = bat; prefRemote = remote;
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
`);
// === PATCH-ANDROID PART 12/20 END ===
// === PATCH-ANDROID PART 13/20 START (V13.7 — ChaosNativeBle 2/5: CAT EXIT TRIGGER, UNLIMITED VIDEO TOGGLE & WATCHDOGS) ===
fs.appendFileSync(nativeBlePath, `
  public static void setRemoteMode(final Context ctx, final int mode, final boolean notifyBit) {
    if (ctx != null) appCtx = ctx.getApplicationContext();
    mainH.post(() -> {
      int clamped = Math.max(0, Math.min(3, mode));
      boolean playCatExit = (remoteMode == 3 && clamped != 3);
      remoteMode = clamped;
      if (clamped == 3) ChaosAccessService.setMouseTuning(devMouseSpeed, devMouseSmooth);
      ChaosAccessService.setAirMouseVisible(clamped == 3, playCatExit);
      if (connected && activeGatt != null) {
        try { activeGatt.requestConnectionPriority(clamped > 0 ? BluetoothGatt.CONNECTION_PRIORITY_HIGH : BluetoothGatt.CONNECTION_PRIORITY_BALANCED); } catch (Exception ignored) {}
        if (notifyBit) enqueueLine("RM:" + clamped, 40L);
      }
      String lbl = clamped == 1 ? "MEDIA" : (clamped == 2 ? "SCROLL" : (clamped == 3 ? "AIR MOUSE" : "OFF"));
      updateShadeNow(clamped > 0 ? ("REMOTE MODE · " + lbl) : null, true);
      emitState(connected, reconnecting, false, null, null, recOn, "MODE: " + lbl, null);
    });
  }

  private static void toggleVideoNow(final Context ctx, final boolean useBack) {
    if (ctx != null) appCtx = ctx.getApplicationContext();
    if (appCtx == null) return;
    if (ChaosFrontVideo.isRecording()) {
      pulseWake(5000L);
      ChaosFrontVideo.stop();
      if (connected) enqueueLine("5:0", 60L);
      updateShadeNow("STOPPING VIDEO & SAVING...", true);
      emitState(connected, reconnecting, false, null, null, recOn, "VIDEO: Stopping & saving...", null);
      return;
    }
    String lens = useBack ? "BACK [B]" : "FRONT [F]";
    pulseWake(6000L);
    boolean started = ChaosFrontVideo.start(appCtx, useBack, (ok, fname, msg) -> {
      if (connected) {
        enqueueLine("5:0", 80L);
        if (!recOn) enqueueLine("G:" + (ok ? "VID SAVED" : "VID ERR"), 120L);
      }
      updateShadeNow(ok ? ("VIDEO SAVED (" + lens + "): " + fname) : msg, true);
      emitState(connected, reconnecting, false, null, null, recOn, "VIDEO: " + msg, null);
    });
    if (started) {
      if (connected) enqueueLine("5:1", 60L);
      updateShadeNow("RECORDING UNLIMITED " + lens + " VIDEO (MIC ON) ●", true);
      emitState(connected, reconnecting, false, null, null, recOn, "VIDEO: Recording UNLIMITED " + lens + " (Mic ON) · Hold A+B 5s to stop", null);
    } else if (connected) {
      enqueueLine("5:0", 60L);
    }
  }

  public static void triggerFrontVideo(final Context ctx, final boolean useBack, final boolean fromUi) {
    if (ctx != null) appCtx = ctx.getApplicationContext();
    mainH.post(() -> {
      if (appCtx == null) return;
      if (ChaosFrontVideo.isRecording()) {
        toggleVideoNow(appCtx, useBack);
        return;
      }
      if (fromUi && connected && !recOn) {
        pendingVidBack = useBack ? 1 : 0;
        pulseWake(8000L);
        enqueueLine("5:2", 60L);
        updateShadeNow("VIDEO 5->1 COUNTDOWN ON MICRO:BIT...", true);
        emitState(connected, reconnecting, false, null, null, recOn, "VIDEO: 5→1 countdown (" + (useBack ? "BACK" : "FRONT") + " · Mic ON)...", null);
        return;
      }
      toggleVideoNow(appCtx, useBack);
    });
  }

  private static void pulseWake(long ms) {
    try {
      if (appCtx == null) return;
      PowerManager pm = (PowerManager) appCtx.getSystemService(Context.POWER_SERVICE);
      if (pm != null) {
        PowerManager.WakeLock wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "CHAOSv12::BleRx");
        wl.setReferenceCounted(false); wl.acquire(ms);
      }
    } catch (Exception ignored) {}
  }

  private static void emitState(Boolean conn, Boolean reconning, Boolean reconned, Integer rssi, String zone, Boolean rec, String log, String phase) {
    UiListener l = uiListener;
    if (l != null) { try { l.onState(conn, reconning, reconned, rssi, zone, rec, log, phase); } catch (Exception ignored) {} }
  }

  private static final Runnable txWatchdog = () -> { txBusy = false; currentChunk = null; drainTx(); };
  private static final Runnable rssiWatchdog = () -> { rssiBusy = false; if (!txBusy && !txQueue.isEmpty()) drainTx(); };

  private static final Runnable keepAliveTask = new Runnable() {
    @Override public void run() {
      if (!connected) return;
      long nw = System.currentTimeMillis();
      if ((nw - lastRxMs) > devDeadMs) { triggerLinkLost("micro:bit stopped responding · Reconnecting..."); return; }
      if ((nw - lastRxMs) > devHbMs && txQueue.size() < 4) enqueueLine("K", 40L);
      mainH.postDelayed(this, Math.max(4500L, devHbMs - 500L));
    }
  };

  @SuppressWarnings("MissingPermission")
  private static final Runnable rssiTask = new Runnable() {
    @Override public void run() {
      if (!connected || activeGatt == null) return;
      if (remoteMode == 0 && txProbeVerified && !txBusy && txQueue.isEmpty() && !rssiBusy && (System.currentTimeMillis() - lastTxMs) > 550L) {
        try {
          rssiBusy = true; mainH.removeCallbacks(rssiWatchdog); mainH.postDelayed(rssiWatchdog, 1400L);
          if (!activeGatt.readRemoteRssi()) { rssiBusy = false; mainH.removeCallbacks(rssiWatchdog); }
        } catch (Exception ignored) { rssiBusy = false; mainH.removeCallbacks(rssiWatchdog); }
      }
      mainH.postDelayed(this, 1800L);
    }
  };

  private static final Runnable connTimeoutTask = () -> {
    if (pendingConnCb != null) { ConnectCallback cb = pendingConnCb; pendingConnCb = null; closeGatt(false); cb.onError("BLE connection timeout"); }
  };

  private static final Runnable reconnTask = () -> {
    if (manualDisc || connected || targetDevId.isEmpty() || appCtx == null) return;
    if (!devAutoReconn) { stopEverythingClean("Link lost (Auto-Reconnect OFF)", false); return; }
    if (reconnStartMs > 0L && (System.currentTimeMillis() - reconnStartMs) > RECONN_CAP_MS) { stopEverythingClean("Reconnect timed out · Service stopped", false); return; }
    startGattAttempt(false);
  };

  private static final Runnable mapClearTask = () -> { customMask = -1; if (connected) { enqueueLine("E:0", 60L); updateShadeNow(null, true); } };

  private static void triggerLinkLost(String reason) {
    if (!connected && pendingConnCb == null) return;
    connected = false; callBuzzed = false; callActive = false; lastRssi = 0;
    ChaosAccessService.setAirMouseVisible(false, false); closeGatt(false);
    if (manualDisc) return;
    if (!devAutoReconn) { stopEverythingClean("Link lost (Auto-Reconnect OFF)", false); return; }
    reconnecting = true;
    if (reconnStartMs == 0L) reconnStartMs = System.currentTimeMillis();
    updateShadeNow("LINK LOST · RECONNECTING...", true);
    emitState(false, true, false, 0, "RECONNECT", recOn, reason, null);
    mainH.removeCallbacks(reconnTask); mainH.postDelayed(reconnTask, 3500L);
  }

  private static void stopEverythingClean(String logMsg, boolean graceful) {
    connected = false; reconnecting = false; wasConnectedOnce = false; reconnStartMs = 0L;
    callBuzzed = false; callActive = false; lastRssi = 0; remoteMode = 0; pendingVidBack = -1;
    ChaosAccessService.setAirMouseVisible(false, false);
    mainH.removeCallbacks(reconnTask); mainH.removeCallbacks(connTimeoutTask); mainH.removeCallbacks(mapClearTask);
    closeGatt(graceful);
    if (appCtx != null) try { ChaosKeepAliveService.stopClean(appCtx); } catch (Exception ignored) {}
    emitState(false, false, false, 0, "OFFLINE", recOn, logMsg, null);
  }

  public static void onBluetoothOff() { mainH.post(() -> { manualDisc = true; stopEverythingClean("Bluetooth turned OFF · Cleared notification", false); }); }

  @SuppressWarnings("MissingPermission")
  private static void refreshGattCache(BluetoothGatt gatt) { try { Method m = gatt.getClass().getMethod("refresh"); m.invoke(gatt); } catch (Exception ignored) {} }

  @SuppressWarnings("MissingPermission")
  private static void stopLeScanQuiet() {
    mainH.removeCallbacks(scanTimeoutTask);
    if (scanning && activeScanner != null) try { activeScanner.stopScan(preScanCb); } catch (Exception ignored) {}
    scanning = false; activeScanner = null;
  }

  @SuppressWarnings("MissingPermission")
  private static void closeGatt(boolean graceful) {
    stopLeScanQuiet(); mainH.removeCallbacks(txProbeTask);
    if (cccdRetryTask != null) { mainH.removeCallbacks(cccdRetryTask); cccdRetryTask = null; }
    cccdRetries = 0;
    final BluetoothGatt g = activeGatt;
    activeGatt = null; txNotifyChar = null; rxWriteChar = null; currentChunk = null;
    txQueue.clear(); txBusy = false; rssiBusy = false; txProbeVerified = false; txProbeStep = 0;
    mainH.removeCallbacks(txWatchdog); mainH.removeCallbacks(rssiWatchdog); mainH.removeCallbacks(keepAliveTask); mainH.removeCallbacks(rssiTask);
    if (g != null) {
      lastCloseMs = System.currentTimeMillis() + (graceful ? 220L : 0L);
      try { g.disconnect(); } catch (Exception ignored) {}
      if (graceful) {
        mainH.postDelayed(() -> { try { refreshGattCache(g); } catch (Exception ignored) {} try { g.close(); } catch (Exception ignored) {} }, 180L);
      } else {
        try { refreshGattCache(g); } catch (Exception ignored) {} try { g.close(); } catch (Exception ignored) {}
      }
    }
  }

  private static final Runnable scanTimeoutTask = () -> {
    if (!scanning) return;
    stopLeScanQuiet();
    if (!manualDisc && (pendingConnCb != null || reconnecting)) openDirectGatt(null);
  };

  private static final ScanCallback preScanCb = new ScanCallback() {
    @Override public void onScanResult(int callbackType, final ScanResult result) {
      mainH.post(() -> {
        if (!scanning) return;
        BluetoothDevice dev = result != null ? result.getDevice() : null;
        if (dev == null || dev.getAddress() == null || !dev.getAddress().equalsIgnoreCase(targetDevId)) return;
        stopLeScanQuiet();
        if (!manualDisc && (pendingConnCb != null || reconnecting)) openDirectGatt(dev);
      });
    }
    @Override public void onScanFailed(int errorCode) {
      mainH.post(() -> { if (!scanning) return; stopLeScanQuiet(); if (!manualDisc && (pendingConnCb != null || reconnecting)) openDirectGatt(null); });
    }
  };

  @SuppressWarnings("MissingPermission")
  private static final Runnable txProbeTask = new Runnable() {
    @Override public void run() {
      if (!connected || txProbeVerified || activeGatt == null) return;
      if (txProbeStep == 0) { txProbeStep = 1; enqueueLine("K", 40L); mainH.postDelayed(this, 1250L); }
      else if (txProbeStep == 1) { txProbeStep = 2; if ("auto".equals(devTxMode)) useNoRespWrite = !useNoRespWrite; enqueueLine("K", 40L); mainH.postDelayed(this, 1250L); }
      else if (txProbeStep == 2) { txProbeStep = 3; useCrLf = true; if ("auto".equals(devTxMode)) useNoRespWrite = !useNoRespWrite; enqueueLine("K", 40L); mainH.postDelayed(this, 1250L); }
      else if (txProbeStep == 3) { txProbeStep = 4; if ("auto".equals(devTxMode)) useNoRespWrite = !useNoRespWrite; enqueueLine("K", 40L); mainH.postDelayed(this, 1250L); }
      else {
        useCrLf = false; boolean bonded = false;
        try { BluetoothDevice d = activeGatt.getDevice(); bonded = (d != null && d.getBondState() == BluetoothDevice.BOND_BONDED); } catch (Exception ignored) {}
        String msg = bonded ? "TX BLOCKED (Bonded! Unpair BBC micro:bit in Phone Bluetooth Settings)" : ("TX ERR (c=" + lastWriteCode + " st=" + lastWriteStatus + " p=" + lastRxProps + ") · Unpair BT & Reset micro:bit");
        emitState(true, false, false, null, null, recOn, msg, null);
      }
    }
  };
`);
// === PATCH-ANDROID PART 13/20 END ===
// === PATCH-ANDROID PART 14/20 START (V13.7 — ChaosNativeBle 3/5: CONNECT, TX QUEUE, RL REPLAY & CCCD) ===
fs.appendFileSync(nativeBlePath, `
  public static void connect(final Context ctx, final String deviceId, final String name, final ConnectCallback cb) {
    appCtx = ctx.getApplicationContext();
    ensureBtnLoaded(appCtx);
    mainH.post(() -> {
      if (pendingConnCb != null) { ConnectCallback oldCb = pendingConnCb; pendingConnCb = null; try { oldCb.onError("Replaced by new connect request"); } catch (Exception ignored) {} }
      String newId = deviceId == null ? "" : deviceId.trim().toUpperCase(Locale.US);
      String newName = (name == null || name.isEmpty()) ? "BBC micro:bit" : name;
      if (newId.isEmpty()) { cb.onError("Invalid BLE device ID"); return; }
      if (connected && activeGatt != null && rxWriteChar != null && txNotifyChar != null && newId.equalsIgnoreCase(targetDevId)) {
        manualDisc = false; reconnecting = false; lastRxMs = System.currentTimeMillis();
        cb.onSuccess(); emitState(true, false, false, lastRssi, lastZone, recOn, "Re-attached to active Native BLE", null); return;
      }
      targetDevId = newId; targetDevName = newName;
      manualDisc = false; reconnecting = false; reconnStartMs = 0L; gatt133Retries = 0; txOkCount = 0;
      txProbeVerified = false; txProbeStep = 0; useCrLf = false; lastWriteCode = 0; lastWriteStatus = 0;
      mainH.removeCallbacks(reconnTask); mainH.removeCallbacks(connTimeoutTask);
      if (Build.VERSION.SDK_INT >= 31 && ContextCompat.checkSelfPermission(appCtx, Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED) {
        cb.onError("Grant Nearby Devices (Bluetooth) permission"); return;
      }
      try { ContextCompat.startForegroundService(appCtx, new Intent(appCtx, ChaosKeepAliveService.class)); } catch (Exception ignored) {}
      long sinceClose = System.currentTimeMillis() - lastCloseMs;
      long waitMs = sinceClose < 450L ? (450L - sinceClose) : 0L;
      pendingConnCb = cb;
      mainH.postDelayed(connTimeoutTask, 12000L + waitMs);
      if (waitMs > 0L) mainH.postDelayed(() -> { if (!manualDisc && pendingConnCb == cb) startGattAttempt(true); }, waitMs);
      else startGattAttempt(true);
    });
  }

  public static void disconnect(final Context ctx) {
    if (ctx != null) appCtx = ctx.getApplicationContext();
    mainH.post(() -> {
      manualDisc = true; mainH.removeCallbacks(connTimeoutTask); mainH.removeCallbacks(txProbeTask);
      if (pendingConnCb != null) { ConnectCallback cb = pendingConnCb; pendingConnCb = null; try { cb.onError("Disconnected"); } catch (Exception ignored) {} }
      stopEverythingClean("Disconnected", true);
    });
  }

  @SuppressWarnings("MissingPermission")
  public static void setPriority(final boolean high) {
    mainH.post(() -> {
      try { if (connected && activeGatt != null) activeGatt.requestConnectionPriority(high ? BluetoothGatt.CONNECTION_PRIORITY_HIGH : BluetoothGatt.CONNECTION_PRIORITY_BALANCED); } catch (Exception ignored) {}
    });
  }

  public static void writeFromUi(final String line) {
    if (line == null || line.trim().isEmpty()) return;
    mainH.post(() -> {
      String up = line.trim().toUpperCase(Locale.US);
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
      enqueueLine(line.trim(), devTxDelayMs);
    });
  }

  private static void replayModesAfterReconnect() {
    List<String> cmds = new ArrayList<>();
    cmds.add("TM:" + btnTapGapMs + "," + btnHoldAMs + "," + btnHoldBMs + "," + btnHoldABMs + "," + btnAbDblMs);
    cmds.add("BO:" + btnMaskA + "," + btnMaskB + "," + btnMaskH);
    cmds.add("RL:" + devRmLatMs);
    if (mLight) cmds.add("Y:1"); if (mMic) cmds.add("1:1"); if (mCompass) cmds.add("I:1");
    if (mLive > 0) cmds.add("L:" + mLive); if (m3d) cmds.add("3:1");
    if (mTheft) cmds.add("G:1"); if (mClap) cmds.add("N:1"); if (mEco) cmds.add("J:1"); if (mSnd) cmds.add("C:1");
    if (!mFlip) cmds.add("O:0"); if (!mDisp) cmds.add("D:0"); if (mShut) cmds.add("H:1");
    if (recOn) cmds.add("4:1"); if (ChaosFrontVideo.isRecording()) cmds.add("5:1");
    if (remoteMode > 0) cmds.add("RM:" + remoteMode);
    if (!mThresh.isEmpty()) cmds.add("U:" + mThresh);
    if (mMode > 0 && !mTheft && !mClap) cmds.add("M:" + mMode);
    cmds.add("S");
    for (String c : cmds) enqueueLine(c, 85L);
  }

  private static void enqueueLine(String line, long delayAfterMs) {
    if (!connected || rxWriteChar == null || activeGatt == null) return;
    String clean = line.replace("\\r", "").replace("\\n", "");
    if (clean.isEmpty()) return;
    byte[] raw = (clean + (useCrLf ? "\\r\\n" : "\\n")).getBytes(StandardCharsets.UTF_8);
    for (int i = 0; i < raw.length; i += 20) {
      int len = Math.min(20, raw.length - i);
      byte[] part = new byte[len];
      System.arraycopy(raw, i, part, 0, len);
      txQueue.add(new TxChunk(part, (i + 20 >= raw.length) ? delayAfterMs : Math.max(20L, devTxDelayMs)));
    }
    if (!txBusy) drainTx();
  }

  @SuppressWarnings({"MissingPermission", "deprecation"})
  private static void drainTx() {
    if (!connected || activeGatt == null || rxWriteChar == null) { txBusy = false; currentChunk = null; txQueue.clear(); return; }
    if (rssiBusy) { mainH.postDelayed(ChaosNativeBle::drainTx, 70L); return; }
    TxChunk next = txQueue.poll();
    if (next == null) { txBusy = false; currentChunk = null; return; }
    txBusy = true; currentChunk = next; lastTxMs = System.currentTimeMillis(); currentDelayAfter = next.delayAfter;
    int wType = useNoRespWrite ? BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE : BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT;
    int code = 0; boolean ok = false;
    try {
      rxWriteChar.setWriteType(wType);
      if (Build.VERSION.SDK_INT >= 33) { code = activeGatt.writeCharacteristic(rxWriteChar, next.data, wType); ok = (code == 0); }
      else { rxWriteChar.setValue(next.data); ok = activeGatt.writeCharacteristic(rxWriteChar); code = ok ? 0 : -1; }
    } catch (Exception ignored) { ok = false; code = -2; }
    lastWriteCode = code;
    if (!ok) {
      txBusy = false; currentChunk = null;
      if (next.retries < 3) {
        next.retries++;
        if (code != 201 && "auto".equals(devTxMode)) useNoRespWrite = !useNoRespWrite;
        txQueue.addFirst(next);
        mainH.postDelayed(ChaosNativeBle::drainTx, code == 201 ? 110L : 70L);
      } else {
        emitState(true, false, false, null, null, recOn, "TX ERR write code=" + code + " (" + (useNoRespWrite ? "NR" : "RSP") + ")", null);
        mainH.postDelayed(ChaosNativeBle::drainTx, 45L);
      }
      return;
    }
    mainH.removeCallbacks(txWatchdog);
    mainH.postDelayed(txWatchdog, Math.max(300L, next.delayAfter + 220L));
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
      String mac = targetDevId.toUpperCase(Locale.US);
      boolean canScan = devPreScan && (Build.VERSION.SDK_INT >= 31
        ? ContextCompat.checkSelfPermission(appCtx, Manifest.permission.BLUETOOTH_SCAN) == PackageManager.PERMISSION_GRANTED
        : ContextCompat.checkSelfPermission(appCtx, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED);
      BluetoothLeScanner scanner = canScan ? ba.getBluetoothLeScanner() : null;
      if (scanner != null && BluetoothAdapter.checkBluetoothAddress(mac)) {
        try {
          PowerManager pm = (PowerManager) appCtx.getSystemService(Context.POWER_SERVICE);
          boolean screenOn = pm == null || pm.isInteractive();
          List<ScanFilter> filters = screenOn ? Collections.<ScanFilter>emptyList()
            : Collections.singletonList(new ScanFilter.Builder().setServiceUuid(new android.os.ParcelUuid(UART_SVC)).build());
          activeScanner = scanner; scanning = true;
          scanner.startScan(filters, new ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build(), preScanCb);
          mainH.postDelayed(scanTimeoutTask, 3200L);
          return;
        } catch (Exception ignored) { stopLeScanQuiet(); }
      }
      openDirectGatt(null);
    } catch (Exception e) {
      if (pendingConnCb != null) { ConnectCallback cb = pendingConnCb; pendingConnCb = null; cb.onError("BLE open err: " + e.getMessage()); }
      else if (!manualDisc && devAutoReconn) mainH.postDelayed(reconnTask, 4500L);
    }
  }

  @SuppressWarnings("MissingPermission")
  private static void openDirectGatt(BluetoothDevice foundDev) {
    if (manualDisc || appCtx == null) return;
    try {
      BluetoothManager bm = (BluetoothManager) appCtx.getSystemService(Context.BLUETOOTH_SERVICE);
      BluetoothAdapter ba = bm != null ? bm.getAdapter() : null;
      if (ba == null || !ba.isEnabled()) {
        if (pendingConnCb != null) { ConnectCallback cb = pendingConnCb; pendingConnCb = null; cb.onError("Bluetooth is OFF"); }
        else stopEverythingClean("Bluetooth is OFF", false);
        return;
      }
      BluetoothDevice dev = foundDev != null ? foundDev : ba.getRemoteDevice(targetDevId.toUpperCase(Locale.US));
      activeGatt = Build.VERSION.SDK_INT >= 23 ? dev.connectGatt(appCtx, false, gattCb, BluetoothDevice.TRANSPORT_LE) : dev.connectGatt(appCtx, false, gattCb);
    } catch (Exception e) {
      if (pendingConnCb != null) { ConnectCallback cb = pendingConnCb; pendingConnCb = null; cb.onError("BLE connect err: " + e.getMessage()); }
      else if (!manualDisc && devAutoReconn) mainH.postDelayed(reconnTask, 4500L);
    }
  }

  @SuppressWarnings({"MissingPermission", "deprecation"})
  private static void enableCccd(final BluetoothGatt gatt) {
    if (gatt != activeGatt || txNotifyChar == null) return;
    gatt.setCharacteristicNotification(txNotifyChar, true);
    BluetoothGattDescriptor cccd = txNotifyChar.getDescriptor(CCCD_UUID);
    if (cccd == null) { onLinkReady(); return; }
    byte[] val = (txNotifyChar.getProperties() & BluetoothGattCharacteristic.PROPERTY_INDICATE) != 0
      ? BluetoothGattDescriptor.ENABLE_INDICATION_VALUE : BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE;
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
    connected = true; reconnecting = false; cccdRetries = 0; gatt133Retries = 0; reconnStartMs = 0L; txOkCount = 0; rssiBusy = false;
    txProbeVerified = false; txProbeStep = 0; useCrLf = false;
    lastRxMs = System.currentTimeMillis(); lastTxMs = lastRxMs;
    mainH.removeCallbacks(connTimeoutTask); mainH.removeCallbacks(reconnTask);
    boolean isReconn = wasConnectedOnce && (pendingConnCb == null);
    wasConnectedOnce = true;
    if (pendingConnCb != null) { ConnectCallback cb = pendingConnCb; pendingConnCb = null; cb.onSuccess(); }
    mainH.removeCallbacks(keepAliveTask); mainH.postDelayed(keepAliveTask, Math.max(4500L, devHbMs));
    mainH.removeCallbacks(rssiTask); mainH.postDelayed(rssiTask, 2200L);
    mainH.removeCallbacks(txProbeTask); mainH.postDelayed(txProbeTask, 550L);
    if (isReconn) mainH.postDelayed(ChaosNativeBle::replayModesAfterReconnect, 1500L);
    updateShadeNow("NATIVE BLE ACTIVE · 24/7 ENGINE", true);
    emitState(true, false, isReconn, lastRssi, lastZone, recOn, isReconn ? "Native BLE reconnected · verifying TX..." : ("Connected · Probing TX (" + (useNoRespWrite ? "NR" : "RSP") + ")..."), null);
  }
`);
// === PATCH-ANDROID PART 14/20 END ===
// === PATCH-ANDROID PART 15/20 START (V13.7 — ChaosNativeBle 4/5: GATT CALLBACK, RX STREAM & SHADE HELPERS) ===
fs.appendFileSync(nativeBlePath, `
  private static final BluetoothGattCallback gattCb = new BluetoothGattCallback() {
    @SuppressWarnings("MissingPermission")
    @Override public void onConnectionStateChange(BluetoothGatt gatt, int status, int newState) {
      mainH.post(() -> {
        if (gatt != activeGatt) return;
        if (newState == BluetoothProfile.STATE_CONNECTED && status == BluetoothGatt.GATT_SUCCESS) {
          cccdRetries = 0;
          mainH.postDelayed(() -> {
            if (gatt == activeGatt) { try { gatt.discoverServices(); } catch (Exception e) { closeGatt(false); } }
          }, 220L);
        } else if (newState == BluetoothProfile.STATE_DISCONNECTED || status != BluetoothGatt.GATT_SUCCESS) {
          connected = false; callBuzzed = false; callActive = false; lastRssi = 0; rssiBusy = false;
          ChaosAccessService.setAirMouseVisible(false, false);
          closeGatt(false);
          if (pendingConnCb != null) {
            if (!manualDisc && gatt133Retries < 2) {
              gatt133Retries++;
              mainH.postDelayed(() -> { if (!manualDisc && pendingConnCb != null) startGattAttempt(true); }, 650L);
              return;
            }
            mainH.removeCallbacks(connTimeoutTask);
            ConnectCallback cb = pendingConnCb; pendingConnCb = null;
            cb.onError("BLE connect failed (status " + status + ")");
            return;
          }
          if (!manualDisc) {
            if (!devAutoReconn) { stopEverythingClean("Disconnected (Auto-Reconnect OFF)", false); return; }
            reconnecting = true;
            if (reconnStartMs == 0L) reconnStartMs = System.currentTimeMillis();
            updateShadeNow("LINK DROPPED · RECONNECTING...", true);
            emitState(false, true, false, 0, "RECONNECT", recOn, "Native BLE dropped · retrying in background...", null);
            mainH.removeCallbacks(reconnTask); mainH.postDelayed(reconnTask, 3500L);
          }
        }
      });
    }

    @SuppressWarnings("MissingPermission")
    @Override public void onServicesDiscovered(BluetoothGatt gatt, int status) {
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
        txNotifyChar = foundNotify; rxWriteChar = foundWrite;
        if (txNotifyChar == null || rxWriteChar == null) {
          if (pendingConnCb != null) { ConnectCallback cb = pendingConnCb; pendingConnCb = null; cb.onError("UART characteristics missing"); closeGatt(false); }
          else triggerLinkLost("UART chars missing · Reconnecting...");
          return;
        }
        lastRxProps = rxWriteChar.getProperties();
        if ("rsp".equals(devTxMode)) useNoRespWrite = false;
        else if ("nr".equals(devTxMode)) useNoRespWrite = true;
        else useNoRespWrite = (lastRxProps & BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE) != 0;
        cccdRetries = 0; enableCccd(gatt);
      });
    }

    @Override public void onDescriptorWrite(BluetoothGatt gatt, BluetoothGattDescriptor descriptor, int status) {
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

    @Override public void onCharacteristicWrite(BluetoothGatt gatt, BluetoothGattCharacteristic c, int status) {
      mainH.post(() -> {
        if (gatt != activeGatt) return;
        lastWriteStatus = status; mainH.removeCallbacks(txWatchdog);
        TxChunk done = currentChunk; currentChunk = null;
        if (status != BluetoothGatt.GATT_SUCCESS && done != null && done.retries < 2) {
          done.retries++;
          if ("auto".equals(devTxMode)) useNoRespWrite = !useNoRespWrite;
          txQueue.addFirst(done); txBusy = false;
          emitState(true, false, false, null, null, recOn, "TX retry (st=" + status + " -> " + (useNoRespWrite ? "NR" : "RSP") + ")", null);
          mainH.postDelayed(ChaosNativeBle::drainTx, 70L);
          return;
        }
        if (status == BluetoothGatt.GATT_SUCCESS) txOkCount++;
        else emitState(true, false, false, null, null, recOn, "TX ERR GATT status=" + status, null);
        long wait = Math.max(devTxDelayMs, currentDelayAfter);
        currentDelayAfter = devTxDelayMs;
        mainH.postDelayed(txWatchdog, wait);
      });
    }

    @Override public void onReadRemoteRssi(BluetoothGatt gatt, int rssi, int status) {
      mainH.post(() -> {
        rssiBusy = false; mainH.removeCallbacks(rssiWatchdog);
        if (gatt != activeGatt) return;
        if (status == BluetoothGatt.GATT_SUCCESS) {
          lastRssi = rssi;
          lastZone = rssi > -62 ? "CLOSE" : (rssi > -78 ? "NEAR" : "FAR");
          updateShadeNow(null, false);
          emitState(true, false, false, rssi, lastZone, recOn, null, null);
        }
        if (!txBusy && !txQueue.isEmpty()) drainTx();
      });
    }

    @Override public void onCharacteristicChanged(BluetoothGatt gatt, BluetoothGattCharacteristic c, byte[] value) { onIncomingBytes(value); }

    @SuppressWarnings("deprecation")
    @Override public void onCharacteristicChanged(BluetoothGatt gatt, BluetoothGattCharacteristic c) {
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
    String cleaned = s.toUpperCase(Locale.US).replaceAll("[^A-Z0-9 :+/'!.?-]", " ").replaceAll("\\\\s+", " ").trim();
    return cleaned.length() > maxLen ? cleaned.substring(0, maxLen) : cleaned;
  }

  private static int hex25ToMask(String h) {
    int m = 0;
    for (int i = 0; i < 25 && i < h.length(); i++) { char c = h.charAt(i); if (c != '0' && c > 32) m |= (1 << (24 - i)); }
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
    if (!ic.isEmpty()) { customMask = hex25ToMask(ic); enqueueLine("E:" + ic, 850L); updateShadeNow(null, true); }
    enqueueLine("G:" + textLine, 150L);
    mainH.postDelayed(() -> { customMask = -1; }, 4500L);
  }

  private static void updateShadeNow(String customLine, boolean force) {
    long nw = System.currentTimeMillis();
    if (!force && customLine == null && (nw - lastShadeMs) < 3500L) return;
    lastShadeMs = nw;
    String owner = ChaosAlertHub.getUserName(appCtx).toUpperCase(Locale.US);
    String sig = lastRssi != 0 ? (lastRssi + " dBm (" + lastZone + ")") : (connected ? "LINK ACTIVE" : "RECONNECTING");
    String sens = lastTemp > -900 ? (" · " + lastTemp + "°C · " + lastSteps + " ST") : (" · " + owner);
    String rmTag = remoteMode == 1 ? " · MEDIA" : (remoteMode == 2 ? " · SCROLL" : (remoteMode == 3 ? " · MOUSE" : ""));
    String recTag = recOn ? " · REC ●" : (ChaosFrontVideo.isRecording() ? " · VID ●" : "");
    String line1 = customLine != null ? customLine : (sig + sens + rmTag + recTag);
    String recRow = recOn ? "\\nAUDIO  ▸ RECORDING ACTIVE (HOLD A TO STOP)" : (ChaosFrontVideo.isRecording() ? "\\nVIDEO  ▸ UNLIMITED RECORDING (HOLD A+B 5S TO STOP)" : "");
    String big = "OWNER  ▸ " + owner + "   |   SIGNAL ▸ " + sig + recRow
      + "\\nGUARD  ▸ " + (theftOn ? "ARMED" : "DISARMED") + "   |   LED ▸ " + (dispOn ? "ON" : "OFF")
      + "\\nREMOTE ▸ " + (remoteMode == 1 ? "MEDIA" : (remoteMode == 2 ? "SCROLL" : (remoteMode == 3 ? "AIR MOUSE" : "NORMAL")))
      + "   |   ALERTS ▸ " + (prefEnabled ? "READY" : "PAUSED");
    int mask = !dispOn ? 0 : (recOn ? 17056260 : customMask);
    ChaosKeepAliveService.updateLive(line1, big, theftOn || recOn || ChaosFrontVideo.isRecording(), dispOn, mask);
  }
`);
// === PATCH-ANDROID PART 15/20 END ===
// === PATCH-ANDROID PART 16/20 START (V13.7 — ChaosNativeBle 5/5: RX ENGINE, SCROLL 4xB PAUSE, MEDIA +/-10S & ALERTS) ===
fs.appendFileSync(nativeBlePath, `
  private static void runMappedAction(String act) {
    if (act == null || act.isEmpty() || "none".equals(act)) return;
    if (appCtx == null) return;
    pulseWake(6000L);
    if ("bit_next_anim".equals(act)) { enqueueLine("NX", 40L); }
    else if ("bit_next_mode".equals(act)) { enqueueLine("NM", 40L); }
    else if ("bit_txt_dnt".equals(act)) { enqueueLine("T:DO NOT TOUCH", 60L); }
    else if ("bit_txt_name".equals(act)) { enqueueLine("T:" + cleanBit(ChaosAlertHub.getUserName(appCtx), 20), 60L); }
    else if ("bit_bt_badge".equals(act)) { enqueueLine("M:10", 40L); }
    else if ("bit_temp".equals(act)) { enqueueLine("T:1", 60L); }
    else if ("lock".equals(act)) {
      if (!devActLock) return;
      boolean ok = ChaosAccessService.lockPhoneScreen(appCtx);
      enqueueLine("G:" + (ok ? "LOCKED" : "ALLOW ACC"), 90L);
      emitState(connected, reconnecting, false, null, null, recOn, ok ? "Phone locked" : "Enable Accessibility in HUB", null);
    } else if ("silent".equals(act)) {
      if (!devActSilent) return;
      String res = ChaosBgPlugin.toggleSilentInternal(appCtx);
      enqueueLine("G:" + res, 90L);
      emitState(connected, reconnecting, false, null, null, recOn, res, null);
    } else if ("dnd".equals(act)) {
      if (!devActDnd) return;
      String res = ChaosBgPlugin.toggleDndInternal(appCtx);
      enqueueLine("G:" + res, 90L);
      emitState(connected, reconnecting, false, null, null, recOn, res, null);
    } else if ("cap3".equals(act)) {
      boolean scrOk = devCapScreen && ChaosAccessService.captureScreen(appCtx);
      if (devCapFront || devCapBack) {
        ChaosSelfieCapture.captureRequested(appCtx, devCapFront, devCapBack, devCapStamp, (fOk, bOk) -> {
          int cnt = (scrOk ? 1 : 0) + (fOk ? 1 : 0) + (bOk ? 1 : 0);
          if (connected) enqueueLine("G:CAP " + cnt + " OK", 110L);
          emitState(connected, reconnecting, false, null, null, recOn, "Captured " + cnt + " pic(s) to Pictures/CHAOS", null);
        });
      } else {
        enqueueLine("G:" + (scrOk ? "SCR OK" : "CAP OFF"), 110L);
      }
    } else if ("rec".equals(act)) {
      if (!recOn) {
        String err = ChaosRecorder.start(appCtx);
        recOn = err.isEmpty();
        enqueueLine(recOn ? "4:1" : "4:0", 60L);
        updateShadeNow(recOn ? "VOICE REC STARTED ●" : err, true);
        emitState(connected, reconnecting, false, null, null, recOn, recOn ? "Voice recording started" : err, null);
      } else {
        boolean saved = ChaosRecorder.stop(appCtx);
        recOn = false;
        enqueueLine("4:0", 60L);
        if (saved) enqueueLine("G:REC SAVED", 110L);
        updateShadeNow(saved ? "VOICE REC SAVED (Music/CHAOS)" : null, true);
        emitState(connected, reconnecting, false, null, null, false, saved ? "Saved to Music/CHAOS" : "Recorder stopped", null);
      }
    } else if ("find".equals(act)) {
      ChaosBgPlugin.startAlarmInternal(appCtx, false, "find");
      emitState(connected, reconnecting, false, null, null, recOn, "Find My Phone triggered", null);
    } else if ("vid".equals(act)) { toggleVideoNow(appCtx, devVidBack); }
    else if ("vid_front".equals(act)) { toggleVideoNow(appCtx, false); }
    else if ("vid_back".equals(act)) { toggleVideoNow(appCtx, true); }
    else if ("rm_cycle".equals(act)) { setRemoteMode(appCtx, (remoteMode + 1) % 4, true); }
    else if ("rm_media".equals(act)) { setRemoteMode(appCtx, 1, true); }
    else if ("rm_scroll".equals(act)) { setRemoteMode(appCtx, 2, true); }
    else if ("rm_mouse".equals(act)) { setRemoteMode(appCtx, 3, true); }
    else if ("rm_off".equals(act)) { setRemoteMode(appCtx, 0, true); }
    else if ("media_play".equals(act)) { ChaosBgPlugin.mediaKeyInternal(appCtx, "play"); }
    else if ("media_next".equals(act)) { ChaosBgPlugin.mediaKeyInternal(appCtx, "next"); }
    else if ("media_prev".equals(act)) { ChaosBgPlugin.mediaKeyInternal(appCtx, "prev"); }
    else if ("media_ff10".equals(act)) { ChaosBgPlugin.mediaKeyInternal(appCtx, "ff10"); }
    else if ("media_rw10".equals(act)) { ChaosBgPlugin.mediaKeyInternal(appCtx, "rw10"); }
    else if ("vol_up".equals(act)) { ChaosBgPlugin.mediaKeyInternal(appCtx, "volup"); }
    else if ("vol_down".equals(act)) { ChaosBgPlugin.mediaKeyInternal(appCtx, "voldown"); }
    else if (act.startsWith("extra")) {
      int idx = 0; try { idx = Integer.parseInt(act.substring(5)) - 1; } catch (Exception ignored) {}
      if (idx >= 0 && idx < 4) {
        String cmd = btnExtraCmds[idx];
        if (cmd != null && !cmd.isEmpty()) enqueueLine(cmd, 80L);
        emitState(connected, reconnecting, false, null, null, recOn, "EXTRA " + (idx + 1) + ": " + cmd, null);
      }
    }
  }

  private static void processRxLine(String line) {
    UiListener l = uiListener;
    if (l != null) { try { l.onRxLine(line); } catch (Exception ignored) {} }

    if (line.startsWith("AM:")) {
      String sub = line.substring(3).trim();
      if ("CLK".equals(sub)) { ChaosAccessService.airMouseTap(false); return; }
      if ("COPY".equals(sub)) { ChaosAccessService.airMouseStartCopy(); return; }
      if ("DRAG1".equals(sub)) { ChaosAccessService.airMouseDragStart(); return; }
      if ("DRAG0".equals(sub)) { ChaosAccessService.airMouseDragEnd(); return; }
      if ("BACK".equals(sub)) { ChaosAccessService.performBack(); return; }
      if ("ZIN".equals(sub)) { ChaosAccessService.airMouseZoom(true); return; }
      if ("ZOUT".equals(sub)) { ChaosAccessService.airMouseZoom(false); return; }
      if ("CTR".equals(sub)) { ChaosAccessService.centerAirMouse(); return; }
      int comma = sub.indexOf(',');
      if (comma > 0) {
        try {
          float ax = Float.parseFloat(sub.substring(0, comma));
          float ay = Float.parseFloat(sub.substring(comma + 1));
          ChaosAccessService.moveAirMouse(ax, ay);
        } catch (Exception ignored) {}
      }
      return;
    }

    if (line.startsWith("SC:")) {
      String sub = line.substring(3).trim().toLowerCase(Locale.US);
      if ("like".equals(sub)) ChaosAccessService.performDoubleTapCenter();
      else if ("save".equals(sub)) ChaosAccessService.performSaveReel(devSaveX, devSaveY);
      else if ("pause".equals(sub)) {
        if ("media".equals(devScrollPauseMode)) ChaosBgPlugin.mediaKeyInternal(appCtx, "play");
        else ChaosAccessService.performCenterTap();
      } else ChaosAccessService.performScroll(sub, devScrollDist);
      return;
    }

    if (line.startsWith("ME:")) {
      ChaosBgPlugin.mediaKeyInternal(appCtx, line.substring(3).trim().toLowerCase(Locale.US));
      return;
    }

    if (line.startsWith("MODE:")) {
      String sub = line.substring(5).trim().toUpperCase(Locale.US);
      int m = "MEDIA".equals(sub) || "1".equals(sub) ? 1 : ("SCROLL".equals(sub) || "2".equals(sub) ? 2 : ("MOUSE".equals(sub) || "3".equals(sub) ? 3 : 0));
      setRemoteMode(appCtx, m, false);
      return;
    }

    if ("ACT:VID".equals(line)) {
      boolean useBack = pendingVidBack >= 0 ? (pendingVidBack == 1) : devVidBack;
      pendingVidBack = -1;
      toggleVideoNow(appCtx, useBack);
      return;
    }

    if ("K:1".equals(line)) {
      if (!txProbeVerified) {
        txProbeVerified = true; mainH.removeCallbacks(txProbeTask);
        enqueueLine("TM:" + btnTapGapMs + "," + btnHoldAMs + "," + btnHoldBMs + "," + btnHoldABMs + "," + btnAbDblMs, 60L);
        enqueueLine("BO:" + btnMaskA + "," + btnMaskB + "," + btnMaskH, 60L);
        enqueueLine("RL:" + devRmLatMs, 60L);
        emitState(true, false, false, lastRssi, lastZone, recOn, "TX VERIFIED (" + (useNoRespWrite ? "NR" : "RSP") + ") · V13.7 Ready", null);
      }
      return;
    }

    if (line.startsWith("S:")) {
      String[] ps = line.substring(2).split(",");
      if (ps.length >= 4) {
        try { lastTemp = Integer.parseInt(ps[0].trim()); lastSteps = Integer.parseInt(ps[3].trim()); } catch (Exception ignored) {}
        updateShadeNow(null, false);
      }
      return;
    }

    if (line.startsWith("TA:")) {
      try { int c = Integer.parseInt(line.substring(3).trim()); if (c >= 1 && c <= 10) runMappedAction(btnMapA[c - 1]); } catch (Exception ignored) {}
      return;
    }
    if (line.startsWith("TB:")) {
      try { int c = Integer.parseInt(line.substring(3).trim()); if (c >= 1 && c <= 10) runMappedAction(btnMapB[c - 1]); } catch (Exception ignored) {}
      return;
    }
    if ("HA".equals(line)) { runMappedAction(btnHoldA); return; }
    if ("HB".equals(line)) { runMappedAction(btnHoldB); return; }
    if ("HAB".equals(line)) { runMappedAction(btnHoldAB); return; }

    if ("REC:1".equals(line)) {
      if (appCtx != null && !recOn) {
        pulseWake(5000L);
        String err = ChaosRecorder.start(appCtx);
        recOn = err.isEmpty();
        if (!recOn) enqueueLine("4:0", 60L);
        updateShadeNow(recOn ? "VOICE REC STARTED ●" : err, true);
        emitState(connected, reconnecting, false, null, null, recOn, recOn ? "Voice recording started (Hold A)" : err, null);
      }
      return;
    }
    if ("REC:0".equals(line)) {
      if (appCtx != null) {
        boolean saved = ChaosRecorder.stop(appCtx);
        recOn = false;
        if (saved) enqueueLine("G:REC SAVED", 110L);
        updateShadeNow(saved ? "VOICE REC SAVED (Music/CHAOS)" : null, true);
        emitState(connected, reconnecting, false, null, null, false, saved ? "Voice rec saved to Music/CHAOS" : "Voice rec stopped", null);
      }
      return;
    }

    if ("FIND:PHONE".equals(line)) {
      if (appCtx != null) { pulseWake(6000L); ChaosBgPlugin.startAlarmInternal(appCtx, false, "find"); }
      return;
    }
    if ("ALM:THEFT".equals(line) || "ALM:CLAP".equals(line)) {
      boolean isTheft = "ALM:THEFT".equals(line);
      if (appCtx != null) { pulseWake(6000L); ChaosBgPlugin.startAlarmInternal(appCtx, isTheft, isTheft ? "theft" : "clap"); }
      return;
    }
    if ("DISARMED".equals(line)) {
      theftOn = false; mTheft = false; mClap = false; mMode = 0;
      if (remoteMode != 0) setRemoteMode(appCtx, 0, false);
      if (appCtx != null) ChaosBgPlugin.stopAlarmInternal(appCtx);
      updateShadeNow("ALL ALARMS DISARMED", true);
      emitState(connected, reconnecting, false, null, null, recOn, "All alarms disarmed from micro:bit", "disarm");
      return;
    }
    if ("BTN:A".equals(line) && prefRemote && appCtx != null) { ChaosBgPlugin.mediaKeyInternal(appCtx, "play"); }
    else if ("BTN:B".equals(line) && prefRemote && appCtx != null) { ChaosBgPlugin.mediaKeyInternal(appCtx, "next"); }
  }

  public static void handleAlert(String type, String phase, String app, String title, String text) {
    if ("shade".equals(type)) {
      if ("stop_phone".equals(phase)) { emitState(connected, reconnecting, false, null, null, recOn, "Phone alarm stopped", "stop_phone"); return; }
      if ("disarm".equals(phase)) {
        theftOn = false; mTheft = false; mClap = false; mMode = 0;
        if (connected) enqueueLine("X", 60L);
        updateShadeNow("DISARMED BOTH", true);
        emitState(connected, reconnecting, false, null, null, recOn, "Disarmed phone & micro:bit", "disarm");
        return;
      }
      return;
    }
    if (!connected || !prefEnabled || recOn || ChaosFrontVideo.isRecording() || remoteMode == 3) return;

    if ("call".equals(type)) {
      if (!prefCalls) return;
      callActive = true;
      if ("buzz".equals(phase)) {
        if (prefCallBuzz) { callBuzzed = true; enqueueLine("P:1", 120L); }
      } else if ("text".equals(phase)) {
        if (callBuzzed) { callBuzzed = false; enqueueLine("P:0", 120L); }
        sendIconThenText("call", "CALL " + cleanBit(title, 18));
      }
      return;
    }
    if ("call_end".equals(type)) {
      if (callBuzzed) { callBuzzed = false; enqueueLine("P:0", 80L); }
      callActive = false;
      return;
    }
    if (callActive) return;

    if ("maps".equals(type)) {
      if (!prefMaps) return;
      String ic = iconFor(title);
      if (!ic.isEmpty()) {
        customMask = hex25ToMask(ic);
        enqueueLine("E:" + ic, 90L);
        updateShadeNow("MAPS · " + title.toUpperCase(Locale.US), true);
        mainH.removeCallbacks(mapClearTask); mainH.postDelayed(mapClearTask, 8000L);
      }
      return;
    }
    if ("bat".equals(type)) {
      if (!prefBat) return;
      sendIconThenText("bat", cleanBit(title, 18));
      return;
    }
    if ("msg".equals(type)) {
      if ("wa".equals(app) && !prefWa) return;
      if ("sms".equals(app) && !prefSms) return;
      if ("other".equals(app) && !prefOther) return;
      String who = cleanBit(title, 14), body = cleanBit(text, 22);
      String msg = who.isEmpty() ? body : (body.isEmpty() ? who : (who + " " + body));
      if (!msg.isEmpty()) sendIconThenText("sms".equals(app) ? "sms" : "wa", msg);
    }
  }
}
`);
// === PATCH-ANDROID PART 16/20 END ===
// === PATCH-ANDROID PART 17/20 START (V13.7 — ChaosKeepAliveService: 24/7 ENGINE, SHADE, GPS, CALL & BATTERY) ===
fs.writeFileSync(path.join(pkgDir, 'ChaosKeepAliveService.java'), `package ${pkgName};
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
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.drawable.Icon;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.os.PowerManager;
import android.provider.ContactsContract;
import android.telephony.TelephonyManager;
import androidx.core.content.ContextCompat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class ChaosKeepAliveService extends Service {
  private static final String CH_ID = "chaos_promise_live_v3";
  private static final int NOTIF_ID = 1107;
  private static volatile ChaosKeepAliveService inst;
  private static volatile String lastLine1 = "CHAOS PROMISE · 24/7 ENGINE";
  private static volatile String lastBig = "READY FOR MICRO:BIT LINK";
  public static volatile boolean theftState = false;
  private static volatile boolean dispState = true;
  private static volatile int ledMask = -1;
  public static volatile boolean hasGps = false;
  public static volatile double lastLat = 0, lastLng = 0;
  public static volatile float lastAcc = 0;
  public static volatile String lastGpsStr = "";

  private PowerManager.WakeLock wakeLock;
  private LocationManager locMgr;
  private int lastBatPct = -1;
  private boolean receiversRegistered = false;

  public static void recordLocation(Location l) {
    if (l == null) return;
    lastLat = l.getLatitude(); lastLng = l.getLongitude(); lastAcc = l.getAccuracy();
    lastGpsStr = new SimpleDateFormat("hh:mm a", Locale.US).format(new Date());
    hasGps = true;
  }

  public static void updateLive(String line1, String big, boolean alert, boolean disp, int mask) {
    if (line1 != null) lastLine1 = line1;
    if (big != null) lastBig = big;
    theftState = alert; dispState = disp; ledMask = mask;
    ChaosKeepAliveService s = inst;
    if (s != null) s.refreshNotification();
  }

  public static void stopClean(Context ctx) {
    try {
      if (inst != null) {
        inst.stopForeground(true);
        inst.stopSelf();
      } else if (ctx != null) {
        ctx.stopService(new Intent(ctx, ChaosKeepAliveService.class));
      }
      if (ctx != null) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(NOTIF_ID);
      }
    } catch (Exception ignored) {}
  }

  private final LocationListener gpsListener = new LocationListener() {
    @Override public void onLocationChanged(Location loc) { recordLocation(loc); }
    @Override public void onStatusChanged(String p, int s, Bundle e) {}
    @Override public void onProviderEnabled(String p) {}
    @Override public void onProviderDisabled(String p) {}
  };

  private String resolveContactName(String number) {
    if (number == null || number.trim().isEmpty()) return "INCOMING";
    if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CONTACTS) != PackageManager.PERMISSION_GRANTED) return number;
    try {
      Uri uri = Uri.withAppendedPath(ContactsContract.PhoneLookup.CONTENT_FILTER_URI, Uri.encode(number));
      try (Cursor c = getContentResolver().query(uri, new String[]{ContactsContract.PhoneLookup.DISPLAY_NAME}, null, null, null)) {
        if (c != null && c.moveToFirst()) { String n = c.getString(0); if (n != null && !n.trim().isEmpty()) return n.trim(); }
      }
    } catch (Exception ignored) {}
    return number;
  }

  private final BroadcastReceiver sysReceiver = new BroadcastReceiver() {
    @Override public void onReceive(Context ctx, Intent intent) {
      if (intent == null || intent.getAction() == null) return;
      String act = intent.getAction();
      if (BluetoothAdapter.ACTION_STATE_CHANGED.equals(act)) {
        int st = intent.getIntExtra(BluetoothAdapter.EXTRA_STATE, BluetoothAdapter.ERROR);
        if (st == BluetoothAdapter.STATE_TURNING_OFF || st == BluetoothAdapter.STATE_OFF) ChaosNativeBle.onBluetoothOff();
      } else if (TelephonyManager.ACTION_PHONE_STATE_CHANGED.equals(act)) {
        String state = intent.getStringExtra(TelephonyManager.EXTRA_STATE);
        if (TelephonyManager.EXTRA_STATE_RINGING.equals(state)) {
          String num = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER);
          ChaosAlertHub.triggerCall(resolveContactName(num));
        } else if (TelephonyManager.EXTRA_STATE_OFFHOOK.equals(state) || TelephonyManager.EXTRA_STATE_IDLE.equals(state)) {
          ChaosAlertHub.endCall();
        }
      } else if (Intent.ACTION_BATTERY_CHANGED.equals(act)) {
        int lvl = intent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1);
        int scl = intent.getIntExtra(BatteryManager.EXTRA_SCALE, 100);
        if (lvl < 0 || scl <= 0) return;
        int pct = Math.round((lvl * 100f) / scl);
        if (pct == 100 && lastBatPct >= 0 && lastBatPct < 100) ChaosAlertHub.dispatchEvent("bat", "full", "bat", "BAT 100 FULL", "");
        else if (pct <= 15 && lastBatPct > 15) ChaosAlertHub.dispatchEvent("bat", "low", "bat", "BAT LOW " + pct, "");
        lastBatPct = pct;
      }
    }
  };

  private Bitmap renderLedIcon(int mask, boolean alert, boolean disp) {
    Bitmap bmp = Bitmap.createBitmap(96, 96, Bitmap.Config.ARGB_8888);
    Canvas c = new Canvas(bmp);
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setColor(Color.parseColor("#0B1120")); c.drawRoundRect(new RectF(2, 2, 94, 94), 20, 20, p);
    p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3f);
    p.setColor(alert ? Color.parseColor("#FF2D55") : Color.parseColor("#39FF14"));
    c.drawRoundRect(new RectF(3, 3, 93, 93), 19, 19, p);
    p.setStyle(Paint.Style.FILL);
    int m = mask >= 0 ? mask : (disp ? 15255086 : 0);
    for (int r = 0; r < 5; r++) {
      for (int col = 0; col < 5; col++) {
        boolean on = disp && (((m >> ((4 - r) * 5 + (4 - col))) & 1) == 1);
        p.setColor(on ? (alert ? Color.parseColor("#FF2D55") : Color.parseColor("#39FF14")) : Color.parseColor("#1E293B"));
        c.drawCircle(18 + col * 15, 18 + r * 15, 5.2f, p);
      }
    }
    return bmp;
  }

  private Notification buildNotif() {
    NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
    if (Build.VERSION.SDK_INT >= 26 && nm != null) {
      NotificationChannel ch = new NotificationChannel(CH_ID, "CHAOS PROMISE Live Link", NotificationManager.IMPORTANCE_LOW);
      ch.setShowBadge(false); ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
      nm.createNotificationChannel(ch);
    }
    int fl = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT : PendingIntent.FLAG_UPDATE_CURRENT;
    Intent openI = new Intent(this, MainActivity.class);
    openI.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
    PendingIntent openPi = PendingIntent.getActivity(this, 100, openI, fl);
    Intent disarmI = new Intent(this, ChaosAlarmReceiver.class); disarmI.setAction(ChaosAlarmReceiver.ACTION_DISARM);
    PendingIntent disarmPi = PendingIntent.getBroadcast(this, 101, disarmI, fl);
    int smIcon = getResources().getIdentifier("chaos_notif_icon", "drawable", getPackageName());
    if (smIcon == 0) smIcon = android.R.drawable.stat_sys_data_bluetooth;
    Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH_ID) : new Notification.Builder(this);
    nb.setContentTitle("CHAOS PROMISE · " + lastLine1)
      .setContentText(lastLine1)
      .setStyle(new Notification.BigTextStyle().bigText(lastBig))
      .setSmallIcon(smIcon)
      .setLargeIcon(renderLedIcon(ledMask, theftState, dispState))
      .setColor(theftState ? Color.parseColor("#FF2D55") : Color.parseColor("#39FF14"))
      .setOngoing(true).setOnlyAlertOnce(true).setContentIntent(openPi);
    if (Build.VERSION.SDK_INT >= 23) nb.addAction(new Notification.Action.Builder((Icon) null, "DISARM ALL", disarmPi).build());
    return nb.build();
  }

  private void refreshNotification() {
    try {
      NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
      if (nm != null) nm.notify(NOTIF_ID, buildNotif());
    } catch (Exception ignored) {}
  }

  @SuppressWarnings("MissingPermission")
  private void startGpsQuiet() {
    try {
      boolean fine = ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
      boolean coarse = ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
      if (!fine && !coarse) return;
      locMgr = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
      if (locMgr == null) return;
      if (locMgr.isProviderEnabled(LocationManager.GPS_PROVIDER)) locMgr.requestLocationUpdates(LocationManager.GPS_PROVIDER, 60000L, 25f, gpsListener);
      if (locMgr.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) locMgr.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 60000L, 50f, gpsListener);
    } catch (Exception ignored) {}
  }

  @Override public void onCreate() {
    super.onCreate(); inst = this;
    try {
      PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
      if (pm != null) { wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "CHAOSv13::KeepAlive"); wakeLock.acquire(); }
    } catch (Exception ignored) {}
    if (!receiversRegistered) {
      IntentFilter f = new IntentFilter();
      f.addAction(BluetoothAdapter.ACTION_STATE_CHANGED);
      f.addAction(TelephonyManager.ACTION_PHONE_STATE_CHANGED);
      f.addAction(Intent.ACTION_BATTERY_CHANGED);
      if (Build.VERSION.SDK_INT >= 33) registerReceiver(sysReceiver, f, Context.RECEIVER_EXPORTED);
      else registerReceiver(sysReceiver, f);
      receiversRegistered = true;
    }
    startGpsQuiet();
  }

  @Override public int onStartCommand(Intent intent, int flags, int startId) {
    Notification n = buildNotif();
    try {
      if (Build.VERSION.SDK_INT >= 34) {
        int t = ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE;
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) t |= ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION;
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) t |= ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE;
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) t |= ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA;
        startForeground(NOTIF_ID, n, t);
      } else { startForeground(NOTIF_ID, n); }
    } catch (Exception e) { startForeground(NOTIF_ID, n); }
    return START_STICKY;
  }

  @Override public IBinder onBind(Intent intent) { return null; }

  @Override public void onDestroy() {
    inst = null;
    if (receiversRegistered) { try { unregisterReceiver(sysReceiver); } catch (Exception ignored) {} receiversRegistered = false; }
    if (locMgr != null) { try { locMgr.removeUpdates(gpsListener); } catch (Exception ignored) {} locMgr = null; }
    if (wakeLock != null && wakeLock.isHeld()) { try { wakeLock.release(); } catch (Exception ignored) {} }
    super.onDestroy();
  }
}
`);
// === PATCH-ANDROID PART 17/20 END ===
// === PATCH-ANDROID PART 18/20 START (V13.7 — ChaosBgPlugin 1/2: SLIDERS, RL LATENCY, UNLIMITED VIDEO & PERMS) ===
const bgPluginPath = path.join(pkgDir, 'ChaosBgPlugin.java');
fs.writeFileSync(bgPluginPath, `package ${pkgName};
import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ComponentName;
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
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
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
      @Override public void onState(Boolean connected, Boolean reconnecting, Boolean reconnected, Integer rssi, String zone, Boolean rec, String log, String phase) {
        JSObject r = new JSObject();
        if (connected != null) r.put("connected", connected.booleanValue());
        if (reconnecting != null) r.put("reconnecting", reconnecting.booleanValue());
        if (reconnected != null) r.put("reconnected", reconnected.booleanValue());
        if (rssi != null) r.put("rssi", rssi.intValue());
        if (zone != null) r.put("zone", zone);
        if (rec != null) r.put("rec", rec.booleanValue());
        r.put("remoteMode", ChaosNativeBle.getRemoteMode());
        r.put("videoRec", ChaosFrontVideo.isRecording());
        if (log != null) r.put("log", log);
        if (phase != null) r.put("phase", phase);
        notifyListeners("bleState", r);
      }
    });
  }

  @PluginMethod public void setFullscreen(PluginCall call) {
    final boolean on = call.getBoolean("on", true);
    if (getActivity() != null) getActivity().runOnUiThread(() -> MainActivity.setFullscreenMode(getActivity(), on));
    call.resolve();
  }

  @PluginMethod public void setCursorStyle(PluginCall call) {
    ChaosAccessService.setCursorAppearance(call.getString("style", "medium"), call.getString("color", "#39FF14"));
    call.resolve();
  }

  @PluginMethod public void syncButtonConfig(PluginCall call) {
    ChaosNativeBle.syncButtonConfig(getContext(), call.getString("mapJson", ""),
      call.getInt("tapGapMs", 440), call.getInt("holdAMs", 6000), call.getInt("holdBMs", 6000),
      call.getInt("holdABMs", 5000), call.getInt("abDblMs", 900),
      call.getInt("maskA", 0), call.getInt("maskB", 0), call.getInt("maskH", 0));
    call.resolve();
  }

  @PluginMethod public void syncDevConfig(PluginCall call) {
    ChaosNativeBle.syncDevConfig(call.getString("txMode", "auto"), call.getInt("txDelayMs", 28),
      call.getBoolean("preScan", true), call.getBoolean("autoReconn", true),
      call.getInt("hbSec", 9), call.getInt("deadSec", 32),
      call.getBoolean("actLock", true), call.getBoolean("actSilent", true), call.getBoolean("actDnd", true),
      call.getBoolean("capScreen", true), call.getBoolean("capFront", true), call.getBoolean("capBack", true), call.getBoolean("capStamp", true),
      call.getInt("mouseSpeed", 5), call.getInt("mouseSmooth", 7), call.getInt("rmLatMs", 160),
      call.getString("scrollPauseMode", "tap"), call.getInt("scrollDist", 540),
      call.getInt("saveX", 92), call.getInt("saveY", 78),
      call.getString("cursorStyle", "medium"), call.getString("cursorColor", "#39FF14"),
      call.getBoolean("vidBack", false));
    call.resolve();
  }

  @PluginMethod public void setRemoteMode(PluginCall call) { ChaosNativeBle.setRemoteMode(getContext(), call.getInt("mode", 0), true); call.resolve(); }
  @PluginMethod public void triggerFrontVideo(PluginCall call) { ChaosNativeBle.triggerFrontVideo(getContext(), call.getBoolean("back", false), true); call.resolve(); }

  @PluginMethod public void getNativeState(PluginCall call) {
    JSObject r = new JSObject();
    r.put("connected", ChaosNativeBle.isConnected()); r.put("reconnecting", ChaosNativeBle.isReconnecting());
    r.put("deviceId", ChaosNativeBle.getTargetDevId()); r.put("deviceName", ChaosNativeBle.getTargetDevName());
    r.put("rssi", ChaosNativeBle.getLastRssi()); r.put("zone", ChaosNativeBle.getLastZone());
    r.put("rec", ChaosNativeBle.isRecOn()); r.put("remoteMode", ChaosNativeBle.getRemoteMode());
    r.put("videoRec", ChaosFrontVideo.isRecording());
    call.resolve(r);
  }

  @PluginMethod public void setUserName(PluginCall call) { ChaosAlertHub.setUserName(getContext(), call.getString("name", "OM")); call.resolve(); }

  @PluginMethod public void syncModeState(PluginCall call) {
    ChaosNativeBle.syncModeState(call.getBoolean("light", false), call.getBoolean("mic", false), call.getBoolean("compass", false),
      call.getInt("live", 0), call.getBoolean("mpu3d", false), call.getBoolean("theft", false), call.getBoolean("clap", false),
      call.getBoolean("eco", false), call.getBoolean("snd", false), call.getBoolean("flip", true), call.getBoolean("disp", true),
      call.getBoolean("shut", false), call.getInt("mode", 0), call.getString("thresh", ""));
    call.resolve();
  }

  @PluginMethod public void syncPrefs(PluginCall call) {
    String un = call.getString("userName", null);
    if (un != null && !un.trim().isEmpty()) ChaosAlertHub.setUserName(getContext(), un);
    ChaosNativeBle.syncPrefs(call.getBoolean("enabled", true), call.getBoolean("calls", true), call.getBoolean("callBuzz", true),
      call.getBoolean("wa", true), call.getBoolean("sms", true), call.getBoolean("other", false),
      call.getBoolean("maps", true), call.getBoolean("bat", true), call.getBoolean("remote", false));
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
    ChaosKeepAliveService.updateLive(call.getString("line1", "LINK ACTIVE"), call.getString("big", "CHAOS PROMISE CONNECTED"),
      call.getBoolean("theft", false), call.getBoolean("disp", true), mObj != null ? mObj : -1);
    call.resolve();
  }

  @SuppressWarnings("MissingPermission")
  @PluginMethod public void getLastGps(PluginCall call) {
    try {
      Context ctx = getContext();
      if (ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        || ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
        LocationManager lm = (LocationManager) ctx.getSystemService(Context.LOCATION_SERVICE);
        if (lm != null) {
          Location best = null;
          for (String p : lm.getProviders(true)) { try { Location l = lm.getLastKnownLocation(p); if (l != null && (best == null || l.getAccuracy() < best.getAccuracy())) best = l; } catch (Exception ignored) {} }
          if (best != null) ChaosKeepAliveService.recordLocation(best);
        }
      }
    } catch (Exception ignored) {}
    JSObject r = new JSObject();
    if (ChaosKeepAliveService.hasGps) {
      r.put("ok", true); r.put("lat", String.format(Locale.US, "%.6f", ChaosKeepAliveService.lastLat));
      r.put("lng", String.format(Locale.US, "%.6f", ChaosKeepAliveService.lastLng));
      r.put("acc", Math.round(ChaosKeepAliveService.lastAcc)); r.put("t", ChaosKeepAliveService.lastGpsStr);
    } else r.put("ok", false);
    call.resolve(r);
  }

  @PluginMethod public void requestAllPermissions(PluginCall call) {
    List<String> want = new ArrayList<>();
    want.add(Manifest.permission.CAMERA); want.add(Manifest.permission.RECORD_AUDIO);
    want.add(Manifest.permission.ACCESS_FINE_LOCATION); want.add(Manifest.permission.ACCESS_COARSE_LOCATION);
    want.add(Manifest.permission.READ_PHONE_STATE); want.add(Manifest.permission.READ_CALL_LOG); want.add(Manifest.permission.READ_CONTACTS);
    if (Build.VERSION.SDK_INT >= 31) { want.add(Manifest.permission.BLUETOOTH_SCAN); want.add(Manifest.permission.BLUETOOTH_CONNECT); }
    if (Build.VERSION.SDK_INT >= 33) { want.add(Manifest.permission.POST_NOTIFICATIONS); want.add(Manifest.permission.READ_MEDIA_IMAGES); want.add(Manifest.permission.READ_MEDIA_AUDIO); want.add(Manifest.permission.READ_MEDIA_VIDEO); }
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
    if (!ok && Build.VERSION.SDK_INT >= 23) try { Intent i = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getContext().getPackageName())); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); } catch (Exception ignored) {}
    JSObject r = new JSObject(); r.put("granted", ok); call.resolve(r);
  }

  @PluginMethod public void openAppSettings(PluginCall call) { try { Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName())); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); } catch (Exception ignored) {} call.resolve(); }
  @PluginMethod public void openDndSettings(PluginCall call) { try { if (Build.VERSION.SDK_INT >= 23) { Intent i = new Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); } } catch (Exception ignored) {} call.resolve(); }
  @PluginMethod public void isDndPermEnabled(PluginCall call) {
    boolean ok = true;
    try { if (Build.VERSION.SDK_INT >= 23) { NotificationManager nm = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE); ok = nm != null && nm.isNotificationPolicyAccessGranted(); } } catch (Exception ignored) { ok = false; }
    JSObject r = new JSObject(); r.put("enabled", ok); call.resolve(r);
  }
  @PluginMethod public void openAccessSettings(PluginCall call) { try { Intent i = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); } catch (Exception ignored) {} call.resolve(); }
  @PluginMethod public void isAccessEnabled(PluginCall call) { JSObject r = new JSObject(); r.put("enabled", ChaosAccessService.isServiceEnabledInSettings(getContext())); call.resolve(r); }

  @PluginMethod public void toggleRecord(PluginCall call) {
    final Context ctx = getContext().getApplicationContext();
    final boolean on = call.getBoolean("on", !ChaosRecorder.isRecording());
    JSObject r = new JSObject();
    if (on) { String err = ChaosRecorder.start(ctx); r.put("recording", err.isEmpty()); r.put("saved", false); r.put("file", ChaosRecorder.getLastFile()); r.put("msg", err.isEmpty() ? "Recording started" : err); }
    else { boolean wasRec = ChaosRecorder.stop(ctx); r.put("recording", false); r.put("saved", wasRec); r.put("file", ChaosRecorder.getLastFile()); r.put("msg", wasRec ? "Saved to Music/CHAOS" : "Not recording"); }
    call.resolve(r);
  }

  @PluginMethod public void savePhoto(PluginCall call) {
    try {
      String d = call.getString("dataUrl", "");
      int c = d.indexOf(','); byte[] bytes = Base64.decode(c >= 0 ? d.substring(c + 1) : d, Base64.DEFAULT);
      String mime = d.contains("image/png") ? "image/png" : "image/jpeg";
      String name = call.getString("filename", "CHAOS_" + System.currentTimeMillis() + (mime.equals("image/png") ? ".png" : ".jpg"));
      ContentValues cv = new ContentValues(); cv.put(MediaStore.Images.Media.DISPLAY_NAME, name); cv.put(MediaStore.Images.Media.MIME_TYPE, mime);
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
// === PATCH-ANDROID PART 18/20 END ===
// === PATCH-ANDROID PART 19/20 START (V13.7 — ChaosBgPlugin 2/2: +/-10S EXACT MEDIA SEEK, SILENT/DND, ALARM & TORCH) ===
fs.appendFileSync(bgPluginPath, `
  public static String toggleSilentInternal(Context ctx) {
    try {
      AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
      NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
      if (am != null) {
        if (am.getRingerMode() == AudioManager.RINGER_MODE_NORMAL) {
          boolean dndOk = Build.VERSION.SDK_INT < 23 || (nm != null && nm.isNotificationPolicyAccessGranted());
          if (dndOk) { try { am.setRingerMode(AudioManager.RINGER_MODE_SILENT); } catch (SecurityException se) { am.setRingerMode(AudioManager.RINGER_MODE_VIBRATE); } }
          else am.setRingerMode(AudioManager.RINGER_MODE_VIBRATE);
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

  private static boolean seekMediaRelative(Context ctx, long deltaMs) {
    if (ctx == null || Build.VERSION.SDK_INT < 21) return false;
    try {
      MediaSessionManager msm = (MediaSessionManager) ctx.getSystemService(Context.MEDIA_SESSION_SERVICE);
      if (msm == null) return false;
      ComponentName cn = new ComponentName(ctx, ChaosNotifListener.class);
      List<MediaController> ctrls = msm.getActiveSessions(cn);
      if (ctrls == null || ctrls.isEmpty()) return false;
      MediaController pick = null;
      for (MediaController mc : ctrls) {
        PlaybackState ps = mc.getPlaybackState();
        if (ps != null && ps.getState() == PlaybackState.STATE_PLAYING) { pick = mc; break; }
      }
      if (pick == null) pick = ctrls.get(0);
      PlaybackState ps = pick.getPlaybackState();
      long pos = ps != null ? ps.getPosition() : 0L;
      long target = Math.max(0L, pos + deltaMs);
      pick.getTransportControls().seekTo(target);
      return true;
    } catch (Exception ignored) { return false; }
  }

  public static void mediaKeyInternal(Context ctx, String a) {
    if (ctx == null || a == null) return;
    try {
      if ("ff10".equals(a) || "rw10".equals(a)) {
        long delta = "ff10".equals(a) ? 10000L : -10000L;
        if (seekMediaRelative(ctx, delta)) return;
        AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
        if (am != null) {
          int k = "ff10".equals(a) ? KeyEvent.KEYCODE_MEDIA_FAST_FORWARD : KeyEvent.KEYCODE_MEDIA_REWIND;
          am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, k));
          am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, k));
        }
        return;
      }
      AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
      if (am == null) return;
      if ("mute".equals(a)) am.adjustStreamVolume(AudioManager.STREAM_RING, AudioManager.ADJUST_MUTE, 0);
      else if ("volup".equals(a) || "up".equals(a)) am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_RAISE, AudioManager.FLAG_SHOW_UI);
      else if ("voldown".equals(a) || "down".equals(a)) am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_LOWER, AudioManager.FLAG_SHOW_UI);
      else {
        int k = KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE;
        if ("next".equals(a)) k = KeyEvent.KEYCODE_MEDIA_NEXT;
        else if ("prev".equals(a) || "previous".equals(a)) k = KeyEvent.KEYCODE_MEDIA_PREVIOUS;
        else if ("stop".equals(a)) k = KeyEvent.KEYCODE_MEDIA_STOP;
        am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, k));
        am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, k));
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
      } else am.requestAudioFocus(null, AudioManager.STREAM_ALARM, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT);
    } catch (Exception ignored) {}
  }

  @SuppressWarnings("deprecation")
  private static void releaseAlarmFocus(Context ctx) {
    try {
      AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
      if (am == null) return;
      if (Build.VERSION.SDK_INT >= 26 && focusReq != null) { am.abandonAudioFocusRequest(focusReq); focusReq = null; }
      else am.abandonAudioFocus(null);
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
      if (Build.VERSION.SDK_INT >= 33) v.vibrate(VibrationEffect.createWaveform(pat, 0), new VibrationAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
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
    finding = false; torchOn = false; fh.removeCallbacksAndMessages(null);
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
      stopAlarmNow(app); finding = true; lastAlarmTheft = theftMode;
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
      String nBody = "theft".equals(m) ? ("HEY' " + owner + " SOMEONE TRY TO THEFT YOUR THINGS BE QUICK GET YOUR THINGS ON YOUR OWN")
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
      if (am != null) { int max = am.getStreamMaxVolume(AudioManager.STREAM_ALARM); am.setStreamVolume(AudioManager.STREAM_ALARM, Math.max(am.getStreamVolume(AudioManager.STREAM_ALARM), (int)(max * 0.88f)), 0); }
    } catch (Exception ignored) {}
    Uri u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
    if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
    if (u == null) { startFallbackBeep(); return; }
    try {
      MediaPlayer mp = new MediaPlayer();
      mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
      mp.setDataSource(ctx, u); mp.setLooping(true); mp.prepare(); mp.start(); alarmPlayer = mp;
    } catch (Exception e) {
      try {
        alarmTone = RingtoneManager.getRingtone(ctx, u);
        if (alarmTone != null) {
          alarmTone.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
          if (Build.VERSION.SDK_INT >= 28) alarmTone.setLooping(true);
          alarmTone.play();
        } else startFallbackBeep();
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
// === PATCH-ANDROID PART 19/20 END ===
// === PATCH-ANDROID PART 20/20 START (V13.7 — MainActivity 120HZ FULL-BLEED NOTCH LOCK + AndroidManifest.xml) ===
fs.writeFileSync(path.join(pkgDir, 'MainActivity.java'), `package ${pkgName};
import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.Display;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
import java.util.Collections;
import java.util.Set;
import java.util.WeakHashMap;

public class MainActivity extends BridgeActivity {
  private static volatile boolean wantFullscreen = true;
  private static final Set<View> layoutLockedViews = Collections.newSetFromMap(new WeakHashMap<View, Boolean>());

  private static void clearViewInsets(View v) {
    if (v == null) return;
    v.setFitsSystemWindows(false);
    if (v.getPaddingLeft() != 0 || v.getPaddingTop() != 0 || v.getPaddingRight() != 0 || v.getPaddingBottom() != 0) v.setPadding(0, 0, 0, 0);
    ViewGroup.LayoutParams lp = v.getLayoutParams();
    if (lp instanceof ViewGroup.MarginLayoutParams) {
      ViewGroup.MarginLayoutParams mlp = (ViewGroup.MarginLayoutParams) lp;
      if (mlp.topMargin != 0 || mlp.bottomMargin != 0 || mlp.leftMargin != 0 || mlp.rightMargin != 0) { mlp.setMargins(0, 0, 0, 0); v.setLayoutParams(mlp); }
    }
  }

  private static void lockFullBleedView(View target) {
    if (target == null) return;
    if (wantFullscreen) clearViewInsets(target);
    ViewCompat.setOnApplyWindowInsetsListener(target, (v, insets) -> {
      if (!wantFullscreen) return ViewCompat.onApplyWindowInsets(v, insets);
      clearViewInsets(v);
      int mask = WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout();
      return new WindowInsetsCompat.Builder(insets).setInsets(mask, Insets.NONE).setInsetsIgnoringVisibility(mask, Insets.NONE).build();
    });
    if (!layoutLockedViews.contains(target)) {
      layoutLockedViews.add(target);
      target.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> {
        if (!wantFullscreen) return;
        if (v.getPaddingTop() != 0 || v.getPaddingLeft() != 0 || v.getPaddingRight() != 0) v.setPadding(0, 0, 0, 0);
        ViewGroup.LayoutParams lp = v.getLayoutParams();
        if (lp instanceof ViewGroup.MarginLayoutParams) {
          ViewGroup.MarginLayoutParams mlp = (ViewGroup.MarginLayoutParams) lp;
          if (mlp.topMargin != 0 || mlp.leftMargin != 0 || mlp.rightMargin != 0 || mlp.bottomMargin != 0) { mlp.setMargins(0, 0, 0, 0); v.setLayoutParams(mlp); }
        }
      });
    }
    ViewCompat.requestApplyInsets(target);
  }

  private static void stripInsetsRecursive(Activity act) {
    try {
      View content = act.findViewById(android.R.id.content);
      if (content == null) return;
      lockFullBleedView(content);
      if (content instanceof ViewGroup) {
        ViewGroup vg = (ViewGroup) content;
        for (int i = 0; i < vg.getChildCount(); i++) {
          View ch = vg.getChildAt(i); lockFullBleedView(ch);
          if (ch instanceof ViewGroup) {
            ViewGroup vg2 = (ViewGroup) ch;
            for (int j = 0; j < vg2.getChildCount(); j++) lockFullBleedView(vg2.getChildAt(j));
          }
        }
      }
    } catch (Exception ignored) {}
  }

  private static void applyCutoutFlag(Window w, boolean on) {
    if (w == null) return;
    if (Build.VERSION.SDK_INT >= 30) {
      WindowManager.LayoutParams lp = w.getAttributes();
      lp.layoutInDisplayCutoutMode = on ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_DEFAULT;
      w.setAttributes(lp);
    } else if (Build.VERSION.SDK_INT >= 28) {
      WindowManager.LayoutParams lp = w.getAttributes();
      lp.layoutInDisplayCutoutMode = on ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_DEFAULT;
      w.setAttributes(lp);
    }
  }

  @SuppressWarnings("deprecation")
  public static void setFullscreenMode(Activity act, boolean on) {
    wantFullscreen = on;
    if (act == null) return;
    try {
      Window w = act.getWindow();
      if (w == null) return;
      w.getDecorView().setBackgroundColor(Color.parseColor("#070A12"));
      WindowCompat.setDecorFitsSystemWindows(w, !on);
      if (Build.VERSION.SDK_INT >= 21) {
        w.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        w.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS | WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION);
        w.setStatusBarColor(Color.TRANSPARENT); w.setNavigationBarColor(Color.TRANSPARENT);
      }
      applyCutoutFlag(w, on);
      if (Build.VERSION.SDK_INT >= 29) { w.setNavigationBarContrastEnforced(false); w.setStatusBarContrastEnforced(false); }
      if (Build.VERSION.SDK_INT >= 30) {
        WindowInsetsController ctrl = w.getInsetsController();
        if (ctrl != null) {
          if (on) { ctrl.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars()); ctrl.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
          else ctrl.show(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
          ctrl.setSystemBarsAppearance(0, WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
        }
      } else {
        View decor = w.getDecorView();
        decor.setSystemUiVisibility(on ? (View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN) : View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
      }
      stripInsetsRecursive(act);
    } catch (Exception ignored) {}
  }

  private void forceWebViewFullBleed() {
    try {
      if (getBridge() != null && getBridge().getWebView() != null) {
        final WebView wv = getBridge().getWebView();
        wv.setBackgroundColor(Color.parseColor("#070A12"));
        if (wantFullscreen) {
          lockFullBleedView(wv);
          if (wv.getParent() instanceof View) lockFullBleedView((View) wv.getParent());
          Runnable reApply = () -> { setFullscreenMode(MainActivity.this, wantFullscreen); lockFullBleedView(wv); if (wv.getParent() instanceof View) lockFullBleedView((View) wv.getParent()); };
          wv.post(reApply); wv.postDelayed(reApply, 250L); wv.postDelayed(reApply, 800L);
        }
      }
    } catch (Exception ignored) {}
  }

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
        if (m.getPhysicalWidth() == best.getPhysicalWidth() && m.getPhysicalHeight() == best.getPhysicalHeight() && m.getRefreshRate() > best.getRefreshRate()) best = m;
      }
      WindowManager.LayoutParams lp = w.getAttributes();
      lp.preferredDisplayModeId = best.getModeId(); lp.preferredRefreshRate = best.getRefreshRate();
      w.setAttributes(lp);
    } catch (Exception ignored) {}
  }

  private void keepWebViewAlive() {
    try { if (getBridge() != null && getBridge().getWebView() != null) { getBridge().getWebView().onResume(); getBridge().getWebView().resumeTimers(); } } catch (Exception ignored) {}
  }

  @Override public void onCreate(Bundle s) {
    applyCutoutFlag(getWindow(), wantFullscreen);
    registerPlugin(ChaosBgPlugin.class);
    super.onCreate(s);
    enable120Hz(); setFullscreenMode(this, wantFullscreen);
    try { if (getBridge() != null && getBridge().getWebView() != null) { getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false); getBridge().getWebView().getSettings().setJavaScriptEnabled(true); } } catch (Exception ignored) {}
    forceWebViewFullBleed();
  }

  @Override public void onStart() { super.onStart(); setFullscreenMode(this, wantFullscreen); forceWebViewFullBleed(); }
  @Override public void onResume() { super.onResume(); enable120Hz(); setFullscreenMode(this, wantFullscreen); forceWebViewFullBleed(); }
  @Override public void onWindowFocusChanged(boolean hasFocus) { super.onWindowFocusChanged(hasFocus); if (hasFocus) { setFullscreenMode(this, wantFullscreen); forceWebViewFullBleed(); } }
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
  'ACCESS_NOTIFICATION_POLICY', 'WAKE_LOCK', 'REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
  'READ_PHONE_STATE', 'READ_CALL_LOG', 'READ_CONTACTS',
  'READ_MEDIA_IMAGES', 'READ_MEDIA_AUDIO', 'READ_MEDIA_VIDEO'
];
for (const p of perms) { const full = `android.permission.${p}`; if (!mf.includes(full)) mf = mf.replace('<application', `<uses-permission android:name="${full}" />\n    <application`); }
for (const lp of ['WRITE_EXTERNAL_STORAGE', 'READ_EXTERNAL_STORAGE']) { const full = `android.permission.${lp}`; if (!mf.includes(full)) mf = mf.replace('<application', `<uses-permission android:name="${full}" android:maxSdkVersion="32" />\n    <application`); }
for (const feat of ['android.hardware.camera', 'android.hardware.camera.autofocus', 'android.hardware.camera.flash']) { if (!mf.includes(feat)) mf = mf.replace('<application', `<uses-feature android:name="${feat}" android:required="false" />\n    <application`); }
if (!mf.includes('android:hardwareAccelerated="true"')) mf = mf.replace(/<application\b/, '<application android:hardwareAccelerated="true"');
if (!mf.includes('notch.config')) mf = mf.replace('</application>', `    <meta-data android:name="notch.config" android:value="portrait|landscape" />\n    </application>`);
if (!mf.includes('android.max_aspect')) mf = mf.replace('</application>', `    <meta-data android:name="android.max_aspect" android:value="2.4" />\n    </application>`);
if (!mf.includes('ChaosKeepAliveService')) mf = mf.replace('</application>', `    <service android:name="${pkgName}.ChaosKeepAliveService" android:enabled="true" android:exported="false" android:stopWithTask="false" android:foregroundServiceType="connectedDevice|location|microphone|camera" />\n    </application>`);
if (!mf.includes('ChaosNotifListener')) mf = mf.replace('</application>', `    <service android:name="${pkgName}.ChaosNotifListener" android:label="CHAOS PROMISE Alerts" android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE" android:exported="true"><intent-filter><action android:name="android.service.notification.NotificationListenerService" /></intent-filter></service>\n    </application>`);
if (!mf.includes('ChaosAccessService')) mf = mf.replace('</application>', `    <service android:name="${pkgName}.ChaosAccessService" android:label="CHAOS PROMISE Lock, Scroll &amp; Air Mouse" android:stopWithTask="false" android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE" android:exported="true"><intent-filter><action android:name="android.accessibilityservice.AccessibilityService" /></intent-filter><meta-data android:name="android.accessibilityservice" android:resource="@xml/chaos_access_config" /></service>\n    </application>`);
if (!mf.includes('ChaosAlarmActivity')) mf = mf.replace('</application>', `    <activity android:name="${pkgName}.ChaosAlarmActivity" android:exported="false" android:launchMode="singleTop" android:showWhenLocked="true" android:turnScreenOn="true" android:excludeFromRecents="true" android:theme="@android:style/Theme.DeviceDefault.NoActionBar.Fullscreen" />\n    </application>`);
if (!mf.includes('ChaosAlarmReceiver')) mf = mf.replace('</application>', `    <receiver android:name="${pkgName}.ChaosAlarmReceiver" android:exported="false"><intent-filter><action android:name="${pkgName}.ALARM_STOP" /><action android:name="${pkgName}.ALARM_DISARM" /></intent-filter></receiver>\n    </application>`);
fs.writeFileSync(mfPath, mf);
console.log('CHAOS PROMISE (V13.7 Final) Android patch complete for', pkgName);
// === PATCH-ANDROID PART 20/20 END ===
// END PATCH-ANDROID
