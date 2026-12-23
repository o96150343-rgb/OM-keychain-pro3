// CAP-BLE PART 1/4 (V11.7 FINAL — LIVE 5x5 SHADE + TEMP/STEPS + 3xA SILENT + 120FPS MPU)
import { Capacitor, registerPlugin } from '@capacitor/core';
import { BleClient } from '@capacitor-community/bluetooth-le';

const IS_NATIVE = Capacitor.isNativePlatform();
const ChaosBg = registerPlugin('ChaosBg');
const UART_SVC = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
const UART_RX = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';
const td = new TextDecoder(), te = new TextEncoder();

let activeDevId = null, activeSvcId = UART_SVC, activeWriteCharId = UART_RX;
let bleConnected = false, manualDisc = false, bleWriting = false;
let lastRealRxAt = 0, lastTxAt = 0, lastPingTxAt = 0, lastShadeAt = 0, activeRxEmit = null;
let callBuzzed = false, callActiveJs = false;
let shadeTheft = false, shadeDisp = true, liveFps = 120, lastRssi = null, lastZone = 'READY';
let lastTemp = null, lastSteps = 0, curIconIdx = 0, animFrame = 0, customMask = -1, activeMask = 11533764;
let bleTxQueue = Promise.resolve(), mapClearTmr = 0, reconnWatchTmr = 0, reconnWatchTries = 0, keepAliveTmr = 0, shadeAnimTmr = 0;
let savedMode = 0, savedThresh = '';

const F0 = [11533764,359903,412889,4539716,33080895,5214545,29332475,15557518,15400949,15400394,328238,33391150,17857602,18154485,885184,27071321,4681156,11184810,13516224,21658462,26061248,490816,25436618,18415044,4329924,15700620,4685258,3276778,4553728,35464,4396956,141440,4664298,11205969,29196753,4347332,32537631,4357252,2242696,15259182,17043521,15728064,13394700,22348117,17180,15255086,32837983,9314375,18732593,4543812,30044389,4684932,22740420,11524074,18312657,6584614,25952355,15398446,18405233,4675012,15022222,21255237,33084991,22369631,10486318,10486318,10518062,33391150,10486225,10553809,18153937,10490180,10486752,10489924,28311998,10517698,33226431,33395246,29196846,4674692,4347332,4488452,4291652,15832336,32264257,17044591,1135390,15238732,18157905,35464,18157905,4329476,15239300,4357252,31744,8796552,29224827,33554431,4420804];
const F1 = [342144,11516448,222611,141440,469440,22483274,10949066,15597518,15400938,15717824,10490180,328238,328021,328145,328672,26055544,141440,22369621,6789568,5422447,12920902,491040,12859722,22722692,18157905,15700908,2588106,29342158,17584735,18157905,7510012,22506965,4681173,22380074,885728,4674692,1016800,18157905,8534146,4543812,1118480,4685252,13429548,11178666,17593311,15728622,32969055,2328860,15269425,11184810,7511956,4357572,11206084,11530218,11188906,12664396,3244824,15392302,18732593,28873275,15382677,5330196,15255086,32855381,10503726,8487470,10518510,32834094,10500640,10756561,18168352,10627200,10486208,8589380,28311680,10517892,33095679,33198638,11371054,4657280,153028,8945160,2161698,7443712,30167104,267367,86812,13189678,4685252,1134848,10627072,4329472,15243392,145536,14336,17593104,10824010,33080895,6477990];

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
const isOn = (id) => { const e = document.getElementById(id); return !!(e && (e.classList.contains('on') || e.classList.contains('red-on'))); };

function hex25ToMask(h) {
  let m = 0;
  for (let i = 0; i < 25 && i < h.length; i++) {
    const c = h.charCodeAt(i);
    if (c !== 48 && c > 32) m |= (1 << (24 - i));
  }
  return m;
}

function muteInAppWebSiren() {
  try {
    const sw = document.getElementById('swPhSiren');
    if (sw && (sw.classList.contains('red-on') || sw.classList.contains('on'))) sw.click();
  } catch (e) {}
}

function syncShade(customLine, force = false) {
  if (!IS_NATIVE) return;
  if (!bleConnected && !customLine) return;
  const nw = Date.now();
  if (!force && !customLine && (nw - lastShadeAt < 950)) return;
  lastShadeAt = nw;
  const sig = typeof lastRssi === 'number' ? `${lastRssi} dBm (${lastZone})` : 'LINK READY';
  const instOn = isOn('swInst');
  const sensShort = (instOn && lastTemp !== null) ? ` · ${lastTemp}°C · ${lastSteps} ST` : ` · ${liveFps} FPS`;
  const line1 = customLine || `${sig}${sensShort}`;
  const sensRow = (instOn && lastTemp !== null) ? `\nSENSOR ▸ TEMP ${lastTemp}°C   |   STEPS ${lastSteps}` : '';
  const big = `SIGNAL ▸ ${bleConnected ? sig : 'RECONNECTING'}${sensRow}\nGUARD  ▸ ${shadeTheft ? 'ARMED' : 'DISARMED'}   |   LED ▸ ${shadeDisp ? 'ON' : 'OFF'}\nALERTS ▸ ${prefs.enabled ? 'CALLS · WA · MAPS READY' : 'PAUSED'}`;
  const m = !shadeDisp ? 0 : (customMask >= 0 ? customMask : activeMask);
  ChaosBg.updateShade({ line1, big, theft: shadeTheft, disp: shadeDisp, mask: m }).catch(() => {});
}

function enqueueBle(task) {
  const run = bleTxQueue.then(async () => {
    bleWriting = true;
    try { return await task(); }
    finally { bleWriting = false; lastTxAt = Date.now(); }
  });
  bleTxQueue = run.catch(() => {});
  return run;
}

function queueUartLine(line, waitAfter = 120) {
  if (!bleConnected || !activeDevId) return;
  const raw = te.encode(line.endsWith('\n') ? line : (line + '\n'));
  enqueueBle(async () => {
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
  if (ICONS[iconKey]) { customMask = hex25ToMask(ICONS[iconKey]); queueUartLine('E:' + ICONS[iconKey], 850); syncShade(null, true); }
  queueUartLine('G:' + textLine, 160);
  setTimeout(() => { customMask = -1; }, 4500);
}

function restoreActiveSensors() {
  if (!bleConnected) return;
  const cmds = [];
  if (isOn('swLight')) cmds.push('Y:1');
  if (isOn('swMic')) cmds.push('1:1');
  if (isOn('swCompass')) cmds.push('I:1');
  if (isOn('swInst')) cmds.push('L:2');
  else if (isOn('swLive2s')) cmds.push('L:1');
  if (isOn('sw3d')) cmds.push('3:1');
  if (isOn('rtTheft')) cmds.push('G:1');
  if (isOn('rtClap')) cmds.push('N:1');
  if (isOn('rtEco')) cmds.push('J:1');
  if (isOn('rtSnd')) cmds.push('C:1');
  if (!isOn('rtFlip') && document.getElementById('rtFlip')) cmds.push('O:0');
  if (!isOn('rtDisp') && document.getElementById('rtDisp')) cmds.push('D:0');
  if (isOn('rtShut')) cmds.push('H:1');
  if (savedThresh) cmds.push('U:' + savedThresh);
  if (savedMode > 0 && !isOn('rtTheft') && !isOn('rtClap')) cmds.push('M:' + savedMode);
  cmds.push('S');
  cmds.forEach(c => queueUartLine(c, 110));
  const lg = document.getElementById('chLog');
  if (lg && cmds.length > 1) lg.textContent = `Synced ${cmds.length - 1} active sensors/modes`;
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
// CAP-BLE PART 2/4 (V11.7 MASTER SENSOR SWITCH + 3D LOCK CSS + HUB + OVERLAY)
let refreshHubStatus = () => {};

if (IS_NATIVE) {
  let fFrames = 0, fLast = performance.now(), sensBusy = false;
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

  function updateMasterSensUI() {
    const ids = ['swLight', 'swMic', 'swCompass', 'sw3d'];
    let onCnt = 0;
    ids.forEach(id => { if (isOn(id)) onCnt++; });
    const inst = isOn('swInst'), live = isOn('swLive2s');
    const st = document.getElementById('chSensStat');
    if (st) st.textContent = `${onCnt}/4 ON · ${inst ? 'INSTANT' : (live ? 'LIVE 2S' : 'MANUAL')}`;
    const q3 = document.getElementById('ch3dQ');
    if (q3) {
      const m3 = isOn('sw3d');
      q3.classList.toggle('on', m3);
      q3.textContent = m3 ? '3D MPU: ON' : '3D MPU: OFF';
    }
    if (bleConnected) syncShade(null, true);
  }

  async function setAllSensors(turnOn) {
    if (sensBusy) return;
    sensBusy = true;
    const targets = turnOn
      ? ['swLight', 'swMic', 'swCompass', 'swInst']
      : ['swInst', 'swLive2s', 'swLight', 'swMic', 'swCompass', 'sw3d'];
    try {
      for (const id of targets) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (isOn(id) !== turnOn) {
          el.click();
          await sleep(120);
        }
      }
      if (turnOn) {
        await sleep(120);
        const ro = document.getElementById('btnReadOnce');
        if (ro) ro.click();
      }
    } finally {
      sensBusy = false;
      updateMasterSensUI();
    }
  }

  const injectUI = () => {
    if (!document.getElementById('chaos-perf-css')) {
      const st = document.createElement('style');
      st.id = 'chaos-perf-css';
      st.textContent = `
        *,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
        .chaos-mpu-lock{transform:var(--chaos-mpu-tf)!important;will-change:transform!important;transition:none!important}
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
        .ch-bt.amb{background:#d97706;border-color:#d97706;grid-column:span 2}
        .ch-bt.red{background:#ff2d55;border-color:#ff2d55}
        .ch-lg{margin-top:8px;font:11px/1.3 monospace;color:#94a3b8;word-break:break-word}`;
      (document.head || document.documentElement).appendChild(st);
    }

    const sPane = document.getElementById('pane-sensors');
    if (sPane && !document.getElementById('chSensCard')) {
      const sc = document.createElement('div');
      sc.id = 'chSensCard';
      sc.className = 'card';
      sc.innerHTML = `
        <div class="card-hdr">
          <span class="card-ttl">Master Sensor Switch</span>
          <span id="chSensStat" class="st-pill">0/4 ON · MANUAL</span>
        </div>
        <div class="grid-2">
          <button id="chAllOn" class="btn sm pri" type="button">All Sensors ON</button>
          <button id="chAllOff" class="btn sm red" type="button">All Sensors OFF</button>
          <button id="chInstNow" class="btn sm" type="button">Instant Read</button>
          <button id="ch3dQ" class="btn sm" type="button">3D MPU: OFF</button>
        </div>`;
      sPane.prepend(sc);
      document.getElementById('chAllOn').addEventListener('click', () => setAllSensors(true));
      document.getElementById('chAllOff').addEventListener('click', () => setAllSensors(false));
      document.getElementById('chInstNow').addEventListener('click', () => {
        const ro = document.getElementById('btnReadOnce');
        if (ro) ro.click();
        else queueUartLine('S', 60);
      });
      document.getElementById('ch3dQ').addEventListener('click', () => {
        const s3 = document.getElementById('sw3d');
        if (s3) s3.click();
        setTimeout(updateMasterSensUI, 40);
      });
      sPane.addEventListener('click', () => setTimeout(updateMasterSensUI, 60));
      const s3El = document.getElementById('sw3d');
      if (s3El) s3El.addEventListener('click', () => setTimeout(updateMasterSensUI, 60));
      updateMasterSensUI();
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
        <label class="ch-rw"><span>Pocket Remote (Media/Find)</span><input type="checkbox" id="chRem"></label>
        <label class="ch-rw"><span>Fast 1-Tap Reconnect</span><input type="checkbox" id="chFast"></label>
        <div class="ch-gd">
          <button type="button" class="ch-bt grn" id="chAllPerm">Grant All Permissions (Cam/BT/Call)</button>
          <button type="button" class="ch-bt amb" id="chOverlay">Allow Popup Over Other Apps</button>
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
          savePrefs(); refreshHubStatus(); syncShade(null, true);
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
      document.getElementById('chOverlay').addEventListener('click', () => {
        ChaosBg.requestOverlayPerm()
          .then(r => setLog(r && r.granted ? 'Overlay popup permission already ACTIVE!' : 'Turn ON Display over other apps for CHAOS v11'))
          .catch(e => setLog('Overlay err: ' + (e && e.message ? e.message : e)));
      });
      document.getElementById('chNotif').addEventListener('click', () => ChaosBg.openNotifAccess().catch(e => setLog('Notif err: ' + (e && e.message ? e.message : e))));
      document.getElementById('chAppSet').addEventListener('click', () => ChaosBg.openAppSettings().catch(e => setLog('Settings err: ' + (e && e.message ? e.message : e))));
      document.getElementById('chStopAl').addEventListener('click', () => { ChaosBg.findPhone({ on: false }).catch(() => {}); muteInAppWebSiren(); });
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
// CAP-BLE PART 3/4 (V11.7 CUSTOM ALARMS + 3xA SILENT + SMOOTH 3D MPU + LIVE 5x5 SHADE)
let handleRxChunk = () => {}, stopMpu = () => {}, startShadeAnim = () => {}, stopShadeAnim = () => {};

if (IS_NATIVE) {
  function disarmInAppAll() {
    try {
      const b = document.getElementById('btnDisarmAll');
      if (b) b.click();
      muteInAppWebSiren();
    } catch (e) {}
  }

  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target.closest('#btnDisarmAll,#rtDisarm,#btnStopSiren') : null;
    if (t) ChaosBg.findPhone({ on: false }).catch(() => {});
  }, true);

  startShadeAnim = () => {
    clearInterval(shadeAnimTmr);
    shadeAnimTmr = setInterval(() => {
      if (!bleConnected || !shadeDisp || customMask >= 0) return;
      animFrame = 1 - animFrame;
      activeMask = animFrame ? F1[curIconIdx] : F0[curIconIdx];
      syncShade();
    }, 1500);
  };
  stopShadeAnim = () => { clearInterval(shadeAnimTmr); };

  ChaosBg.addListener('chaosAlert', (ev) => {
    if (!ev) return;
    const log = document.getElementById('chLog');
    if (ev.type === 'shade') {
      if (ev.phase === 'stop_phone') {
        ChaosBg.findPhone({ on: false }).catch(() => {});
        muteInAppWebSiren();
        const dis = document.getElementById('btnDismissModal');
        const mod = document.getElementById('alertModal');
        if (dis && mod && mod.classList.contains('show')) dis.click();
        if (log) log.textContent = 'Phone alarms silenced';
        return;
      }
      if (ev.phase === 'disarm') {
        shadeTheft = false;
        ChaosBg.findPhone({ on: false }).catch(() => {});
        disarmInAppAll();
        if (bleConnected) { queueUartLine('X:0', 80); queueUartLine('P:0', 80); }
        syncShade(null, true);
        if (log) log.textContent = 'Disarmed Phone, App & micro:bit';
        return;
      }
      if (!bleConnected) return;
      if (ev.phase === 'disp') { shadeDisp = !shadeDisp; queueUartLine(shadeDisp ? 'D:1' : 'D:0', 80); syncShade(null, true); }
      else if (ev.phase === 'theft') {
        shadeTheft = !shadeTheft;
        queueUartLine(shadeTheft ? 'G:1' : 'G:0', 80);
        if (!shadeTheft) { ChaosBg.findPhone({ on: false }).catch(() => {}); muteInAppWebSiren(); }
        syncShade(null, true);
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
      customMask = hex25ToMask(ICONS[ev.title]); syncShade(null, true);
      queueUartLine('E:' + ICONS[ev.title], 80);
      clearTimeout(mapClearTmr);
      mapClearTmr = setTimeout(() => { customMask = -1; if (bleConnected) { queueUartLine('E:0', 80); syncShade(null, true); } }, 5500);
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

  stopMpu = () => {
    mpuActive = false;
    const pcb = findPcb3d();
    if (pcb) pcb.classList.remove('chaos-mpu-lock');
  };

  function tickMpu(ts) {
    if (!mpuActive) { rafId = 0; lastMpuTs = 0; return; }
    const dt = lastMpuTs ? Math.min(0.05, (ts - lastMpuTs) / 1000) : 0.0083;
    lastMpuTs = ts;
    const k = 1 - Math.exp(-dt * 22);
    cPitch += (tPitch - cPitch) * k;
    cRoll += (((tRoll - cRoll + 540) % 360) - 180) * k;
    cYaw += (((tYaw - cYaw + 540) % 360) - 180) * k;
    const pcb = findPcb3d();
    if (pcb) {
      pcb.classList.add('chaos-mpu-lock');
      pcb.style.setProperty('--chaos-mpu-tf', `perspective(750px) rotateX(${(-cPitch).toFixed(1)}deg) rotateY(${cRoll.toFixed(1)}deg) rotateZ(${(-cYaw).toFixed(1)}deg)`);
      let hud = document.getElementById('chaosYawHud');
      if (!hud) { const host = pcb.closest('.card, section') || (pcb.parentElement && pcb.parentElement.parentElement); if (host) { hud = document.createElement('div'); hud.id = 'chaosYawHud'; host.appendChild(hud); } }
      if (hud) hud.textContent = `P: ${Math.round(cPitch)}° · R: ${Math.round(cRoll)}° · YAW: ${Math.round(rawYaw)}° · ${liveFps}FPS`;
    }
    rafId = requestAnimationFrame(tickMpu);
  }

  handleRxChunk = (dv) => {
    try {
      lastRealRxAt = Date.now();
      rxBuf += td.decode(new Uint8Array(dv.buffer, dv.byteOffset, dv.byteLength));
      const lines = rxBuf.split(/\r?\n/); rxBuf = lines.pop() || '';
      for (const rawLn of lines) {
        const ln = rawLn.trim();
        if (ln === 'DISARMED') {
          shadeTheft = false;
          ChaosBg.findPhone({ on: false }).catch(() => {});
          muteInAppWebSiren();
          syncShade(null, true);
          const lg = document.getElementById('chLog');
          if (lg) lg.textContent = 'Disarmed from micro:bit (A+B ×2)';
        } else if (ln === 'ACT:SILENT') {
          ChaosBg.toggleSilent().then((r) => {
            const lbl = (r && r.label) ? r.label : 'SILENT TOGGLED';
            queueUartLine('G:' + cleanBitText(lbl, 18), 140);
            const lg = document.getElementById('chLog');
            if (lg) lg.textContent = `3×A Phone Mode: ${lbl}`;
            syncShade(`PHONE MODE: ${lbl}`, true);
          }).catch(() => {});
        } else if (ln === 'FIND:PHONE') {
          ChaosBg.findPhone({ on: true, torch: true, alarm: true, vibrate: true, theft: false, mode: 'find' }).catch(() => {});
          ChaosBg.updateShade({ line1: 'FIND MY PHONE ACTIVE!', big: "HEY' OM CAN YOU FIND THE PHONE\nTAP STOP PHONE OR DISARM BOTH", theft: shadeTheft, disp: shadeDisp, mask: activeMask }).catch(() => {});
          const lg = document.getElementById('chLog');
          if (lg) lg.textContent = 'Find My Phone triggered (6s B hold)';
        } else if (ln === 'ALM:THEFT' || ln === 'ALERT:TOUCH!') {
          const why = ln === 'ALERT:TOUCH!' ? 'TOUCH' : 'MOTION';
          ChaosBg.findPhone({ on: true, torch: true, alarm: true, vibrate: true, theft: true, mode: 'theft' }).catch(() => {});
          setTimeout(muteInAppWebSiren, 120);
          setTimeout(muteInAppWebSiren, 450);
          ChaosBg.updateShade({ line1: `THEFT ALERT (${why})!`, big: "HEY' OM SOMEONE TRY TO THEFT YOUR THINGS\nDOUBLE-TAP A+B OR TAP DISARM BOTH", theft: true, disp: shadeDisp, mask: activeMask }).catch(() => {});
          const lg = document.getElementById('chLog');
          if (lg) lg.textContent = `Anti-Theft (${why}) — Alarm Active`;
        } else if (ln === 'ALM:CLAP') {
          ChaosBg.findPhone({ on: true, torch: true, alarm: true, vibrate: true, theft: true, mode: 'clap' }).catch(() => {});
          setTimeout(muteInAppWebSiren, 120);
          setTimeout(muteInAppWebSiren, 450);
          ChaosBg.updateShade({ line1: 'CLAP FINDER ALERT!', big: "HEY' OM SOMEONE MAKE VERY HIGH NOISE\nDOUBLE-TAP A+B OR TAP DISARM BOTH", theft: true, disp: shadeDisp, mask: activeMask }).catch(() => {});
          const lg = document.getElementById('chLog');
          if (lg) lg.textContent = 'Clap Finder — Alarm Active';
        } else if (ln.startsWith('CUR:')) {
          const idx = parseInt(ln.slice(4), 10) - 1;
          if (!Number.isNaN(idx) && idx >= 0 && idx < F0.length) {
            curIconIdx = idx; customMask = -1; animFrame = 0; activeMask = F0[idx];
            syncShade();
          }
        } else if (ln.startsWith('S:')) {
          const ps = ln.slice(2).split(',');
          if (ps.length >= 4) {
            const tv = parseInt(ps[0], 10), sv = parseInt(ps[3], 10);
            if (!Number.isNaN(tv)) lastTemp = tv;
            if (!Number.isNaN(sv)) lastSteps = sv;
            if (isOn('swInst')) syncShade();
          }
        } else if (ln === 'BTN:A') {
          if (callActiveJs) ChaosBg.mediaKey({ action: 'mute' }).catch(() => {});
          else if (prefs.remote) ChaosBg.mediaKey({ action: 'play' }).catch(() => {});
        } else if (ln === 'BTN:B' && prefs.remote) {
          ChaosBg.mediaKey({ action: 'next' }).catch(() => {});
        } else if (ln === 'BTN:L' && prefs.remote) {
          ChaosBg.findPhone({ on: true, torch: true, alarm: true, vibrate: true, theft: false, mode: 'find' }).catch(() => {});
        } else if (ln.startsWith('3:')) {
          const ps = ln.slice(2).split(',').map(Number);
          if (ps.length >= 3 && !Number.isNaN(ps[0])) {
            const np = Math.atan2(ps[1], Math.sqrt(ps[0] * ps[0] + ps[2] * ps[2])) * 57.2958;
            const nr = Math.atan2(ps[0], -ps[2]) * 57.2958;
            if (Math.abs(np - tPitch) > 0.5) tPitch = np;
            if (Math.abs(((nr - tRoll + 540) % 360) - 180) > 0.5) tRoll = nr;
            if (ps.length >= 4 && !Number.isNaN(ps[3]) && ps[3] >= 0) { rawYaw = ps[3] % 360; tYaw = rawYaw; }
            if (!mpuActive) { mpuActive = true; if (!rafId) rafId = requestAnimationFrame(tickMpu); }
          }
        }
      }
    } catch (e) {}
  };
}
// CAP-BLE PART 4/4 (V11.7 SERIALIZED GATT + KEEP-ALIVE + RECONNECT RESTORE)
if (IS_NATIVE && !navigator.bluetooth) {
  let inited = false, askedBat = false, rssiTmr = 0, hasConnectedOnce = false;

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
    let cmd = '';
    try {
      cmd = td.decode(u8).trim().toUpperCase();
      if (cmd === '3:0') stopMpu();
      else if (cmd === 'G:1') { shadeTheft = true; syncShade(null, true); }
      else if (cmd === 'G:0') { shadeTheft = false; ChaosBg.findPhone({ on: false }).catch(() => {}); syncShade(null, true); }
      else if (cmd === 'P:0' || cmd === 'X' || cmd === 'X:0') { ChaosBg.findPhone({ on: false }).catch(() => {}); }
      else if (cmd === 'D:0') { shadeDisp = false; syncShade(null, true); }
      else if (cmd === 'D:1') { shadeDisp = true; syncShade(null, true); }
      else if (cmd === 'E:0') { customMask = -1; syncShade(null, true); }
      else if (cmd.startsWith('E:') && cmd.length >= 27) { customMask = hex25ToMask(cmd.slice(2)); syncShade(); }
      else if (cmd.startsWith('A:')) { const av = parseInt(cmd.slice(2), 10); if (av >= 1 && av <= F0.length) { curIconIdx = av - 1; customMask = -1; activeMask = F0[curIconIdx]; syncShade(); } }
      else if (cmd.startsWith('M:')) { const mv = parseInt(cmd.slice(2), 10); if (!Number.isNaN(mv)) savedMode = mv; }
      else if (cmd.startsWith('U:')) { savedThresh = cmd.slice(2); }
    } catch (e) {}

    if (cmd === 'K') {
      const nowTs = Date.now();
      if (nowTs - lastPingTxAt < 950) {
        if (bleConnected && activeRxEmit && (nowTs - lastRealRxAt < 3500)) {
          setTimeout(() => { if (bleConnected && activeRxEmit && (Date.now() - lastRealRxAt < 3500)) activeRxEmit(new DataView(te.encode('K:1\n').buffer)); }, 90);
        }
        return;
      }
      lastPingTxAt = nowTs;
      if (bleConnected && activeRxEmit && (nowTs - lastRealRxAt < 3500)) {
        const sentAt = nowTs;
        setTimeout(() => {
          if (bleConnected && activeRxEmit && lastRealRxAt < sentAt && (Date.now() - lastRealRxAt < 3500)) {
            activeRxEmit(new DataView(te.encode('K:1\n').buffer));
          }
        }, 260);
      }
    }

    await enqueueBle(async () => {
      if (!bleConnected) return;
      for (let i = 0; i < u8.length; i += 20) {
        await fn(new DataView(u8.slice(i, i + 20).buffer));
        if (i + 20 < u8.length) await sleep(30);
      }
    });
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
      if (!bleConnected || activeDevId !== devId || bleWriting) return;
      const rssi = await BleClient.readRssi(devId).catch(() => null);
      if (typeof rssi === 'number') {
        lastRssi = rssi;
        lastZone = rssi > -62 ? 'CLOSE' : (rssi > -78 ? 'NEAR' : 'FAR');
        const rd = document.getElementById('chRadar');
        if (rd) rd.textContent = `${liveFps} FPS · Radar: ${rssi} dBm (${lastZone})`;
        syncShade();
      }
    }, 5500);
  }

  function startKeepAlive() {
    clearInterval(keepAliveTmr);
    keepAliveTmr = setInterval(() => {
      if (!bleConnected || bleWriting) return;
      const nw = Date.now();
      if (nw - lastTxAt > 8500 && nw - lastRealRxAt > 8500) queueUartLine('K', 60);
    }, 9000);
  }

  function startReconnWatch() {
    clearInterval(reconnWatchTmr);
    reconnWatchTries = 0;
    reconnWatchTmr = setInterval(() => {
      if (bleConnected || manualDisc) { clearInterval(reconnWatchTmr); return; }
      reconnWatchTries++;
      if (reconnWatchTries > 18) { clearInterval(reconnWatchTmr); ChaosBg.stop().catch(() => {}); return; }
      const b = document.getElementById('btnForceReconn');
      if (b && reconnWatchTries >= 2) b.click();
    }, 10000);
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
        gatt.connected = false; bleConnected = false; activeDevId = null; activeRxEmit = null;
        callBuzzed = false; callActiveJs = false; lastRssi = null;
        clearInterval(rssiTmr); clearInterval(keepAliveTmr); stopShadeAnim(); stopMpu(); saveLastGps();
        if (manualDisc) { clearInterval(reconnWatchTmr); ChaosBg.stop().catch(() => {}); }
        else { syncShade('LINK DROPPED · RECONNECTING...', true); startReconnWatch(); }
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
          manualDisc = false; clearInterval(reconnWatchTmr);
          if (!preConnected) {
            if (hasConnectedOnce) { await BleClient.disconnect(d.deviceId).catch(() => {}); await sleep(220); }
            await BleClient.connect(d.deviceId, () => fireDisc(), { timeout: 6000 });
          }
          preConnected = false; hasConnectedOnce = true;
          gatt.connected = true; bleConnected = true; activeDevId = d.deviceId;
          lastRealRxAt = Date.now(); lastTxAt = Date.now();
          if (typeof BleClient.requestConnectionPriority === 'function') BleClient.requestConnectionPriority(d.deviceId, 0).catch(() => {});
          ChaosBg.start().catch(() => {}); startRadar(d.deviceId); startKeepAlive(); startShadeAnim();
          setTimeout(() => syncShade(null, true), 500);
          if (!askedBat) { askedBat = true; ChaosBg.requestBattery().catch(() => {}); }
          return gatt;
        },
        disconnect: () => {
          manualDisc = true; clearInterval(reconnWatchTmr); clearInterval(rssiTmr); clearInterval(keepAliveTmr); stopShadeAnim();
          bleConnected = false; activeDevId = null; activeRxEmit = null; lastRssi = null; stopMpu();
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
                  const emitToApp = (dv) => {
                    ch.value = dv;
                    const ev = { target: ch, currentTarget: ch };
                    cListeners.forEach(fn => { try { fn(ev); } catch (e) {} });
                    if (typeof ch.oncharacteristicvaluechanged === 'function') try { ch.oncharacteristicvaluechanged(ev); } catch (e) {}
                  };
                  activeRxEmit = emitToApp;
                  await BleClient.startNotifications(d.deviceId, sId, cId, (dv) => {
                    handleRxChunk(dv);
                    emitToApp(dv);
                  });
                  setTimeout(restoreActiveSensors, 950);
                  return ch;
                },
                stopNotifications: async () => { activeRxEmit = null; await BleClient.stopNotifications(d.deviceId, sId, cId); return ch; },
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
