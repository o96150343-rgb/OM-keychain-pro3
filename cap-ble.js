// CAP-BLE PART 1/4 (FINAL SCROLL + VIBRATION + CAMERA FIX)
import { Capacitor, registerPlugin } from '@capacitor/core';
import { BleClient } from '@capacitor-community/bluetooth-le';

const IS_NATIVE = Capacitor.isNativePlatform();
const ChaosBg = registerPlugin('ChaosBg');
const UART_SVC = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
const UART_RX = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';
const td = new TextDecoder(), te = new TextEncoder();

let activeDevId = null, activeSvcId = UART_SVC, activeWriteCharId = UART_RX;
let bleConnected = false, callBuzzed = false, callActiveJs = false;
let shadeTheft = false, shadeDisp = true, liveFps = 120, lastRssi = null, lastZone = 'READY';
let alertQueue = Promise.resolve(), mapClearTmr = 0;

const ICONS = {
  call: '0FF000F0000F0000F0F000FF0', wa: '0FFF0F000FF0F0F0FFF0F0000',
  sms: 'FFFFFFF0FFF0F0FF000FFFFFF', bat: '00F000FFF00FFF00FFF00FFF0',
  up: '00F000FFF0F0F0F00F0000F00', left: '00F000F000FFFFF0F00000F00',
  right: '00F00000F0FFFFF000F000F00', uturn: '0FFF0F000FF000F0F00F0000F'
};

const PREF_KEY = 'chaos_v11_pro_prefs', DEV_KEY = 'chaos_v11_last_dev', GPS_KEY = 'chaos_v11_last_gps';
let prefs = { enabled: true, calls: true, callBuzz: true, wa: true, sms: true, other: false, maps: true, bat: true, remote: false, fastConn: true };
try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') }; } catch (e) {}
const savePrefs = () => { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {} };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const cleanBitText = (s, n) => String(s || '').toUpperCase().replace(/[^A-Z0-9 :+/'!.?-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

function syncShade() {
  if (!IS_NATIVE || !bleConnected) return;
  const sig = typeof lastRssi === 'number' ? `${lastRssi} dBm (${lastZone})` : 'LINK READY';
  const line1 = `${sig}  ·  ${liveFps} FPS`;
  const big = `SIGNAL ▸ ${sig}\nGUARD  ▸ ${shadeTheft ? 'ARMED' : 'DISARMED'}   |   LED ▸ ${shadeDisp ? 'ON' : 'OFF'}\nALERTS ▸ ${prefs.enabled ? 'CALLS · WA · MAPS READY' : 'PAUSED'}`;
  ChaosBg.updateShade({ line1, big, theft: shadeTheft, disp: shadeDisp }).catch(() => {});
}

function queueUartLine(line, waitAfter = 140) {
  if (!bleConnected || !activeDevId) return;
  const raw = te.encode(line.endsWith('\n') ? line : (line + '\n'));
  alertQueue = alertQueue.then(async () => {
    if (!bleConnected || !activeDevId) return;
    for (let i = 0; i < raw.length; i += 20) {
      const dv = new DataView(raw.slice(i, i + 20).buffer);
      try { await BleClient.writeWithoutResponse(activeDevId, activeSvcId, activeWriteCharId, dv); }
      catch (e) { try { await BleClient.write(activeDevId, activeSvcId, activeWriteCharId, dv); } catch (e2) {} }
      if (i + 20 < raw.length) await sleep(35);
    }
    if (waitAfter > 0) await sleep(waitAfter);
  }).catch(() => {});
}

function sendIconThenText(iconKey, textLine) {
  if (ICONS[iconKey]) queueUartLine('E:' + ICONS[iconKey], 850);
  queueUartLine('G:' + textLine, 160);
}

if (IS_NATIVE) {
  setTimeout(() => {
    if (!localStorage.getItem('chaos_v11_perms_v2')) {
      localStorage.setItem('chaos_v11_perms_v2', '1');
      ChaosBg.requestAllPermissions().catch(() => {});
    }
  }, 1000);

  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    const origGUM = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async (c) => {
      try { return await origGUM(c); }
      catch (err) { await ChaosBg.requestCameraPerm().catch(() => {}); await sleep(600); return origGUM(c); }
    };
  }

  const origClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    const href = this.getAttribute('href') || '', dl = this.getAttribute('download');
    if (dl !== null && (href.startsWith('data:image/') || href.startsWith('blob:'))) {
      const saveUrl = (dataUrl) => ChaosBg.savePhoto({ dataUrl, filename: dl || `CHAOS_${Date.now()}.jpg` })
        .then(() => { const l = document.getElementById('chLog'); if (l) l.textContent = 'Photo saved to Gallery (Pictures/CHAOS)'; }).catch(() => {});
      if (href.startsWith('data:image/')) { saveUrl(href); return; }
      fetch(href).then(r => r.blob()).then(b => { const fr = new FileReader(); fr.onload = () => saveUrl(fr.result); fr.readAsDataURL(b); }).catch(() => {});
      return;
    }
    return origClick.apply(this, arguments);
  };
}
// CAP-BLE PART 2/4 (SCROLL FIX + ERROR VISIBILITY)
let refreshHubStatus = () => {};

if (IS_NATIVE) {
  let fFrames = 0, fLast = performance.now();
  function fpsLoop(ts) {
    fFrames++;
    if (ts - fLast >= 1000) {
      liveFps = Math.round((fFrames * 1000) / (ts - fLast));
      fFrames = 0; fLast = ts;
      const rd = document.getElementById('chRadar');
      if (rd && !bleConnected) rd.textContent = `Engine: ${liveFps} FPS · Disconnected`;
    }
    requestAnimationFrame(fpsLoop);
  }
  requestAnimationFrame(fpsLoop);

  const injectUI = () => {
    if (!document.getElementById('chaos-perf-css')) {
      const st = document.createElement('style');
      st.id = 'chaos-perf-css';
      st.textContent = `
        *,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
        #chaosYawHud{position:relative;margin:8px auto 0;padding:5px 12px;width:fit-content;border-radius:999px;font:600 12px/1.2 monospace;color:#7ef9ff;background:rgba(8,16,32,.9);border:1px solid rgba(126,249,255,.35)}
        #chaosHubBtn{position:fixed;right:14px;bottom:86px;z-index:9998;display:flex;align-items:center;gap:7px;padding:9px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(11,17,32,.96);color:#fff;font:600 12px/1 system-ui,sans-serif}
        #chaosHubDot{width:8px;height:8px;border-radius:50%;background:#ff2d55}
        #chaosHubModal{position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.78);padding:14px}
        #chaosHubBox{width:100%;max-width:370px;max-height:84vh;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;border-radius:22px;padding:16px;background:#0b1120;border:1px solid rgba(255,255,255,.16);color:#eef4ff;font-family:system-ui,sans-serif}
        .ch-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
        .ch-cl{background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:999px;padding:6px 12px;font-weight:600}
        .ch-st{font-size:12px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.06);margin-bottom:8px}
        .ch-rw{display:flex;justify-content:space-between;align-items:center;padding:7px 2px;border-bottom:1px solid rgba(255,255,255,.07);font-size:13px}
        .ch-rw input{width:18px;height:18px;accent-color:#ff2d55}
        .ch-gd{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
        .ch-bt{padding:9px 8px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.09);color:#fff;font-size:12px;font-weight:600}
        .ch-bt.pri{background:#1e90ff;border-color:#1e90ff;grid-column:span 2}
        .ch-bt.grn{background:#16a34a;border-color:#16a34a;grid-column:span 2}
        .ch-bt.red{background:#ff2d55;border-color:#ff2d55}
        .ch-lg{margin-top:8px;font:11px/1.3 monospace;color:#94a3b8;word-break:break-word}
      `;
      (document.head || document.documentElement).appendChild(st);
    }
    if (document.body && !document.getElementById('chaosHubBtn')) {
      const btn = document.createElement('button');
      btn.id = 'chaosHubBtn'; btn.type = 'button';
      btn.innerHTML = '<span id="chaosHubDot"></span><span>HUB</span>';
      document.body.appendChild(btn);

      const modal = document.createElement('div');
      modal.id = 'chaosHubModal';
      modal.innerHTML = `<div id="chaosHubBox">
        <div class="ch-hd"><b>CHAOS v11 · 120Hz HUB</b><button type="button" class="ch-cl" id="chClose">Done</button></div>
        <div class="ch-st" id="chStat">Checking permissions...</div>
        <div class="ch-st" id="chRadar">Engine: 120 FPS · Disconnected</div>
        <label class="ch-rw"><span>Alerts Master Switch</span><input type="checkbox" id="chEn"></label>
        <label class="ch-rw"><span>Incoming Calls + Buzzer</span><input type="checkbox" id="chCalls"></label>
        <label class="ch-rw"><span>WhatsApp & SMS Icons</span><input type="checkbox" id="chWa"></label>
        <label class="ch-rw"><span>Google Maps Turn Arrows</span><input type="checkbox" id="chMaps"></label>
        <label class="ch-rw"><span>Phone Battery 100% / 15%</span><input type="checkbox" id="chBat"></label>
        <label class="ch-rw"><span>Pocket Remote (A/B/Logo)</span><input type="checkbox" id="chRem"></label>
        <label class="ch-rw"><span>Fast 1-Tap Reconnect</span><input type="checkbox" id="chFast"></label>
        <div class="ch-gd">
          <button type="button" class="ch-bt grn" id="chAllPerm">Grant All Permissions (Cam/BT/Call)</button>
          <button type="button" class="ch-bt pri" id="chNotif">Enable Notification Access</button>
          <button type="button" class="ch-bt" id="chAppSet">Open App Settings</button>
          <button type="button" class="ch-bt" id="chTest">Test Alert</button>
          <button type="button" class="ch-bt" id="chPin">Last Seen Map</button>
          <button type="button" class="ch-bt red" id="chStopAl">Stop Phone Alarm</button>
          <button type="button" class="ch-bt" id="chForget" style="grid-column:span 2">Forget Saved micro:bit</button>
        </div>
        <div class="ch-lg" id="chLog">Ready</div>
      </div>`;
      document.body.appendChild(modal);

      [['chEn','enabled'],['chCalls','calls'],['chWa','wa'],['chMaps','maps'],['chBat','bat'],['chRem','remote'],['chFast','fastConn']].forEach(([id, k]) => {
        const el = document.getElementById(id);
        el.checked = !!prefs[k];
        el.addEventListener('change', (e) => {
          prefs[k] = !!e.target.checked;
          if (k === 'wa') prefs.sms = prefs.wa;
          if (k === 'calls') prefs.callBuzz = prefs.calls;
          if (k === 'remote' && bleConnected) queueUartLine(prefs.remote ? 'H:1' : 'H:0', 80);
          savePrefs(); refreshHubStatus(); syncShade();
        });
      });
      const setLog = (msg) => { const l = document.getElementById('chLog'); if (l) l.textContent = msg; };
      btn.addEventListener('click', () => { modal.style.display = 'flex'; refreshHubStatus(); });
      document.getElementById('chClose').addEventListener('click', () => { modal.style.display = 'none'; });
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });
      document.getElementById('chAllPerm').addEventListener('click', () => {
        ChaosBg.requestAllPermissions()
          .then(r => { ChaosBg.requestBattery().catch(() => {}); setLog((r && r.requested > 0) ? `Requested ${r.requested} permissions.` : 'All runtime permissions granted!'); })
          .catch(e => setLog('Perm err: ' + (e && e.message ? e.message : e)));
      });
      document.getElementById('chNotif').addEventListener('click', () => ChaosBg.openNotifAccess().catch(e => setLog('Notif err: ' + (e && e.message ? e.message : e))));
      document.getElementById('chAppSet').addEventListener('click', () => ChaosBg.openAppSettings().catch(e => setLog('Settings err: ' + (e && e.message ? e.message : e))));
      document.getElementById('chStopAl').addEventListener('click', () => ChaosBg.findPhone({ on: false }).catch(() => {}));
      document.getElementById('chForget').addEventListener('click', () => { localStorage.removeItem(DEV_KEY); setLog('Saved micro:bit cleared.'); });
      document.getElementById('chPin').addEventListener('click', () => {
        try { const g = JSON.parse(localStorage.getItem(GPS_KEY) || 'null'); if (g && g.lat) window.open(`https://maps.google.com/?q=${g.lat},${g.lng}`, '_blank'); else setLog('No disconnect location saved yet.'); } catch (e) {}
      });
      document.getElementById('chTest').addEventListener('click', () => {
        if (!bleConnected) { setLog('Connect micro:bit first.'); return; }
        sendIconThenText('wa', 'WA CHAOS 120HZ OK'); setLog('Sent icon + test message');
      });
      refreshHubStatus();
    }
  };

  refreshHubStatus = async () => {
    const st = document.getElementById('chStat'), dot = document.getElementById('chaosHubDot');
    try {
      const res = await ChaosBg.isNotifEnabled();
      const ok = !!(res && res.enabled);
      if (st) { st.textContent = ok ? 'Notification Access: ACTIVE' : 'Notification Access: OFF (Tap blue button)'; st.style.color = ok ? '#26de81' : '#ffbe76'; }
      if (dot) dot.style.background = (ok && prefs.enabled) ? '#26de81' : '#ff2d55';
    } catch (e) {
      if (st) { st.textContent = 'Native error: ' + (e && e.message ? e.message : e); st.style.color = '#ff6b6b'; }
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectUI); else injectUI();
  window.addEventListener('focus', refreshHubStatus);
}
// CAP-BLE PART 3/4
let handleRxChunk = () => {}, stopMpu = () => {};

if (IS_NATIVE) {
  ChaosBg.addListener('chaosAlert', (ev) => {
    if (!ev) return;
    const log = document.getElementById('chLog');
    if (ev.type === 'shade') {
      if (!bleConnected) return;
      if (ev.phase === 'disp') { shadeDisp = !shadeDisp; queueUartLine(shadeDisp ? 'D:1' : 'D:0', 80); syncShade(); }
      else if (ev.phase === 'theft') {
        shadeTheft = !shadeTheft;
        queueUartLine(shadeTheft ? 'G:1' : 'G:0', 80);
        if (!shadeTheft) ChaosBg.findPhone({ on: false }).catch(() => {});
        syncShade();
      }
      else if (ev.phase === 'ping') { queueUartLine('P:1', 650); queueUartLine('P:0', 80); }
      return;
    }
    if (!prefs.enabled) return;
    if (ev.type === 'call') {
      if (!prefs.calls) return;
      callActiveJs = true;
      const who = cleanBitText(ev.title || 'INCOMING', 18) || 'INCOMING';
      if (ev.phase === 'buzz') { if (prefs.callBuzz) { callBuzzed = true; queueUartLine('P:1', 80); } if (log) log.textContent = `Call: ${who}`; }
      else if (ev.phase === 'text') { if (callBuzzed) { callBuzzed = false; queueUartLine('P:0', 80); } sendIconThenText('call', 'CALL ' + who); }
    } else if (ev.type === 'call_end') {
      callActiveJs = false;
      if (callBuzzed) { callBuzzed = false; queueUartLine('P:0', 80); }
    } else if (ev.type === 'maps') {
      if (!prefs.maps || !ICONS[ev.title]) return;
      queueUartLine('E:' + ICONS[ev.title], 80);
      clearTimeout(mapClearTmr);
      mapClearTmr = setTimeout(() => { if (bleConnected) queueUartLine('E:0', 80); }, 5500);
      if (log) log.textContent = `Maps: ${ev.title.toUpperCase()}`;
    } else if (ev.type === 'bat') {
      if (!prefs.bat) return;
      sendIconThenText('bat', ev.phase === 'full' ? 'BAT FULL 100' : ('LOW BAT ' + ev.title));
    } else if (ev.type === 'msg') {
      if ((ev.app === 'wa' && !prefs.wa) || (ev.app === 'sms' && !prefs.sms) || (ev.app === 'other' && !prefs.other)) return;
      const pfx = ev.app === 'wa' ? 'WA' : (ev.app === 'sms' ? 'SMS' : 'MSG');
      const s = cleanBitText(ev.title, 12), b = cleanBitText(ev.text, 18);
      const txt = ((s && b) ? `${pfx} ${s}: ${b}` : `${pfx} ${s || b || 'ALERT'}`).slice(0, 32);
      sendIconThenText(ev.app === 'sms' ? 'sms' : 'wa', txt);
      if (log) log.textContent = `Alert: ${txt}`;
    }
  }).catch(() => {});

  let tPitch = 0, tRoll = 0, tYaw = 0, rawYaw = 0, cPitch = 0, cRoll = 0, cYaw = 0;
  let mpuActive = false, rafId = 0, lastMpuTs = 0, rxBuf = '';
  stopMpu = () => { mpuActive = false; };

  function findPcb3d() {
    const led = document.getElementById('pcbLed');
    if (led) {
      let el = led.parentElement;
      for (let i = 0; i < 4 && el; i++) {
        if (getComputedStyle(el).transformStyle === 'preserve-3d' || (el.id && /pcb/i.test(el.id))) return el;
        el = el.parentElement;
      }
      return led.parentElement;
    }
    return document.querySelector('#pcb3d, #pcbBoard, [style*="preserve-3d"]');
  }

  function tickMpu(ts) {
    if (!mpuActive) { rafId = 0; lastMpuTs = 0; return; }
    const dt = lastMpuTs ? Math.min(0.05, (ts - lastMpuTs) / 1000) : 0.0083;
    lastMpuTs = ts;
    const k = 1 - Math.exp(-dt * 18);
    cPitch += (tPitch - cPitch) * k; cRoll += (tRoll - cRoll) * k;
    cYaw += (((tYaw - cYaw + 540) % 360) - 180) * k;
    const pcb = findPcb3d();
    if (pcb) {
      pcb.style.willChange = 'transform';
      pcb.style.transform = `perspective(700px) rotateX(${(-cPitch).toFixed(1)}deg) rotateY(${cRoll.toFixed(1)}deg) rotateZ(${(-cYaw).toFixed(1)}deg)`;
      let hud = document.getElementById('chaosYawHud');
      if (!hud) { const host = pcb.closest('.card, section') || (pcb.parentElement && pcb.parentElement.parentElement); if (host) { hud = document.createElement('div'); hud.id = 'chaosYawHud'; host.appendChild(hud); } }
      if (hud) hud.textContent = `P: ${Math.round(cPitch)}° · R: ${Math.round(cRoll)}° · YAW: ${Math.round(rawYaw)}° · ${liveFps}FPS`;
    }
    rafId = requestAnimationFrame(tickMpu);
  }

  handleRxChunk = (dv) => {
    try {
      rxBuf += td.decode(new Uint8Array(dv.buffer, dv.byteOffset, dv.byteLength));
      const lines = rxBuf.split(/\r?\n/); rxBuf = lines.pop() || '';
      for (const rawLn of lines) {
        const ln = rawLn.trim();
        if (ln === 'DISARMED') {
          shadeTheft = false;
          ChaosBg.findPhone({ on: false }).catch(() => {});
          syncShade();
        } else if (ln === 'ALM:THEFT' || ln === 'ALERT:TOUCH!') {
          const why = ln === 'ALERT:TOUCH!' ? 'TOUCH' : 'MOTION';
          ChaosBg.findPhone({ on: true, torch: false, alarm: false, vibrate: true, theft: true }).catch(() => {});
          ChaosBg.updateShade({ line1: `⚠ ANTI-THEFT: ${why} DETECTED!`, big: `ALERT ▸ ${why} TRIGGERED\nDOUBLE-TAP A+B TWICE OR TAP DISARM`, theft: true, disp: shadeDisp }).catch(() => {});
          const lg = document.getElementById('chLog');
          if (lg) lg.textContent = `⚠ Anti-Theft (${why}) — Phone vibrating`;
        } else if (ln === 'BTN:A') {
          if (callActiveJs) ChaosBg.mediaKey({ action: 'mute' }).catch(() => {});
          else if (prefs.remote) ChaosBg.mediaKey({ action: 'play' }).catch(() => {});
        } else if (ln === 'BTN:B' && prefs.remote) {
          ChaosBg.mediaKey({ action: 'next' }).catch(() => {});
        } else if (ln === 'BTN:L' && prefs.remote) {
          ChaosBg.findPhone({ on: true, torch: true, alarm: true, vibrate: true, theft: false }).catch(() => {});
        } else if (ln.startsWith('3:')) {
          const ps = ln.slice(2).split(',').map(Number);
          if (ps.length >= 3 && !Number.isNaN(ps[0])) {
            tPitch = Math.atan2(ps[1], Math.sqrt(ps[0] * ps[0] + ps[2] * ps[2])) * 57.2958;
            tRoll = Math.atan2(ps[0], -ps[2]) * 57.2958;
            if (ps.length >= 4 && !Number.isNaN(ps[3]) && ps[3] >= 0) { rawYaw = ps[3] % 360; tYaw = rawYaw; }
            if (!mpuActive) { mpuActive = true; if (!rafId) rafId = requestAnimationFrame(tickMpu); }
          }
        }
      }
    } catch (e) {}
  };
}
// CAP-BLE PART 4/4
if (IS_NATIVE && !navigator.bluetooth) {
  let inited = false, askedBat = false, rssiTmr = 0;

  async function ensureInit() {
    if (!inited) { await BleClient.initialize(); inited = true; }
    if (!(await BleClient.isEnabled())) await BleClient.requestEnable();
    const loc = await BleClient.isLocationEnabled().catch(() => true);
    if (!loc) { await BleClient.openLocationSettings(); throw new Error('Turn ON Location (GPS) and tap Connect again'); }
  }

  function toDV(d) {
    if (d instanceof DataView) return d;
    if (ArrayBuffer.isView(d)) return new DataView(d.buffer, d.byteOffset, d.byteLength);
    if (d instanceof ArrayBuffer) return new DataView(d);
    return new DataView(new Uint8Array(d).buffer);
  }

  async function writeChunked(fn, data) {
    const dv = toDV(data), u8 = new Uint8Array(dv.buffer, dv.byteOffset, dv.byteLength);
    try {
      const cmd = td.decode(u8).trim().toUpperCase();
      if (cmd === '3:0') stopMpu();
      else if (cmd === 'G:1') { shadeTheft = true; syncShade(); }
      else if (cmd === 'G:0') { shadeTheft = false; ChaosBg.findPhone({ on: false }).catch(() => {}); syncShade(); }
      else if (cmd === 'P:0' || cmd === 'X') { ChaosBg.findPhone({ on: false }).catch(() => {}); }
      else if (cmd === 'D:0') { shadeDisp = false; syncShade(); }
      else if (cmd === 'D:1') { shadeDisp = true; syncShade(); }
    } catch (e) {}
    for (let i = 0; i < u8.length; i += 20) {
      await fn(new DataView(u8.slice(i, i + 20).buffer));
      if (i + 20 < u8.length) await sleep(30);
    }
  }

  function saveLastGps() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((p) => {
      const g = { lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6), t: new Date().toLocaleTimeString() };
      localStorage.setItem(GPS_KEY, JSON.stringify(g));
      const rd = document.getElementById('chRadar');
      if (rd) rd.textContent = `Disconnected · Pin saved (${g.t})`;
    }, () => {}, { maximumAge: 60000, timeout: 4000 });
  }

  function startRadar(devId) {
    clearInterval(rssiTmr);
    rssiTmr = setInterval(async () => {
      if (!bleConnected || activeDevId !== devId) return;
      const rssi = await BleClient.readRssi(devId).catch(() => null);
      if (typeof rssi === 'number') {
        lastRssi = rssi;
        lastZone = rssi > -62 ? 'CLOSE' : (rssi > -78 ? 'NEAR' : 'FAR');
        const rd = document.getElementById('chRadar');
        if (rd) rd.textContent = `${liveFps} FPS · Radar: ${rssi} dBm (${lastZone})`;
        syncShade();
      }
    }, 3500);
  }

  const blePolyfill = {
    getAvailability: async () => true,
    requestDevice: async (opts = {}) => {
      await ensureInit();
      const optSvcs = [];
      if (opts.optionalServices) opts.optionalServices.forEach(s => optSvcs.push(String(s).toLowerCase()));
      if (opts.filters) opts.filters.forEach(f => { if (f.services) f.services.forEach(s => optSvcs.push(String(s).toLowerCase())); });

      const devListeners = new Set();
      let gatt = null, device = null, d = null, preConnected = false;

      function fireDisc() {
        if (!gatt || !gatt.connected) return;
        gatt.connected = false; bleConnected = false; activeDevId = null; callBuzzed = false; callActiveJs = false; lastRssi = null;
        clearInterval(rssiTmr); stopMpu(); saveLastGps();
        ChaosBg.stop().catch(() => {});
        const ev = { target: device };
        devListeners.forEach(fn => { try { fn(ev); } catch (e) {} });
        if (device && typeof device.ongattserverdisconnected === 'function') try { device.ongattserverdisconnected(ev); } catch (e) {}
      }

      if (prefs.fastConn) {
        try {
          const saved = JSON.parse(localStorage.getItem(DEV_KEY) || 'null');
          if (saved && saved.id) {
            await BleClient.connect(saved.id, () => fireDisc(), { timeout: 3500 });
            d = { deviceId: saved.id, name: saved.name || 'BBC micro:bit' };
            preConnected = true;
          }
        } catch (e) { d = null; }
      }
      if (!d) {
        d = await BleClient.requestDevice({ optionalServices: [...new Set(optSvcs)], scanMode: 2 });
        try { localStorage.setItem(DEV_KEY, JSON.stringify({ id: d.deviceId, name: d.name || 'BBC micro:bit' })); } catch (e) {}
      }

      gatt = {
        connected: false,
        connect: async () => {
          if (!preConnected) await BleClient.connect(d.deviceId, () => fireDisc());
          preConnected = false; gatt.connected = true; bleConnected = true; activeDevId = d.deviceId;
          ChaosBg.start().catch(() => {}); startRadar(d.deviceId);
          setTimeout(syncShade, 500);
          if (prefs.remote) setTimeout(() => queueUartLine('H:1', 80), 900);
          if (!askedBat) { askedBat = true; ChaosBg.requestBattery().catch(() => {}); }
          return gatt;
        },
        disconnect: () => {
          clearInterval(rssiTmr); bleConnected = false; activeDevId = null; lastRssi = null; stopMpu();
          ChaosBg.findPhone({ on: false }).catch(() => {});
          ChaosBg.stop().catch(() => {}); BleClient.disconnect(d.deviceId).catch(() => {}); fireDisc();
        },
        getPrimaryService: async (svcUuid) => {
          const sId = String(svcUuid).toLowerCase();
          return {
            uuid: sId,
            getCharacteristic: async (charUuid) => {
              const cId = String(charUuid).toLowerCase();
              const cListeners = new Set();
              const ch = {
                uuid: cId, value: null,
                addEventListener: (t, fn) => { if (t === 'characteristicvaluechanged') cListeners.add(fn); },
                removeEventListener: (t, fn) => { if (t === 'characteristicvaluechanged') cListeners.delete(fn); },
                startNotifications: async () => {
                  await BleClient.startNotifications(d.deviceId, sId, cId, (dv) => {
                    ch.value = dv; handleRxChunk(dv);
                    const ev = { target: ch, currentTarget: ch };
                    cListeners.forEach(fn => { try { fn(ev); } catch (e) {} });
                    if (typeof ch.oncharacteristicvaluechanged === 'function') try { ch.oncharacteristicvaluechanged(ev); } catch (e) {}
                  });
                  return ch;
                },
                stopNotifications: async () => { await BleClient.stopNotifications(d.deviceId, sId, cId); return ch; },
                writeValueWithoutResponse: async (data) => { activeSvcId = sId; activeWriteCharId = cId; await writeChunked(async (c) => { try { await BleClient.writeWithoutResponse(d.deviceId, sId, cId, c); } catch (e) { await BleClient.write(d.deviceId, sId, cId, c); } }, data); },
                writeValueWithResponse: async (data) => { activeSvcId = sId; activeWriteCharId = cId; await writeChunked(c => BleClient.write(d.deviceId, sId, cId, c), data); },
                writeValue: async (data) => { activeSvcId = sId; activeWriteCharId = cId; await writeChunked(c => BleClient.write(d.deviceId, sId, cId, c), data); },
                readValue: async () => { const dv = await BleClient.read(d.deviceId, sId, cId); ch.value = dv; return dv; }
              };
              return ch;
            }
          };
        }
      };

      device = { id: d.deviceId, name: d.name || 'BBC micro:bit', gatt, addEventListener: (t, fn) => { if (t === 'gattserverdisconnected') devListeners.add(fn); }, removeEventListener: (t, fn) => { if (t === 'gattserverdisconnected') devListeners.delete(fn); } };
      gatt.device = device;
      return device;
    }
  };
  Object.defineProperty(navigator, 'bluetooth', { value: blePolyfill, configurable: true, writable: true });
}
// END CAP-BLE
