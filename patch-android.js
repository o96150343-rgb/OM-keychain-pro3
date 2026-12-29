// PATCH-ANDROID PART 1/18 (V13.6 — SETUP, FULL-BLEED NOTCH XMLS & ADAPTIVE ICONS)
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
  if (!stx.includes('xmlns:tools=')) {
    stx = stx.replace('<resources', '<resources xmlns:tools="http://schemas.android.com/tools"');
  }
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
// PATCH-ANDROID PART 2/18 (V13.6 — ChaosAlertHub + ChaosAlarmReceiver)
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
// PATCH-ANDROID PART 3/18 (V13.6 — ChaosNotifListener + ChaosRecorder)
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
// PATCH-ANDROID PART 4/18 (V13.6 — ChaosAccessService 1/2: 120HZ CHOREOGRAPHER + 5 CUSTOM-COLOR CURSORS)
const accessPath = path.join(pkgDir, 'ChaosAccessService.java');
fs.writeFileSync(accessPath, `package ${pkgName};
import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.GestureDescription;
import android.content.Context;
import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.DashPathEffect;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PixelFormat;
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
import java.util.ArrayDeque;
import java.util.Locale;

public class ChaosAccessService extends AccessibilityService {
  private static final Handler mainH = new Handler(Looper.getMainLooper());
  private static volatile ChaosAccessService instance;
  private static volatile String savedStyle = "medium";
  private static volatile int savedColor = Color.parseColor("#FF2D55");

  private WindowManager wm;
  private CursorView cursorView;
  private WindowManager.LayoutParams cursorLp;
  private boolean cursorShown = false;
  private float curX = 540f, curY = 960f;
  private float targetVx = 0f, targetVy = 0f, smoothVx = 0f, smoothVy = 0f;
  private long lastTiltMs = 0L, lastFrameNs = 0L;
  private int lastLpX = -9999, lastLpY = -9999;
  private int scrW = 1080, scrH = 2200;
  private boolean dragging = false, copyArmed = false, frameLoopOn = false;
  private float dragStartX = 540f, dragStartY = 960f;

  private final Choreographer.FrameCallback frameCb = new Choreographer.FrameCallback() {
    @Override
    public void doFrame(long frameTimeNanos) {
      if (!frameLoopOn || !cursorShown) { frameLoopOn = false; lastFrameNs = 0L; return; }
      float dt = lastFrameNs > 0L ? Math.min(0.05f, (frameTimeNanos - lastFrameNs) / 1000000000f) : 0.0083f;
      lastFrameNs = frameTimeNanos;
      if ((System.currentTimeMillis() - lastTiltMs) > 260L) {
        targetVx = 0f; targetVy = 0f;
      }
      float k = 1f - (float) Math.exp(-dt * 24f);
      smoothVx += (targetVx - smoothVx) * k;
      smoothVy += (targetVy - smoothVy) * k;
      if (Math.abs(smoothVx) > 2f || Math.abs(smoothVy) > 2f) {
        curX = Math.max(12f, Math.min(scrW - 12f, curX + smoothVx * dt));
        curY = Math.max(12f, Math.min(scrH - 12f, curY + smoothVy * dt));
        applyCursorPos();
      }
      Choreographer.getInstance().postFrameCallback(this);
    }
  };

  private static class CursorView extends View {
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final DashPathEffect dashFx = new DashPathEffect(new float[]{9f, 7f}, 0f);
    private String style = "medium";
    private int accent = Color.parseColor("#FF2D55");
    private boolean flash = false, dragOn = false, copyOn = false;

    CursorView(Context c) { super(c); }
    void setStyleAndColor(String st, int col) { style = (st == null || st.isEmpty()) ? "medium" : st; accent = col; invalidate(); }
    void setDragState(boolean d, boolean cp) { dragOn = d; copyOn = cp; invalidate(); }
    void pulse() { flash = true; invalidate(); postDelayed(() -> { flash = false; invalidate(); }, 160L); }

    @Override protected void onDraw(Canvas c) {
      float cx = getWidth() * 0.5f, cy = getHeight() * 0.5f;
      int r = Color.red(accent), g = Color.green(accent), b = Color.blue(accent);
      p.setPathEffect(null);
      if (dragOn || copyOn) {
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3.2f);
        p.setColor(dragOn ? Color.argb(230, 56, 189, 248) : Color.argb(230, 250, 204, 21));
        c.drawCircle(cx, cy, 34f, p);
      }
      if ("mini".equals(style)) {
        p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(flash ? 170 : 85, r, g, b));
        c.drawCircle(cx, cy, flash ? 14f : 9.5f, p);
        p.setColor(accent); c.drawCircle(cx, cy, 5.2f, p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(1.8f); p.setColor(Color.WHITE);
        c.drawCircle(cx, cy, 5.8f, p);
      } else if ("round".equals(style)) {
        p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(flash ? 140 : 62, r, g, b));
        c.drawCircle(cx, cy, flash ? 32f : 26f, p);
        p.setColor(Color.argb(190, r, g, b)); c.drawCircle(cx, cy, 14f, p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3.2f); p.setColor(Color.WHITE);
        c.drawCircle(cx, cy, 15.5f, p);
      } else if ("ghost".equals(style)) {
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(2.6f); p.setPathEffect(dashFx);
        p.setColor(Color.argb(flash ? 235 : 155, r, g, b)); c.drawCircle(cx, cy, 24f, p);
        p.setPathEffect(null); p.setStrokeWidth(1.8f); p.setColor(Color.argb(135, 255, 255, 255));
        c.drawCircle(cx, cy, 12f, p);
        p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(195, r, g, b)); c.drawCircle(cx, cy, 3.6f, p);
      } else if ("transparent".equals(style)) {
        p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(flash ? 72 : 28, r, g, b));
        c.drawCircle(cx, cy, 22f, p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(1.8f); p.setColor(Color.argb(175, 255, 255, 255));
        c.drawCircle(cx, cy, 22f, p);
        p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(210, r, g, b)); c.drawCircle(cx, cy, 3.4f, p);
      } else {
        p.setStyle(Paint.Style.FILL); p.setColor(Color.argb(flash ? 125 : 55, r, g, b));
        c.drawCircle(cx, cy, flash ? 28f : 20f, p);
        p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3.0f); p.setColor(Color.WHITE);
        c.drawCircle(cx, cy, 13.5f, p);
        p.setStrokeWidth(2.2f); p.setColor(accent);
        c.drawLine(cx - 22f, cy, cx - 9f, cy, p); c.drawLine(cx + 9f, cy, cx + 22f, cy, p);
        c.drawLine(cx, cy - 22f, cx, cy - 9f, p); c.drawLine(cx, cy + 9f, cx, cy + 22f, p);
        p.setStyle(Paint.Style.FILL); p.setColor(accent); c.drawCircle(cx, cy, 4.6f, p);
      }
    }
  }

  public static void setCursorAppearance(final String style, final String hexColor) {
    if (style != null && !style.trim().isEmpty()) savedStyle = style.trim().toLowerCase(Locale.US);
    if (hexColor != null && !hexColor.trim().isEmpty()) { try { savedColor = Color.parseColor(hexColor.trim()); } catch (Exception ignored) {} }
    final ChaosAccessService svc = instance;
    if (svc != null) mainH.post(() -> { if (svc.cursorView != null) svc.cursorView.setStyleAndColor(savedStyle, savedColor); });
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
`);
// PATCH-ANDROID PART 5/18 (V13.6 — ChaosAccessService 2/2: SMOOTH AIR MOUSE, DRAG/COPY, ZOOM, LIKE & SAVE REEL)
fs.appendFileSync(accessPath, `
  private void refreshMetrics() {
    try {
      DisplayMetrics dm = getResources().getDisplayMetrics();
      if (dm != null && dm.widthPixels > 0 && dm.heightPixels > 0) { scrW = dm.widthPixels; scrH = dm.heightPixels; }
    } catch (Exception ignored) {}
  }

  private void applyCursorPos() {
    if (!cursorShown || wm == null || cursorView == null || cursorLp == null) return;
    int nx = Math.round(curX) - 44, ny = Math.round(curY) - 44;
    if (nx == lastLpX && ny == lastLpY) return;
    lastLpX = nx; lastLpY = ny; cursorLp.x = nx; cursorLp.y = ny;
    try { wm.updateViewLayout(cursorView, cursorLp); } catch (Exception ignored) {}
  }

  private void ensureCursorInternal(boolean show) {
    refreshMetrics();
    if (!show) {
      frameLoopOn = false; dragging = false; copyArmed = false;
      targetVx = 0f; targetVy = 0f; smoothVx = 0f; smoothVy = 0f;
      if (cursorShown && wm != null && cursorView != null) { try { wm.removeView(cursorView); } catch (Exception ignored) {} }
      cursorShown = false; return;
    }
    if (wm == null) wm = (WindowManager) getSystemService(WINDOW_SERVICE);
    if (wm == null) return;
    if (cursorView == null) cursorView = new CursorView(this);
    cursorView.setStyleAndColor(savedStyle, savedColor);
    if (!cursorShown) {
      curX = scrW * 0.5f; curY = scrH * 0.5f; lastLpX = -9999; lastLpY = -9999;
      int type = Build.VERSION.SDK_INT >= 22 ? WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE;
      cursorLp = new WindowManager.LayoutParams(88, 88, type,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
        | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS, PixelFormat.TRANSLUCENT);
      cursorLp.gravity = Gravity.TOP | Gravity.START;
      cursorLp.x = Math.round(curX) - 44; cursorLp.y = Math.round(curY) - 44;
      try { wm.addView(cursorView, cursorLp); cursorShown = true; } catch (Exception ignored) {}
    }
    if (cursorShown && !frameLoopOn) {
      frameLoopOn = true; lastFrameNs = 0L;
      Choreographer.getInstance().postFrameCallback(frameCb);
    }
  }

  public static boolean setAirMouseVisible(final boolean show) {
    final ChaosAccessService svc = instance;
    if (svc == null) return false;
    mainH.post(() -> svc.ensureCursorInternal(show));
    return true;
  }

  public static void centerAirMouse() {
    final ChaosAccessService svc = instance;
    if (svc == null) return;
    mainH.post(() -> {
      svc.ensureCursorInternal(true);
      svc.curX = svc.scrW * 0.5f; svc.curY = svc.scrH * 0.5f;
      svc.targetVx = 0f; svc.targetVy = 0f; svc.smoothVx = 0f; svc.smoothVy = 0f;
      svc.applyCursorPos();
    });
  }

  private static float tiltToVel(float raw, float sens) {
    float a = Math.abs(raw);
    if (a < 58f) return 0f;
    float norm = Math.min(1f, (a - 58f) / 620f);
    float speed = (norm * 0.42f + norm * norm * 0.92f) * 1180f * sens;
    return raw < 0f ? -speed : speed;
  }

  public static void moveAirMouse(final float ax, final float ay, final float sens) {
    final ChaosAccessService svc = instance;
    if (svc == null) return;
    mainH.post(() -> {
      svc.ensureCursorInternal(true);
      svc.lastTiltMs = System.currentTimeMillis();
      svc.targetVx = tiltToVel(ax, sens);
      svc.targetVy = tiltToVel(ay, sens);
    });
  }

  public static boolean airMouseTap(final boolean longPress) {
    final ChaosAccessService svc = instance;
    if (svc == null || Build.VERSION.SDK_INT < 24) return false;
    mainH.post(() -> {
      try {
        svc.ensureCursorInternal(true);
        if (svc.cursorView != null) svc.cursorView.pulse();
        Path p = new Path(); p.moveTo(svc.curX, svc.curY);
        svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p, 0, longPress ? 600 : 42)).build(), null, null);
      } catch (Exception ignored) {}
    });
    return true;
  }

  public static boolean airMouseStartCopy() {
    final ChaosAccessService svc = instance;
    if (svc == null || Build.VERSION.SDK_INT < 24) return false;
    mainH.post(() -> {
      try {
        svc.ensureCursorInternal(true); svc.copyArmed = true;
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
      svc.ensureCursorInternal(true); svc.dragging = true;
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
          long dur = wasCopy ? 420L : Math.max(170L, Math.min(340L, (long) (dist * 0.42f)));
          svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p, 0, dur)).build(), null, null);
        } else {
          svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p, 0, 42)).build(), null, null);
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
        svc.ensureCursorInternal(true);
        if (svc.cursorView != null) svc.cursorView.pulse();
        float cx = Math.max(160f, Math.min(svc.scrW - 160f, svc.curX));
        float cy = Math.max(220f, Math.min(svc.scrH - 220f, svc.curY));
        float d0 = zoomIn ? 40f : 185f, d1 = zoomIn ? 195f : 40f;
        Path p1 = new Path(); p1.moveTo(cx - d0, cy - d0); p1.lineTo(cx - d1, cy - d1);
        Path p2 = new Path(); p2.moveTo(cx + d0, cy + d0); p2.lineTo(cx + d1, cy + d1);
        GestureDescription.Builder gb = new GestureDescription.Builder();
        gb.addStroke(new GestureDescription.StrokeDescription(p1, 0, 270));
        gb.addStroke(new GestureDescription.StrokeDescription(p2, 0, 270));
        svc.dispatchGesture(gb.build(), null, null);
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
          svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(tp, 0, 45)).build(), null, null);
          return;
        }
        Path p = new Path(); p.moveTo(x1, y1); p.lineTo(x2, y2);
        svc.dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p, 0, 210)).build(), null, null);
      } catch (Exception ignored) {}
    });
    return true;
  }

  @Override protected void onServiceConnected() { super.onServiceConnected(); instance = this; refreshMetrics(); }
  @Override public void onAccessibilityEvent(AccessibilityEvent event) {}
  @Override public void onInterrupt() {}
  @Override public boolean onUnbind(Intent intent) { ensureCursorInternal(false); instance = null; return super.onUnbind(intent); }
  @Override public void onDestroy() { ensureCursorInternal(false); instance = null; super.onDestroy(); }
}
`);
// PATCH-ANDROID PART 6/18 (V13.6 — ChaosAlarmActivity: LOCKSCREEN ANIMATED THEFT / CLAP / FIND POPUP)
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
// PATCH-ANDROID PART 7/18 (V13.6 — ChaosSelfieCapture 1/2: DUAL REQUEST + LIQUID-CRYSTAL WATERMARK)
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
// PATCH-ANDROID PART 8/18 (V13.6 — ChaosSelfieCapture 2/2: SILENT CAMERA2 CAPTURE TO PICTURES/CHAOS)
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
// PATCH-ANDROID PART 9/18 (V13.6 — ChaosFrontVideo: SILENT FRONT [F] OR BACK [B] VIDEO TO MOVIES/CHAOS)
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

  public static boolean isRecording() { return recording.get(); }
  public static String getLastFile() { return lastFile; }
  public static boolean capture(final Context appCtx, final int seconds, final boolean withAudio, final DoneCallback cb) {
    return capture(appCtx, seconds, withAudio, false, cb);
  }

  @SuppressWarnings({"MissingPermission", "deprecation"})
  public static boolean capture(final Context appCtx, final int seconds, final boolean withAudio, final boolean useBackCamera, final DoneCallback cb) {
    if (ContextCompat.checkSelfPermission(appCtx, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
      if (cb != null) mainH.post(() -> cb.onDone(false, "", "Grant Camera permission in HUB"));
      return false;
    }
    if (!recording.compareAndSet(false, true)) {
      if (cb != null) mainH.post(() -> cb.onDone(false, lastFile, "Video already recording"));
      return false;
    }
    final int durSec = Math.max(2, Math.min(15, seconds));
    final boolean useAudio = withAudio && (ContextCompat.checkSelfPermission(appCtx, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED);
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

      if (useAudio) mr.setAudioSource(MediaRecorder.AudioSource.MIC);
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
      if (useAudio) { mr.setAudioEncoder(MediaRecorder.AudioEncoder.AAC); mr.setAudioEncodingBitRate(96000); mr.setAudioSamplingRate(44100); }
      mr.setVideoSize(pick.getWidth(), pick.getHeight());
      mr.setVideoFrameRate(30); mr.setVideoEncodingBitRate(2500000); mr.setOrientationHint(sensorOrient);
      mr.prepare();

      final Surface recSurface = mr.getSurface();
      final HandlerThread ht = new HandlerThread("ChaosVidRec"); ht.start();
      final Handler h = new Handler(ht.getLooper());
      final CameraDevice[] camRef = new CameraDevice[1];
      final CameraCaptureSession[] sessRef = new CameraCaptureSession[1];
      final AtomicBoolean closed = new AtomicBoolean(false);
      final AtomicBoolean started = new AtomicBoolean(false);

      final Runnable finish = () -> {
        if (!closed.compareAndSet(false, true)) return;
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
        if (cb != null) mainH.post(() -> cb.onDone(saved, fname, saved ? ("Saved " + lensTag + " Movies/CHAOS/" + fname) : (lensTag + " video failed")));
      };

      h.postDelayed(finish, (durSec + 4) * 1000L);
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
                  h.postDelayed(finish, durSec * 1000L);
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
      recording.set(false);
      if (cb != null) mainH.post(() -> cb.onDone(false, "", e.getMessage() != null ? e.getMessage() : "Video error"));
      return false;
    }
  }
}
`);
// PATCH-ANDROID PART 10/18 (V13.6 — ChaosNativeBle 1/5: FIELDS + BUTTON STUDIO PERSISTENCE + CONFIG SYNC)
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
  private static int pendingVidSec = -1, pendingVidBack = -1;
  private static boolean pendingVidAudio = false;
  private static String lastZone = "READY";
  private static long lastTxMs = 0L, lastRxMs = 0L, lastShadeMs = 0L, reconnStartMs = 0L, lastCloseMs = 0L, currentDelayAfter = 28L;
  private static final StringBuilder rxAccum = new StringBuilder();
  private static Runnable cccdRetryTask;

  private static volatile String devTxMode = "auto";
  private static volatile long devTxDelayMs = 28L, devHbMs = 9000L, devDeadMs = 32000L;
  private static volatile boolean devPreScan = true, devAutoReconn = true;
  private static volatile boolean devActLock = true, devActSilent = true, devActDnd = true;
  private static volatile boolean devCapScreen = true, devCapFront = true, devCapBack = true, devCapStamp = true;
  private static volatile float devMouseSens = 1.5f;
  private static volatile int devScrollDist = 540, devSaveX = 92, devSaveY = 78, devVideoSec = 5;
  private static volatile boolean devVidAudio = false, devVidBack = false;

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
      btnHoldA = o.optString("holdA", btnHoldA);
      btnHoldB = o.optString("holdB", btnHoldB);
      btnHoldAB = o.optString("holdAB", btnHoldAB);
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
      SharedPreferences sp = ctx.getApplicationContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
      String saved = sp.getString(KEY_BTN_MAP, "");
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
                                   float mouseSens, int scrollDist, int saveX, int saveY,
                                   String cursorStyle, String cursorColor,
                                   int videoSec, boolean vidAudio, boolean vidBack) {
    mainH.post(() -> {
      devTxMode = (txMode == null || txMode.isEmpty()) ? "auto" : txMode.toLowerCase(Locale.US);
      devTxDelayMs = Math.max(10L, Math.min(150L, txDelayMs));
      devPreScan = preScan; devAutoReconn = autoReconn;
      devHbMs = Math.max(5000L, Math.min(30000L, hbSec * 1000L));
      devDeadMs = Math.max(15000L, Math.min(90000L, deadSec * 1000L));
      devActLock = actLock; devActSilent = actSilent; devActDnd = actDnd;
      devCapScreen = capScreen; devCapFront = capFront; devCapBack = capBack; devCapStamp = capStamp;
      devMouseSens = Math.max(0.5f, Math.min(4.0f, mouseSens));
      devScrollDist = Math.max(150, Math.min(1200, scrollDist));
      devSaveX = Math.max(5, Math.min(99, saveX)); devSaveY = Math.max(5, Math.min(99, saveY));
      devVideoSec = Math.max(2, Math.min(15, videoSec));
      devVidAudio = vidAudio; devVidBack = vidBack;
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
// PATCH-ANDROID PART 11/18 (V13.6 — ChaosNativeBle 2/5: REMOTE MODE, VIDEO TRIGGER, WATCHDOGS, PRE-SCAN & TX PROBE)
fs.appendFileSync(nativeBlePath, `
  public static void setRemoteMode(final Context ctx, final int mode, final boolean notifyBit) {
    if (ctx != null) appCtx = ctx.getApplicationContext();
    mainH.post(() -> {
      int clamped = Math.max(0, Math.min(3, mode));
      remoteMode = clamped;
      ChaosAccessService.setAirMouseVisible(clamped == 3);
      if (connected && activeGatt != null) {
        try { activeGatt.requestConnectionPriority(clamped == 3 ? BluetoothGatt.CONNECTION_PRIORITY_HIGH : BluetoothGatt.CONNECTION_PRIORITY_BALANCED); } catch (Exception ignored) {}
        if (notifyBit) enqueueLine("RM:" + clamped, 50L);
      }
      String lbl = clamped == 1 ? "MEDIA" : (clamped == 2 ? "SCROLL" : (clamped == 3 ? "AIR MOUSE" : "OFF"));
      updateShadeNow(clamped > 0 ? ("REMOTE MODE · " + lbl) : null, true);
      emitState(connected, reconnecting, false, null, null, recOn, "MODE: " + lbl, null);
    });
  }

  private static void startFrontVideoNow(final Context ctx, final int sec, final boolean withAudio, final boolean useBack) {
    if (ctx != null) appCtx = ctx.getApplicationContext();
    if (appCtx == null) return;
    int dur = sec > 0 ? sec : devVideoSec;
    String lens = useBack ? "BACK [B]" : "FRONT [F]";
    pulseWake((dur + 6) * 1000L);
    boolean started = ChaosFrontVideo.capture(appCtx, dur, withAudio, useBack, (ok, fname, msg) -> {
      if (connected) {
        enqueueLine("5:0", 120L);
        if (!recOn) enqueueLine("G:" + (ok ? "VID SAVED" : "VID ERR"), 140L);
      }
      updateShadeNow(ok ? ("VIDEO SAVED (" + lens + "): " + fname) : msg, true);
      emitState(connected, reconnecting, false, null, null, recOn, "VIDEO: " + msg, null);
    });
    if (started) {
      if (connected) enqueueLine("5:1", 80L);
      updateShadeNow("RECORDING " + dur + "S " + lens + " VIDEO ●", true);
      emitState(connected, reconnecting, false, null, null, recOn, "VIDEO: Recording " + dur + "s " + lens + " clip...", null);
    } else if (connected) { enqueueLine("5:0", 80L); }
  }

  public static void triggerFrontVideo(final Context ctx, final int sec, final boolean withAudio, final boolean useBack, final boolean fromUi) {
    if (ctx != null) appCtx = ctx.getApplicationContext();
    mainH.post(() -> {
      if (appCtx == null) return;
      int dur = sec > 0 ? sec : devVideoSec;
      if (fromUi && connected && !recOn) {
        pendingVidSec = dur; pendingVidAudio = withAudio; pendingVidBack = useBack ? 1 : 0;
        pulseWake((dur + 10) * 1000L);
        enqueueLine("5:2", 80L);
        updateShadeNow("VIDEO 5->1 COUNTDOWN ON MICRO:BIT...", true);
        emitState(connected, reconnecting, false, null, null, recOn, "VIDEO: 5→1 countdown (" + (useBack ? "BACK" : "FRONT") + ")...", null);
        return;
      }
      startFrontVideoNow(appCtx, dur, withAudio, useBack);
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
      if (remoteMode != 3 && txProbeVerified && !txBusy && txQueue.isEmpty() && !rssiBusy && (System.currentTimeMillis() - lastTxMs) > 550L) {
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
    ChaosAccessService.setAirMouseVisible(false); closeGatt(false);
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
    callBuzzed = false; callActive = false; lastRssi = 0; remoteMode = 0; pendingVidSec = -1; pendingVidBack = -1;
    ChaosAccessService.setAirMouseVisible(false);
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
// PATCH-ANDROID PART 12/18 (V13.6 — ChaosNativeBle 3/5: CONNECT, TX QUEUE, PRE-SCAN & REPLAY)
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
    if (mLight) cmds.add("Y:1"); if (mMic) cmds.add("1:1"); if (mCompass) cmds.add("I:1");
    if (mLive > 0) cmds.add("L:" + mLive); if (m3d) cmds.add("3:1");
    if (mTheft) cmds.add("G:1"); if (mClap) cmds.add("N:1"); if (mEco) cmds.add("J:1"); if (mSnd) cmds.add("C:1");
    if (!mFlip) cmds.add("O:0"); if (!mDisp) cmds.add("D:0"); if (mShut) cmds.add("H:1");
    if (recOn) cmds.add("4:1"); if (remoteMode > 0) cmds.add("RM:" + remoteMode);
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
      txQueue.add(new TxChunk(part, (i + 20 >= raw.length) ? delayAfterMs : Math.max(24L, devTxDelayMs)));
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
// PATCH-ANDROID PART 13/18 (V13.6 — ChaosNativeBle 4/5: GATT CALLBACK + RX STREAM + ICON/SHADE HELPERS)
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
          ChaosAccessService.setAirMouseVisible(false);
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
    String recRow = recOn ? "\\nAUDIO  ▸ RECORDING ACTIVE (HOLD A TO STOP)" : "";
    String big = "OWNER  ▸ " + owner + "   |   SIGNAL ▸ " + sig + recRow
      + "\\nGUARD  ▸ " + (theftOn ? "ARMED" : "DISARMED") + "   |   LED ▸ " + (dispOn ? "ON" : "OFF")
      + "\\nREMOTE ▸ " + (remoteMode == 1 ? "MEDIA" : (remoteMode == 2 ? "SCROLL" : (remoteMode == 3 ? "AIR MOUSE" : "NORMAL")))
      + "   |   ALERTS ▸ " + (prefEnabled ? "READY" : "PAUSED");
    int mask = !dispOn ? 0 : (recOn ? 17056260 : customMask);
    ChaosKeepAliveService.updateLive(line1, big, theftOn || recOn, dispOn, mask);
  }
`);
// PATCH-ANDROID PART 14/18 (V13.6 — ChaosNativeBle 5/5: ACTIONS, 1-10 TAP STUDIO, REMOTE MODES, ALERTS)
fs.appendFileSync(nativeBlePath, `
  private static void runLockAction() {
    if (!devActLock) return;
    pulseWake(3000L);
    boolean ok = ChaosAccessService.lockPhoneScreen(appCtx);
    if (!recOn) enqueueLine("G:" + (ok ? "LOCKED" : "ALLOW ACC"), 140L);
    updateShadeNow(ok ? "SCREEN LOCKED" : "ENABLE LOCK ACCESS IN HUB", true);
    emitState(true, false, false, null, null, recOn, ok ? "Phone screen locked" : "Lock: Toggle CHAOS PROMISE Accessibility ON in HUB", null);
  }

  private static void runSilentAction() {
    if (!devActSilent) return;
    pulseWake(3000L);
    String lbl = ChaosBgPlugin.toggleSilentInternal(appCtx);
    if (!recOn) enqueueLine("G:" + cleanBit(lbl, 18), 140L);
    updateShadeNow("PHONE MODE: " + lbl, true);
    emitState(true, false, false, null, null, recOn, "Phone Mode: " + lbl, null);
  }

  private static void runCap3Action() {
    pulseWake(10000L);
    final boolean scrOk = devCapScreen && ChaosAccessService.captureScreen(appCtx);
    final boolean wantF = devCapFront, wantB = devCapBack;
    final boolean camPerm = ContextCompat.checkSelfPermission(appCtx, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
    if ((wantF || wantB) && camPerm) {
      mainH.postDelayed(() -> ChaosSelfieCapture.captureRequested(appCtx, wantF, wantB, devCapStamp, (frontOk, backOk) -> {
        int cnt = (scrOk ? 1 : 0) + (frontOk ? 1 : 0) + (backOk ? 1 : 0);
        String detail = (scrOk ? "Screen " : "") + (frontOk ? "[F] " : "") + (backOk ? "[B]" : "");
        String msg = cnt + " Saved: " + detail.trim() + " (Pictures/CHAOS)";
        if (!recOn) enqueueLine("G:" + cnt + " PICS OK", 140L);
        updateShadeNow("3-PIC · " + msg, true);
        emitState(true, false, false, null, null, recOn, "3-Pic Capture: " + msg, null);
      }), scrOk ? 480L : 50L);
    } else {
      String msg = scrOk ? "Screenshot saved · Grant Camera perm for [F]/[B]" : "Enable Camera & Lock/Screenshot Access in HUB";
      if (!recOn) enqueueLine("G:" + (scrOk ? "SCR OK" : "ALLOW CAM"), 140L);
      updateShadeNow("3-PIC · " + msg, true);
      emitState(true, false, false, null, null, recOn, "Capture: " + msg, null);
    }
  }

  private static void runDndAction() {
    if (!devActDnd) return;
    pulseWake(3000L);
    String lbl = ChaosBgPlugin.toggleDndInternal(appCtx);
    if (!recOn) enqueueLine("G:" + cleanBit(lbl, 16), 140L);
    updateShadeNow("PHONE MODE: " + lbl, true);
    emitState(true, false, false, null, null, recOn, "DND: " + lbl, null);
  }

  private static void runToggleRecAction() {
    if (!recOn) {
      pulseWake(4000L);
      String err = ChaosRecorder.start(appCtx);
      if (err.isEmpty()) {
        recOn = true; enqueueLine("4:1", 80L);
        updateShadeNow("VOICE RECORDING ● ACTIVE", true);
        emitState(true, false, false, null, null, true, "Voice Recording STARTED", null);
      } else {
        recOn = false; enqueueLine("4:0", 80L);
        emitState(true, false, false, null, null, false, "Rec failed: " + err, null);
      }
    } else {
      pulseWake(3000L);
      boolean saved = ChaosRecorder.stop(appCtx);
      recOn = false; enqueueLine("4:0", 80L); enqueueLine("G:REC SAVED", 140L);
      updateShadeNow(null, true);
      emitState(true, false, false, null, null, false, saved ? ("Audio saved to Music/CHAOS (" + ChaosRecorder.getLastFile() + ")") : "Recording stopped", null);
    }
  }

  private static void executeMappedAction(String act, String srcLabel) {
    if (act == null || act.isEmpty() || "none".equals(act)) return;
    if ("lock".equals(act)) { runLockAction(); return; }
    if ("silent".equals(act)) { runSilentAction(); return; }
    if ("cap3".equals(act)) { runCap3Action(); return; }
    if ("dnd".equals(act)) { runDndAction(); return; }
    if ("rec".equals(act)) { runToggleRecAction(); return; }
    if ("find".equals(act)) {
      pulseWake(6000L); ChaosBgPlugin.startAlarmInternal(appCtx, false, "find");
      updateShadeNow("FIND MY PHONE ACTIVE!", true);
      emitState(true, false, false, null, null, recOn, "Find My Phone (" + srcLabel + ")", null); return;
    }
    if ("vid".equals(act)) { triggerFrontVideo(appCtx, devVideoSec, devVidAudio, devVidBack, true); return; }
    if ("vid_front".equals(act)) { triggerFrontVideo(appCtx, devVideoSec, devVidAudio, false, true); return; }
    if ("vid_back".equals(act)) { triggerFrontVideo(appCtx, devVideoSec, devVidAudio, true, true); return; }
    if ("rm_cycle".equals(act)) { setRemoteMode(appCtx, (remoteMode + 1) % 4, true); return; }
    if ("rm_media".equals(act)) { setRemoteMode(appCtx, 1, true); return; }
    if ("rm_scroll".equals(act)) { setRemoteMode(appCtx, 2, true); return; }
    if ("rm_mouse".equals(act)) { setRemoteMode(appCtx, 3, true); return; }
    if ("rm_off".equals(act)) { setRemoteMode(appCtx, 0, true); return; }
    if ("media_play".equals(act)) { ChaosBgPlugin.mediaKeyInternal(appCtx, "play"); return; }
    if ("media_next".equals(act)) { ChaosBgPlugin.mediaKeyInternal(appCtx, "next"); return; }
    if ("media_prev".equals(act)) { ChaosBgPlugin.mediaKeyInternal(appCtx, "prev"); return; }
    if ("vol_up".equals(act)) { ChaosBgPlugin.mediaKeyInternal(appCtx, "volup"); return; }
    if ("vol_down".equals(act)) { ChaosBgPlugin.mediaKeyInternal(appCtx, "voldown"); return; }
    if ("bit_next_anim".equals(act)) { enqueueLine("NX", 60L); return; }
    if ("bit_next_mode".equals(act)) { enqueueLine("NM", 60L); return; }
    if ("bit_txt_dnt".equals(act)) { enqueueLine("T:DO NOT TOUCH", 80L); return; }
    if ("bit_txt_name".equals(act)) { enqueueLine("T:OM PRAKASH SAHOO", 80L); return; }
    if ("bit_bt_badge".equals(act)) { enqueueLine(mMode == 10 ? "M:0" : "M:10", 80L); return; }
    if ("bit_temp".equals(act)) { enqueueLine("T:1", 80L); return; }
    if (act.startsWith("extra")) {
      int idx = 0; try { idx = Integer.parseInt(act.substring(5)) - 1; } catch (Exception ignored) {}
      if (idx >= 0 && idx < 4) {
        String cmd = btnExtraCmds[idx];
        if (cmd != null && !cmd.trim().isEmpty()) enqueueLine(cmd.trim(), 80L);
        updateShadeNow("EXTRA MODE " + (idx + 1) + " · " + srcLabel, true);
        emitState(true, false, false, null, null, recOn, "EXTRA " + (idx + 1) + " (" + srcLabel + "): " + cmd, null);
      }
    }
  }

  private static void processRxLine(String ln) {
    UiListener l = uiListener;
    if (l != null) { try { l.onRxLine(ln); } catch (Exception ignored) {} }
    if (appCtx == null) return;
    ensureBtnLoaded(appCtx);

    if ("K:1".equals(ln) && !txProbeVerified) {
      txProbeVerified = true; mainH.removeCallbacks(txProbeTask);
      emitState(true, false, false, null, null, recOn, "TX VERIFIED (" + (useNoRespWrite ? "NR" : "RSP") + (useCrLf ? "+CRLF" : "+LF") + ") · Two-way OK", null);
      return;
    }

    if (ln.startsWith("AM:")) {
      String body = ln.substring(3).trim();
      if ("CLK".equals(body) || "TAP".equals(body)) { ChaosAccessService.airMouseTap(false); return; }
      if ("HOLD".equals(body)) { ChaosAccessService.airMouseTap(true); return; }
      if ("COPY".equals(body)) { ChaosAccessService.airMouseStartCopy(); return; }
      if ("DRAG1".equals(body)) { ChaosAccessService.airMouseDragStart(); return; }
      if ("DRAG0".equals(body)) { ChaosAccessService.airMouseDragEnd(); return; }
      if ("ZIN".equals(body)) { ChaosAccessService.airMouseZoom(true); return; }
      if ("ZOUT".equals(body)) { ChaosAccessService.airMouseZoom(false); return; }
      if ("CTR".equals(body) || "CENTER".equals(body)) { ChaosAccessService.centerAirMouse(); return; }
      if ("BACK".equals(body)) { ChaosAccessService.performBack(); return; }
      if ("HOME".equals(body)) { ChaosAccessService.performHome(); return; }
      if (remoteMode == 3) {
        String[] ps = body.split(",");
        if (ps.length >= 2) { try { ChaosAccessService.moveAirMouse(Float.parseFloat(ps[0].trim()), Float.parseFloat(ps[1].trim()), devMouseSens); } catch (Exception ignored) {} }
      }
      return;
    }

    if ("MODE:0".equals(ln) || "MODE:OFF".equals(ln) || "MODE:EXIT".equals(ln) || "RMODE:0".equals(ln) || "2XAB".equals(ln)) { pulseWake(2500L); setRemoteMode(appCtx, 0, false); return; }
    if ("MODE:1".equals(ln) || "MODE:MEDIA".equals(ln) || "RMODE:1".equals(ln)) { pulseWake(2500L); setRemoteMode(appCtx, 1, false); return; }
    if ("MODE:2".equals(ln) || "MODE:SCROLL".equals(ln) || "RMODE:2".equals(ln)) { pulseWake(2500L); setRemoteMode(appCtx, 2, false); return; }
    if ("MODE:3".equals(ln) || "MODE:MOUSE".equals(ln) || "RMODE:3".equals(ln)) { pulseWake(2500L); setRemoteMode(appCtx, 3, false); return; }
    if ("ACT:VID".equals(ln)) {
      int sec = pendingVidSec > 0 ? pendingVidSec : devVideoSec;
      boolean aud = pendingVidSec > 0 ? pendingVidAudio : devVidAudio;
      boolean back = pendingVidBack >= 0 ? (pendingVidBack == 1) : devVidBack;
      pendingVidSec = -1; pendingVidBack = -1;
      startFrontVideoNow(appCtx, sec, aud, back); return;
    }
    if (ln.startsWith("ME:")) { pulseWake(2500L); ChaosBgPlugin.mediaKeyInternal(appCtx, ln.substring(3).trim().toLowerCase(Locale.US)); return; }
    if (ln.startsWith("SC:")) {
      pulseWake(2500L); String dir = ln.substring(3).trim().toLowerCase(Locale.US);
      if ("like".equals(dir)) ChaosAccessService.performDoubleTapCenter();
      else if ("save".equals(dir)) ChaosAccessService.performSaveReel(devSaveX, devSaveY);
      else ChaosAccessService.performScroll(dir, devScrollDist);
      return;
    }
    if (ln.startsWith("TA:")) { try { int n = Integer.parseInt(ln.substring(3).trim()); if (n >= 1 && n <= 10) executeMappedAction(btnMapA[n - 1], n + "×A"); } catch (Exception ignored) {} return; }
    if (ln.startsWith("TB:")) { try { int n = Integer.parseInt(ln.substring(3).trim()); if (n >= 1 && n <= 10) executeMappedAction(btnMapB[n - 1], n + "×B"); } catch (Exception ignored) {} return; }
    if ("HA".equals(ln)) { executeMappedAction(btnHoldA, "Hold A"); return; }
    if ("HB".equals(ln)) { executeMappedAction(btnHoldB, "Hold B"); return; }
    if ("HAB".equals(ln)) { executeMappedAction(btnHoldAB, "Hold A+B"); return; }

    if ("DISARMED".equals(ln)) {
      pulseWake(3000L); theftOn = false; mTheft = false; mClap = false; mMode = 0;
      if (remoteMode != 0) setRemoteMode(appCtx, 0, false);
      ChaosBgPlugin.stopAlarmInternal(appCtx);
      updateShadeNow("DISARMED FROM MICRO:BIT", true);
      emitState(true, false, false, null, null, recOn, "Disarmed from micro:bit (A+B ×2)", "disarm");
    } else if ("FIND:PHONE".equals(ln)) {
      pulseWake(6000L); ChaosBgPlugin.startAlarmInternal(appCtx, false, "find");
      updateShadeNow("FIND MY PHONE ACTIVE!", true);
      emitState(true, false, false, null, null, recOn, "Find My Phone triggered (Hold B)", null);
    } else if ("ALM:THEFT".equals(ln) || "ALERT:TOUCH!".equals(ln)) {
      pulseWake(6000L); theftOn = true; mTheft = true;
      String why = "ALERT:TOUCH!".equals(ln) ? "TOUCH" : "MOTION";
      ChaosBgPlugin.startAlarmInternal(appCtx, true, "theft");
      updateShadeNow("THEFT ALERT (" + why + ")!", true);
      emitState(true, false, false, null, null, recOn, "Anti-Theft (" + why + ") — Alarm Active", null);
    } else if ("ALM:CLAP".equals(ln)) {
      pulseWake(6000L); theftOn = true; mClap = true;
      ChaosBgPlugin.startAlarmInternal(appCtx, true, "clap");
      updateShadeNow("CLAP FINDER ALERT!", true);
      emitState(true, false, false, null, null, recOn, "Clap Finder — Alarm Active", null);
    } else if ("REC:1".equals(ln)) {
      pulseWake(4000L); String err = ChaosRecorder.start(appCtx);
      if (err.isEmpty()) { recOn = true; updateShadeNow("VOICE RECORDING ● ACTIVE", true); emitState(true, false, false, null, null, true, "Voice Recording STARTED (Hold A to stop)", null); }
      else { recOn = false; enqueueLine("4:0", 80L); emitState(true, false, false, null, null, false, "Rec failed: " + err, null); }
    } else if ("REC:0".equals(ln)) {
      pulseWake(3000L); boolean saved = ChaosRecorder.stop(appCtx); recOn = false;
      enqueueLine("G:REC SAVED", 140L); updateShadeNow(null, true);
      emitState(true, false, false, null, null, false, saved ? ("Audio saved to Music/CHAOS (" + ChaosRecorder.getLastFile() + ")") : "Recording stopped", null);
    } else if ("ACT:LOCK".equals(ln)) { runLockAction(); }
    else if ("ACT:SILENT".equals(ln)) { runSilentAction(); }
    else if ("ACT:CAP".equals(ln)) { runCap3Action(); }
    else if ("ACT:AIR".equals(ln)) { runDndAction(); }
    else if ("BTN:A".equals(ln)) {
      if (callActive) ChaosBgPlugin.mediaKeyInternal(appCtx, "mute");
      else if (prefRemote) ChaosBgPlugin.mediaKeyInternal(appCtx, "play");
    } else if ("BTN:B".equals(ln)) {
      if (prefRemote) ChaosBgPlugin.mediaKeyInternal(appCtx, "next");
    } else if (ln.startsWith("S:")) {
      try { String[] ps = ln.substring(2).split(","); if (ps.length >= 4) { lastTemp = Integer.parseInt(ps[0].trim()); lastSteps = Integer.parseInt(ps[3].trim()); } } catch (Exception ignored) {}
    }
  }

  public static void handleAlert(String type, String phase, String app, String title, String text) {
    if ("shade".equals(type)) {
      if ("stop_phone".equals(phase)) { emitState(connected, false, false, null, null, recOn, "Phone alarms silenced", "stop_phone"); return; }
      if ("disarm".equals(phase)) {
        theftOn = false; mTheft = false; mClap = false; mMode = 0;
        if (remoteMode != 0) setRemoteMode(appCtx, 0, true);
        if (connected) { enqueueLine("X:0", 80L); enqueueLine("P:0", 80L); }
        updateShadeNow(null, true);
        emitState(connected, false, false, null, null, recOn, "Disarmed Phone, App & micro:bit", "disarm"); return;
      }
      if (!connected) return;
      if ("disp".equals(phase)) { dispOn = !dispOn; mDisp = dispOn; enqueueLine(dispOn ? "D:1" : "D:0", 80L); updateShadeNow(null, true); }
      else if ("theft".equals(phase)) {
        theftOn = !theftOn; mTheft = theftOn; mMode = theftOn ? 9 : 0; enqueueLine(theftOn ? "G:1" : "G:0", 80L);
        if (!theftOn && appCtx != null) ChaosBgPlugin.stopAlarmInternal(appCtx);
        updateShadeNow(null, true);
      } else if ("ping".equals(phase)) { enqueueLine("P:1", 650L); enqueueLine("P:0", 80L); }
      return;
    }
    if (!connected || !prefEnabled || recOn) return;
    if ("call".equals(type)) {
      if (!prefCalls) return;
      callActive = true;
      String who = cleanBit(title.isEmpty() ? "INCOMING" : title, 18); if (who.isEmpty()) who = "INCOMING";
      if ("buzz".equals(phase)) { if (prefCallBuzz) { callBuzzed = true; enqueueLine("P:1", 80L); } emitState(true, false, false, null, null, recOn, "Call: " + who, null); }
      else if ("text".equals(phase)) { if (callBuzzed) { callBuzzed = false; enqueueLine("P:0", 80L); } sendIconThenText("call", "CALL " + who); }
    } else if ("call_end".equals(type)) {
      callActive = false; if (callBuzzed) { callBuzzed = false; enqueueLine("P:0", 80L); }
    } else if ("maps".equals(type)) {
      if (!prefMaps) return;
      String ic = iconFor(title); if (ic.isEmpty()) return;
      customMask = hex25ToMask(ic); updateShadeNow(null, true); enqueueLine("E:" + ic, 80L);
      mainH.removeCallbacks(mapClearTask); mainH.postDelayed(mapClearTask, 6500L);
      emitState(true, false, false, null, null, recOn, "Maps: " + title.toUpperCase(Locale.US), null);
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
      emitState(true, false, false, null, null, recOn, "Alert: " + msg, null);
    }
  }
}
`);
// PATCH-ANDROID PART 15/18 (V13.6 — ChaosKeepAliveService: 24/7 FOREGROUND + GPS + SHADE + HEX/MATRIX BADGE)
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
  public static volatile boolean theftState = false, hasGps = false;
  public static volatile double lastLat = 0.0, lastLng = 0.0;
  public static volatile float lastAcc = 9999f;
  public static volatile long lastGpsMs = 0L;
  public static volatile String lastGpsStr = "";

  private PowerManager.WakeLock wakeLock;
  private BroadcastReceiver sysReceiver;
  private LocationManager locMgr;
  private LocationListener locListener;
  private Bitmap defaultBadge;
  private int lastMask = -1, lastBatState = 0;
  private long connectedAt = 0L;

  @SuppressWarnings("deprecation")
  public static void stopClean(Context ctx) {
    ChaosKeepAliveService svc = instance;
    if (svc != null) {
      try { if (Build.VERSION.SDK_INT >= 24) svc.stopForeground(Service.STOP_FOREGROUND_REMOVE); else svc.stopForeground(true); } catch (Exception ignored) {}
      try { NotificationManager nm = (NotificationManager) svc.getSystemService(NOTIFICATION_SERVICE); if (nm != null) nm.cancel(NOTIF_ID); } catch (Exception ignored) {}
      try { svc.stopSelf(); } catch (Exception ignored) {}
    }
    if (ctx != null) {
      try { NotificationManager nm = (NotificationManager) ctx.getSystemService(NOTIFICATION_SERVICE); if (nm != null) nm.cancel(NOTIF_ID); } catch (Exception ignored) {}
      try { ctx.stopService(new Intent(ctx, ChaosKeepAliveService.class)); } catch (Exception ignored) {}
    }
  }

  public static synchronized void recordLocation(Location loc) {
    if (loc == null) return;
    float acc = loc.hasAccuracy() ? loc.getAccuracy() : 500f;
    if (!(!hasGps || (System.currentTimeMillis() - lastGpsMs) > 25000L || acc <= (lastAcc + 12f))) return;
    lastLat = loc.getLatitude(); lastLng = loc.getLongitude(); lastAcc = acc;
    lastGpsMs = System.currentTimeMillis();
    lastGpsStr = new SimpleDateFormat("HH:mm:ss", Locale.US).format(new Date(lastGpsMs));
    hasGps = true;
  }

  private boolean hasPerm(String p) { return ContextCompat.checkSelfPermission(this, p) == PackageManager.PERMISSION_GRANTED; }
  private boolean hasLocationPerm() { return hasPerm(Manifest.permission.ACCESS_FINE_LOCATION) || hasPerm(Manifest.permission.ACCESS_COARSE_LOCATION); }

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

  private void stopGpsTracking() { try { if (locMgr != null && locListener != null) locMgr.removeUpdates(locListener); } catch (Exception ignored) {} locListener = null; }

  private Bitmap createDefaultBadge() {
    Bitmap b = Bitmap.createBitmap(128, 128, Bitmap.Config.ARGB_8888);
    Canvas c = new Canvas(b); Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setColor(Color.parseColor("#070A12")); c.drawRoundRect(new RectF(4, 4, 124, 124), 30, 30, p);
    Path hex = new Path();
    hex.moveTo(64, 14); hex.lineTo(108, 39); hex.lineTo(108, 89); hex.lineTo(64, 114); hex.lineTo(20, 89); hex.lineTo(20, 39); hex.close();
    p.setColor(Color.parseColor("#0B1120")); p.setStyle(Paint.Style.FILL); c.drawPath(hex, p);
    p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(4.5f); p.setColor(Color.WHITE); c.drawPath(hex, p);
    Path cp = new Path(); cp.moveTo(81, 46); cp.lineTo(54, 46); cp.lineTo(42, 58); cp.lineTo(42, 70); cp.lineTo(54, 82); cp.lineTo(81, 82);
    p.setStrokeWidth(8f); p.setStrokeCap(Paint.Cap.SQUARE); p.setColor(Color.WHITE); c.drawPath(cp, p);
    Path ch = new Path(); ch.moveTo(67, 56); ch.lineTo(79, 64); ch.lineTo(67, 72);
    p.setStrokeWidth(6.5f); p.setStrokeCap(Paint.Cap.ROUND); p.setStrokeJoin(Paint.Join.ROUND); p.setColor(Color.parseColor("#FF2D55")); c.drawPath(ch, p);
    p.setStyle(Paint.Style.FILL); c.drawCircle(56, 64, 4.5f, p);
    return b;
  }

  private Bitmap createMatrixBadge(int mask, boolean theftOn) {
    if (mask < 0) { if (defaultBadge == null) defaultBadge = createDefaultBadge(); return defaultBadge; }
    Bitmap b = Bitmap.createBitmap(128, 128, Bitmap.Config.ARGB_8888);
    Canvas c = new Canvas(b); Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setColor(Color.parseColor("#0B1120")); c.drawRoundRect(new RectF(4, 4, 124, 124), 28, 28, p);
    p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(3f); p.setColor(Color.parseColor(theftOn ? "#FF2D55" : "#2A3B5E"));
    c.drawRoundRect(new RectF(5, 5, 123, 123), 27, 27, p);
    p.setStyle(Paint.Style.FILL);
    int onCol = Color.parseColor(theftOn ? "#FF2D55" : "#FF3B5C"), glowCol = Color.parseColor("#55FF2D55"), offCol = Color.parseColor("#1B2438");
    for (int y = 0; y < 5; y++) for (int x = 0; x < 5; x++) {
      float cx = 24f + x * 20f, cy = 24f + y * 20f;
      if (((mask >> ((4 - y) * 5 + (4 - x))) & 1) == 1) { p.setColor(glowCol); c.drawCircle(cx, cy, 8.2f, p); p.setColor(onCol); c.drawCircle(cx, cy, 5.8f, p); }
      else { p.setColor(offCol); c.drawCircle(cx, cy, 3.8f, p); }
    }
    return b;
  }

  private PendingIntent shadeActionIntent(String cmd, int code) {
    Intent i = new Intent(ACTION_SHADE); i.setPackage(getPackageName()); i.putExtra("cmd", cmd);
    int fl = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT : PendingIntent.FLAG_UPDATE_CURRENT;
    return PendingIntent.getBroadcast(this, code, i, fl);
  }

  private Notification buildShadeNotif(String line1, String bigText, boolean theftOn, boolean dispOn, int mask) {
    theftState = theftOn; lastMask = mask;
    String owner = ChaosAlertHub.getUserName(this).toUpperCase();
    Bitmap large = createMatrixBadge(dispOn ? mask : 0, theftOn);
    Intent open = new Intent(this, MainActivity.class); open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
    int fl = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT : PendingIntent.FLAG_UPDATE_CURRENT;
    PendingIntent pi = PendingIntent.getActivity(this, 0, open, fl);
    int smIcon = getResources().getIdentifier("chaos_notif_icon", "drawable", getPackageName());
    if (smIcon == 0) smIcon = android.R.drawable.stat_sys_data_bluetooth;
    Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CHANNEL_ID) : new Notification.Builder(this);
    nb.setContentTitle(theftOn ? ("CHAOS PROMISE (" + owner + ")  ●  GUARD / REC") : ("CHAOS PROMISE (" + owner + ")  ●  24/7 NATIVE"))
      .setContentText(line1).setSubText("MICRO:BIT V2").setSmallIcon(smIcon).setLargeIcon(large)
      .setColor(Color.parseColor("#FF2D55")).setOngoing(true).setOnlyAlertOnce(true).setShowWhen(true)
      .setWhen(connectedAt > 0 ? connectedAt : System.currentTimeMillis()).setUsesChronometer(true)
      .setVisibility(Notification.VISIBILITY_PUBLIC).setCategory(Notification.CATEGORY_SERVICE).setContentIntent(pi)
      .setStyle(new Notification.BigTextStyle().bigText(bigText).setSummaryText("CHAOS PROMISE · " + owner));
    if (Build.VERSION.SDK_INT >= 23) {
      nb.addAction(new Notification.Action.Builder((Icon) null, dispOn ? "LED: ON" : "LED: OFF", shadeActionIntent("disp", 201)).build())
        .addAction(new Notification.Action.Builder((Icon) null, theftOn ? "DISARM" : "GUARD", shadeActionIntent("theft", 202)).build())
        .addAction(new Notification.Action.Builder((Icon) null, "PING", shadeActionIntent("ping", 203)).build());
    }
    return nb.build();
  }

  public static void updateLive(String line1, String bigText, boolean theftOn, boolean dispOn, int mask) {
    theftState = theftOn; ChaosKeepAliveService svc = instance;
    if (svc == null) return;
    try { NotificationManager nm = (NotificationManager) svc.getSystemService(NOTIFICATION_SERVICE); if (nm != null) nm.notify(NOTIF_ID, svc.buildShadeNotif(line1, bigText, theftOn, dispOn, mask)); } catch (Exception ignored) {}
  }

  @Override public void onCreate() {
    super.onCreate(); instance = this;
    PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
    if (pm != null) { wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "CHAOSv12::BleKeepAlive"); wakeLock.setReferenceCounted(false); }
    sysReceiver = new BroadcastReceiver() {
      @Override public void onReceive(Context ctx, Intent intent) {
        if (intent == null) return;
        String act = intent.getAction();
        if (ACTION_SHADE.equals(act)) {
          String cmd = intent.getStringExtra("cmd");
          if ("theft".equals(cmd)) { ChaosBgPlugin.stopAlarmStatic(ctx); ChaosAlertHub.dispatchEvent("shade", "theft", "shade", "", ""); }
          else if (cmd != null) ChaosAlertHub.dispatchEvent("shade", cmd, "shade", "", "");
        } else if (BluetoothAdapter.ACTION_STATE_CHANGED.equals(act)) {
          int bst = intent.getIntExtra(BluetoothAdapter.EXTRA_STATE, BluetoothAdapter.ERROR);
          if (bst == BluetoothAdapter.STATE_OFF || bst == BluetoothAdapter.STATE_TURNING_OFF) ChaosNativeBle.onBluetoothOff();
        } else if (TelephonyManager.ACTION_PHONE_STATE_CHANGED.equals(act)) {
          String st = intent.getStringExtra(TelephonyManager.EXTRA_STATE);
          if (TelephonyManager.EXTRA_STATE_RINGING.equals(st)) {
            String num = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER);
            ChaosAlertHub.triggerCall(num != null && !num.trim().isEmpty() ? num.trim() : "INCOMING");
          } else if (TelephonyManager.EXTRA_STATE_OFFHOOK.equals(st) || TelephonyManager.EXTRA_STATE_IDLE.equals(st)) ChaosAlertHub.endCall();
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
      if (Build.VERSION.SDK_INT >= 33) registerReceiver(sysReceiver, f, Context.RECEIVER_EXPORTED); else registerReceiver(sysReceiver, f);
    } catch (Exception ignored) {}
  }

  @Override public int onStartCommand(Intent intent, int flags, int startId) {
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
  @Override public void onDestroy() {
    instance = null; connectedAt = 0L;
    ChaosRecorder.stop(this); stopGpsTracking(); ChaosAccessService.setAirMouseVisible(false);
    try { if (sysReceiver != null) unregisterReceiver(sysReceiver); } catch (Exception ignored) {}
    try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); } catch (Exception ignored) {}
    try { if (Build.VERSION.SDK_INT >= 24) stopForeground(Service.STOP_FOREGROUND_REMOVE); else stopForeground(true); } catch (Exception ignored) {}
    try { NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE); if (nm != null) nm.cancel(NOTIF_ID); } catch (Exception ignored) {}
    super.onDestroy();
  }

  @Override public IBinder onBind(Intent intent) { return null; }
}
`);
// PATCH-ANDROID PART 16/18 (V13.6 — ChaosBgPlugin 1/2: CURSORS, BUTTON STUDIO, VIDEO, BLE & PERMS)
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
    ChaosAccessService.setCursorAppearance(call.getString("style", "medium"), call.getString("color", "#FF2D55"));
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
    Double msObj = call.getDouble("mouseSens", 1.5);
    ChaosNativeBle.syncDevConfig(call.getString("txMode", "auto"), call.getInt("txDelayMs", 28),
      call.getBoolean("preScan", true), call.getBoolean("autoReconn", true),
      call.getInt("hbSec", 9), call.getInt("deadSec", 32),
      call.getBoolean("actLock", true), call.getBoolean("actSilent", true), call.getBoolean("actDnd", true),
      call.getBoolean("capScreen", true), call.getBoolean("capFront", true), call.getBoolean("capBack", true), call.getBoolean("capStamp", true),
      msObj != null ? msObj.floatValue() : 1.5f, call.getInt("scrollDist", 540),
      call.getInt("saveX", 92), call.getInt("saveY", 78),
      call.getString("cursorStyle", "medium"), call.getString("cursorColor", "#FF2D55"),
      call.getInt("videoSec", 5), call.getBoolean("vidAudio", false), call.getBoolean("vidBack", false));
    call.resolve();
  }

  @PluginMethod public void setRemoteMode(PluginCall call) { ChaosNativeBle.setRemoteMode(getContext(), call.getInt("mode", 0), true); call.resolve(); }
  @PluginMethod public void triggerFrontVideo(PluginCall call) { ChaosNativeBle.triggerFrontVideo(getContext(), call.getInt("sec", 5), call.getBoolean("audio", false), call.getBoolean("back", false), true); call.resolve(); }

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
// PATCH-ANDROID PART 17/18 (V13.6 — ChaosBgPlugin 2/2: SILENT/DND, MEDIA KEYS, FULL-SCREEN ALARM, TORCH)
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

  public static void mediaKeyInternal(Context ctx, String a) {
    try {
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
// PATCH-ANDROID PART 18/18 (V13.6 — MainActivity 120HZ FULL-BLEED NOTCH LOCK + AndroidManifest.xml)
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
console.log('CHAOS PROMISE (V13.6 Final) Android patch complete for', pkgName);
// END PATCH-ANDROID
