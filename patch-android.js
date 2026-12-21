// PATCH-ANDROID PART 1/6 (AUTO-PACKAGE + SCROLL FIX)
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
// PATCH-ANDROID PART 2/6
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
// PATCH-ANDROID PART 3/6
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
    private PowerManager.WakeLock wakeLock;
    private BroadcastReceiver sysReceiver;
    private Bitmap badgeBmp;
    private long connectedAt = 0L;
    private int lastBatState = 0;

    private Bitmap createChaosBadge() {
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

    private PendingIntent shadeActionIntent(String cmd, int code) {
        Intent i = new Intent(ACTION_SHADE);
        i.setPackage(getPackageName());
        i.putExtra("cmd", cmd);
        int fl = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT : PendingIntent.FLAG_UPDATE_CURRENT;
        return PendingIntent.getBroadcast(this, code, i, fl);
    }

    private Notification buildShadeNotif(String line1, String bigText, boolean theftOn, boolean dispOn) {
        if (badgeBmp == null) badgeBmp = createChaosBadge();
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
          .setLargeIcon(badgeBmp)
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

    public static void updateLive(String line1, String bigText, boolean theftOn, boolean dispOn) {
        ChaosKeepAliveService svc = instance;
        if (svc == null) return;
        try {
            NotificationManager nm = (NotificationManager) svc.getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(NOTIF_ID, svc.buildShadeNotif(line1, bigText, theftOn, dispOn));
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
                    if (cmd != null) ChaosAlertHub.dispatchEvent("shade", cmd, "shade", "", "");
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
        Notification notif = buildShadeNotif("SIGNAL READY  ·  120Hz ENGINE", "LINK ▸ CONNECTED\\nALERTS ▸ CALLS · WHATSAPP · MAPS ACTIVE", false, true);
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
// PATCH-ANDROID PART 4/6
fs.writeFileSync(path.join(pkgDir, 'ChaosBgPlugin.java'), `package ${pkgName};
import android.Manifest;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.Ringtone;
import android.media.RingtoneManager;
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
    private Ringtone alarmTone;
    private final Handler fh = new Handler(Looper.getMainLooper());
    private boolean finding = false, torchOn = false;
    private int strobeTicks = 0;

    @Override public void load() {
        ChaosAlertHub.setCallback((type, phase, app, title, text) -> {
            JSObject r = new JSObject();
            r.put("type", type); r.put("phase", phase); r.put("app", app); r.put("title", title); r.put("text", text);
            notifyListeners("chaosAlert", r);
        });
    }
    @PluginMethod public void updateShade(PluginCall call) {
        ChaosKeepAliveService.updateLive(call.getString("line1", "LINK ACTIVE"), call.getString("big", "CHAOS v11 CONNECTED"), call.getBoolean("theft", false), call.getBoolean("disp", true));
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
    private Vibrator getVibrator() {
        try {
            if (Build.VERSION.SDK_INT >= 31) {
                VibratorManager vm = (VibratorManager) getContext().getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
                return vm != null ? vm.getDefaultVibrator() : null;
            }
            return (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
        } catch (Exception ignored) { return null; }
    }
    private void startVibe(boolean theftMode) {
        try {
            Vibrator v = getVibrator();
            if (v == null || !v.hasVibrator()) return;
            long[] pat = theftMode ? new long[]{0, 500, 180, 500, 180, 750, 300} : new long[]{0, 400, 220, 400, 220};
            if (Build.VERSION.SDK_INT >= 33) {
                v.vibrate(VibrationEffect.createWaveform(pat, 0), new VibrationAttributes.Builder().setUsage(VibrationAttributes.USAGE_ALARM).build());
            } else if (Build.VERSION.SDK_INT >= 26) {
                v.vibrate(VibrationEffect.createWaveform(pat, 0), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            } else { v.vibrate(pat, 0); }
        } catch (Exception ignored) {}
    }
    private void stopVibe() { try { Vibrator v = getVibrator(); if (v != null) v.cancel(); } catch (Exception ignored) {} }
    private void setTorch(boolean on) {
        try {
            CameraManager cm = (CameraManager) getContext().getSystemService(Context.CAMERA_SERVICE);
            if (cm == null) return;
            for (String id : cm.getCameraIdList()) if (Boolean.TRUE.equals(cm.getCameraCharacteristics(id).get(CameraCharacteristics.FLASH_INFO_AVAILABLE))) { cm.setTorchMode(id, on); break; }
        } catch (Exception ignored) {}
    }
    private void stopFind() {
        finding = false; fh.removeCallbacksAndMessages(null); setTorch(false); stopVibe();
        try { if (alarmTone != null && alarmTone.isPlaying()) alarmTone.stop(); } catch (Exception ignored) {}
    }
    @PluginMethod public void findPhone(PluginCall call) {
        boolean on = call.getBoolean("on", false);
        boolean useTorch = call.getBoolean("torch", true);
        boolean useAlarm = call.getBoolean("alarm", true);
        boolean useVibe = call.getBoolean("vibrate", true);
        boolean theftMode = call.getBoolean("theft", false);
        fh.post(() -> {
            if (!on) { stopFind(); return; }
            stopFind(); finding = true; strobeTicks = 0;
            if (useVibe) startVibe(theftMode);
            if (useAlarm) {
                try {
                    Uri u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
                    if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
                    alarmTone = RingtoneManager.getRingtone(getContext(), u);
                    if (alarmTone != null) { alarmTone.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()); alarmTone.play(); }
                } catch (Exception ignored) {}
            }
            if (useTorch) {
                Runnable r = new Runnable() { @Override public void run() { if (!finding || strobeTicks >= 60) { stopFind(); return; } torchOn = !torchOn; setTorch(torchOn); strobeTicks++; fh.postDelayed(this, 300L); }};
                fh.post(r);
            } else { fh.postDelayed(this::stopFind, 25000L); }
        });
        call.resolve();
    }
}
`);
// PATCH-ANDROID PART 5/6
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

    @Override
    public void onResume() {
        super.onResume();
        enable120Hz();
    }

    @Override
    public void onPause() {
        super.onPause();
        try {
            if (getBridge() != null && getBridge().getWebView() != null) {
                getBridge().getWebView().resumeTimers();
            }
        } catch (Exception ignored) {}
    }
}
`);
// PATCH-ANDROID PART 6/6
const mfPath = path.join('android', 'app', 'src', 'main', 'AndroidManifest.xml');
let mf = fs.readFileSync(mfPath, 'utf8');
const perms = [
  'CAMERA', 'RECORD_AUDIO', 'MODIFY_AUDIO_SETTINGS', 'FLASHLIGHT', 'VIBRATE',
  'ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION',
  'FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_CONNECTED_DEVICE',
  'POST_NOTIFICATIONS', 'WAKE_LOCK', 'REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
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
fs.writeFileSync(mfPath, mf);
console.log('CHAOS v11 Final Android patch complete for', pkgName);
// END PATCH-ANDROID
