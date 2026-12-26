// CAP-BLE PART 1/3 (V12.0 — TRUE NATIVE JAVA BLE ENGINE FOR OPS BIT CHAIN)
import { Capacitor, registerPlugin } from '@capacitor/core';
import { BleClient } from '@capacitor-community/bluetooth-le';

const IS_NATIVE = Capacitor.isNativePlatform();
const ChaosBg = registerPlugin('ChaosBg');
const td = new TextDecoder(), te = new TextEncoder();

let bleConnected = false, manualDisc = false, recActive = false, liveFps = 120;
let lastRealRxAt = 0, lastPingTxAt = 0, activeRxEmit = null;
let savedMode = 0, savedThresh = '';

const ICONS = {
  wa: '0FFF0F000FF0F0F0FFF0F0000'
};

const PREF_KEY = 'chaos_v11_pro_prefs', DEV_KEY = 'chaos_v11_last_dev', GPS_KEY = 'chaos_v11_last_gps';
let prefs = { enabled: true, calls: true, callBuzz: true, wa: true, sms: true, other: false, maps: true, bat: true, remote: false, fastConn: true };
try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') }; } catch (e) {}
const savePrefs = () => {
  try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {}
  if (IS_NATIVE) ChaosBg.syncPrefs(prefs).catch(() => {});
};
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const isOn = (id) => { const e = document.getElementById(id); return !!(e && (e.classList.contains('on') || e.classList.contains('red-on'))); };

function muteInAppWebSiren() {
  try {
    const sw = document.getElementById('swPhSiren');
    if (sw && (sw.classList.contains('red-on') || sw.classList.contains('on'))) sw.click();
  } catch (e) {}
}

function sendNativeLine(line) {
  if (!IS_NATIVE || !bleConnected) return;
  ChaosBg.nativeWrite({ text: line }).catch(() => {});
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
  if (recActive) cmds.push('4:1');
  if (savedThresh) cmds.push('U:' + savedThresh);
  if (savedMode > 0 && !isOn('rtTheft') && !isOn('rtClap')) cmds.push('M:' + savedMode);
  cmds.push('S');
  cmds.forEach((c, idx) => setTimeout(() => sendNativeLine(c), idx * 95));
  const lg = document.getElementById('chLog');
  if (lg && cmds.length > 1) lg.textContent = `Native BLE synced ${cmds.length - 1} active modes`;
}

if (IS_NATIVE) {
  ChaosBg.syncPrefs(prefs).catch(() => {});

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
// CAP-BLE PART 2/3 (V12.0 — OPS BIT CHAIN 120Hz HUB + MASTER SENSOR SWITCH)
let refreshHubStatus = () => {};

if (IS_NATIVE) {
  let fFrames = 0, fLast = performance.now(), sensBusy = false;
  function fpsLoop(ts) {
    if (!document.hidden) {
      fFrames++;
      if (ts - fLast >= 1000) {
        liveFps = Math.round((fFrames * 1000) / (ts - fLast));
        fFrames = 0; fLast = ts;
        const rd = document.getElementById('chRadar');
        if (rd && !bleConnected) rd.textContent = `Native Engine: ${liveFps} FPS · Disconnected`;
      }
    } else {
      fFrames = 0; fLast = ts;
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
        .ch-bt.vio{background:#7c3aed;border-color:#7c3aed}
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
        else sendNativeLine('S');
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
        <div class="ch-hd"><b>OPS bit chain · V12 NATIVE</b><button type="button" class="ch-cl" id="chClose">Done</button></div>
        <div class="ch-st" id="chStat">Checking permissions...</div>
        <div class="ch-st" id="chRadar">Native Engine: 120 FPS · Disconnected</div>
        <label class="ch-rw"><span>Alerts Master Switch</span><input type="checkbox" id="chEn"></label>
        <label class="ch-rw"><span>Incoming Calls + Buzzer</span><input type="checkbox" id="chCalls"></label>
        <label class="ch-rw"><span>WhatsApp & SMS Icons</span><input type="checkbox" id="chWa"></label>
        <label class="ch-rw"><span>Google Maps Turn Arrows</span><input type="checkbox" id="chMaps"></label>
        <label class="ch-rw"><span>Phone Battery 100% / 15%</span><input type="checkbox" id="chBat"></label>
        <label class="ch-rw"><span>Pocket Remote (Media/Find)</span><input type="checkbox" id="chRem"></label>
        <label class="ch-rw"><span>Fast 1-Tap Reconnect</span><input type="checkbox" id="chFast"></label>
        <div class="ch-gd">
          <button type="button" class="ch-bt grn" id="chAllPerm">Grant All Permissions (Cam/Mic/BT/GPS)</button>
          <button type="button" class="ch-bt amb" id="chOverlay">Allow Popup Over Other Apps</button>
          <button type="button" class="ch-bt pri" id="chNotif">Enable Notification Access</button>
          <button type="button" class="ch-bt vio" id="chDndPerm">Allow DND Access</button>
          <button type="button" class="ch-bt vio" id="chAccPerm">Screenshot Access</button>
          <button type="button" class="ch-bt" id="chAppSet">Open App Settings</button>
          <button type="button" class="ch-bt" id="chPin">Last Seen Map</button>
          <button type="button" class="ch-bt" id="chTest">Test Alert</button>
          <button type="button" class="ch-bt red" id="chStopAl">Stop Alarm / Rec</button>
          <button type="button" class="ch-bt" id="chForget" style="grid-column:span 2">Forget Saved micro:bit</button>
        </div>
        <div class="ch-lg" id="chLog">24/7 Native Java BLE · A: 1×Next · 3×Silent · 4×Snap · 5×DND · 6s Rec</div>
      </div>`;
      document.body.appendChild(modal);

      [['chEn','enabled'],['chCalls','calls'],['chWa','wa'],['chMaps','maps'],['chBat','bat'],['chRem','remote'],['chFast','fastConn']].forEach(([id, k]) => {
        const el = document.getElementById(id);
        el.checked = !!prefs[k];
        el.addEventListener('change', (e) => {
          prefs[k] = !!e.target.checked;
          if (k === 'wa') prefs.sms = prefs.wa;
          if (k === 'calls') prefs.callBuzz = prefs.calls;
          savePrefs(); refreshHubStatus();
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
          .then(r => setLog(r && r.granted ? 'Overlay popup permission already ACTIVE!' : 'Turn ON Display over other apps for OPS bit chain'))
          .catch(e => setLog('Overlay err: ' + (e && e.message ? e.message : e)));
      });
      document.getElementById('chNotif').addEventListener('click', () => ChaosBg.openNotifAccess().catch(e => setLog('Notif err: ' + (e && e.message ? e.message : e))));
      document.getElementById('chDndPerm').addEventListener('click', () => ChaosBg.openDndSettings().catch(e => setLog('DND err: ' + (e && e.message ? e.message : e))));
      document.getElementById('chAccPerm').addEventListener('click', () => ChaosBg.openAccessSettings().catch(e => setLog('Access err: ' + (e && e.message ? e.message : e))));
      document.getElementById('chAppSet').addEventListener('click', () => ChaosBg.openAppSettings().catch(e => setLog('Settings err: ' + (e && e.message ? e.message : e))));
      document.getElementById('chStopAl').addEventListener('click', () => {
        ChaosBg.findPhone({ on: false }).catch(() => {});
        muteInAppWebSiren();
        ChaosBg.toggleRecord({ on: false }).then(() => {
          recActive = false;
          if (bleConnected) sendNativeLine('4:0');
          setLog('Alarm & Recording stopped.');
        }).catch(() => {});
      });
      document.getElementById('chForget').addEventListener('click', () => {
        localStorage.removeItem(DEV_KEY);
        ChaosBg.nativeDisconnect().catch(() => {});
        setLog('Saved micro:bit cleared.');
      });
      document.getElementById('chPin').addEventListener('click', async () => {
        try {
          let g = null;
          const ng = await ChaosBg.getLastGps().catch(() => null);
          if (ng && ng.ok && ng.lat && ng.lng) g = ng;
          else g = JSON.parse(localStorage.getItem(GPS_KEY) || 'null');
          if (g && g.lat && g.lng) {
            setLog(`Exact Pin: ${g.lat}, ${g.lng} (±${g.acc || '?'}m · ${g.t || ''})`);
            window.open(`https://maps.google.com/?q=${g.lat},${g.lng}`, '_blank');
          } else {
            setLog('No GPS fix saved yet — turn ON Location (GPS) outdoors.');
          }
        } catch (e) {}
      });
      document.getElementById('chTest').addEventListener('click', () => {
        if (!bleConnected) { setLog('Connect micro:bit first.'); return; }
        sendNativeLine('E:' + ICONS.wa);
        setTimeout(() => sendNativeLine('G:WA OPS BIT CHAIN OK'), 850);
        setLog('Sent native test icon + message');
      });
      refreshHubStatus();
    }
  };

  refreshHubStatus = async () => {
    const st = document.getElementById('chStat'), dot = document.getElementById('chaosHubDot');
    try {
      const [nRes, dRes, aRes] = await Promise.all([
        ChaosBg.isNotifEnabled().catch(() => ({ enabled: false })),
        ChaosBg.isDndPermEnabled().catch(() => ({ enabled: false })),
        ChaosBg.isAccessEnabled().catch(() => ({ enabled: false }))
      ]);
      const nOk = !!(nRes && nRes.enabled), dOk = !!(dRes && dRes.enabled), aOk = !!(aRes && aRes.enabled);
      if (st) {
        st.textContent = `Notif: ${nOk ? 'ON' : 'OFF'} · DND: ${dOk ? 'ON' : 'OFF'} · Screen: ${aOk ? 'ON' : 'OFF'}`;
        st.style.color = (nOk && dOk && aOk) ? '#26de81' : '#ffbe76';
      }
      if (dot) dot.style.background = (nOk && prefs.enabled) ? '#26de81' : '#ff2d55';
    } catch (e) {
      if (st) { st.textContent = 'Native error: ' + (e && e.message ? e.message : e); st.style.color = '#ff6b6b'; }
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectUI); else injectUI();
  window.addEventListener('focus', refreshHubStatus);
}
// CAP-BLE PART 3/3 (V12.0 — NATIVE BLE BRIDGE + 120FPS 3D MPU + WEB BLUETOOTH POLYFILL)
if (IS_NATIVE) {
  let tx3 = 0, ty3 = 0, tz3 = -1000, sx3 = 0, sy3 = 0, sz3 = -1000;
  let mpuActive = false, rafId = 0, lastMpuTs = 0;
  let activeDiscFn = null;

  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target.closest('#btnDisarmAll,#rtDisarm,#btnStopSiren') : null;
    if (t) ChaosBg.findPhone({ on: false }).catch(() => {});
  }, true);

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

  function stopMpu() {
    mpuActive = false;
    const pcb = findPcb3d();
    if (pcb) pcb.classList.remove('chaos-mpu-lock');
  }

  function tickMpu(ts) {
    if (!mpuActive) { rafId = 0; lastMpuTs = 0; return; }
    if (document.hidden) { lastMpuTs = ts; rafId = requestAnimationFrame(tickMpu); return; }
    const dt = lastMpuTs ? Math.min(0.05, (ts - lastMpuTs) / 1000) : 0.0083;
    lastMpuTs = ts;
    const k = 1 - Math.exp(-dt * 16);
    sx3 += (tx3 - sx3) * k;
    sy3 += (ty3 - sy3) * k;
    sz3 += (tz3 - sz3) * k;
    const pitch = Math.atan2(sy3, Math.sqrt(sx3 * sx3 + sz3 * sz3)) * 57.2958;
    const roll = Math.atan2(sx3, -sz3) * 57.2958;
    const pcb = findPcb3d();
    if (pcb) {
      pcb.classList.add('chaos-mpu-lock');
      pcb.style.setProperty('--chaos-mpu-tf', `perspective(760px) rotateX(${(-pitch).toFixed(1)}deg) rotateY(${roll.toFixed(1)}deg)`);
      let hud = document.getElementById('chaosYawHud');
      if (!hud) { const host = pcb.closest('.card, section') || (pcb.parentElement && pcb.parentElement.parentElement); if (host) { hud = document.createElement('div'); hud.id = 'chaosYawHud'; host.appendChild(hud); } }
      if (hud) hud.textContent = `P: ${Math.round(pitch)}° · R: ${Math.round(roll)}° · ${liveFps}FPS`;
    }
    rafId = requestAnimationFrame(tickMpu);
  }

  ChaosBg.addListener('bleRx', (ev) => {
    if (!ev || !ev.line) return;
    const ln = String(ev.line).trim();
    if (!ln) return;
    lastRealRxAt = Date.now();
    if (ln.startsWith('3:')) {
      const ps = ln.slice(2).split(',').map(Number);
      if (ps.length >= 3 && !Number.isNaN(ps[0])) {
        tx3 = ps[0]; ty3 = ps[1]; tz3 = ps[2];
        if (!mpuActive) {
          sx3 = tx3; sy3 = ty3; sz3 = tz3;
          mpuActive = true;
          if (!rafId) rafId = requestAnimationFrame(tickMpu);
        }
      }
    }
    if (ln === 'DISARMED') muteInAppWebSiren();
    if (activeRxEmit) {
      try { activeRxEmit(new DataView(te.encode(ln + '\n').buffer)); } catch (e) {}
    }
  }).catch(() => {});

  ChaosBg.addListener('bleState', (ev) => {
    if (!ev) return;
    const lg = document.getElementById('chLog');
    const rd = document.getElementById('chRadar');
    if (typeof ev.rec === 'boolean') recActive = ev.rec;
    if (ev.log && lg) lg.textContent = ev.log;
    if (ev.reconnected && bleConnected) setTimeout(restoreActiveSensors, 750);
    if (typeof ev.rssi === 'number' && ev.rssi !== 0 && rd && bleConnected) {
      rd.textContent = `${liveFps} FPS · Native BLE: ${ev.rssi} dBm (${ev.zone || 'LIVE'})`;
    }
    if (ev.connected === false) {
      if (ev.reconnecting && !manualDisc) {
        if (rd) rd.textContent = 'Native BLE: Reconnecting in background...';
      } else {
        bleConnected = false;
        stopMpu();
        if (activeDiscFn) activeDiscFn();
      }
    }
    if (ev.phase === 'stop_phone' || ev.phase === 'disarm') {
      muteInAppWebSiren();
      if (ev.phase === 'disarm') {
        const b = document.getElementById('btnDisarmAll');
        if (b) b.click();
      }
      const dis = document.getElementById('btnDismissModal');
      const mod = document.getElementById('alertModal');
      if (dis && mod && mod.classList.contains('show')) dis.click();
    }
  }).catch(() => {});

  if (!navigator.bluetooth) {
    let inited = false, askedBat = false;

    async function ensureInit() {
      if (!inited) { await BleClient.initialize(); inited = true; }
      if (!(await BleClient.isEnabled())) {
        if (document.hidden) throw new Error('BG_BT_OFF');
        await BleClient.requestEnable();
      }
      const loc = await BleClient.isLocationEnabled().catch(() => true);
      if (!loc) {
        if (document.hidden) throw new Error('BG_LOC_OFF');
        await BleClient.openLocationSettings();
        throw new Error('Turn ON Location (GPS) and tap Connect again');
      }
    }

    function toBytes(d) {
      if (d instanceof DataView) return new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
      if (ArrayBuffer.isView(d)) return new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
      if (d instanceof ArrayBuffer) return new Uint8Array(d);
      return new Uint8Array(d);
    }

    async function writeToNative(data) {
      const cmd = td.decode(toBytes(data)).trim();
      if (!cmd) return;
      const up = cmd.toUpperCase();
      if (up === '3:1') ChaosBg.nativeSetPriority({ high: true }).catch(() => {});
      else if (up === '3:0') { stopMpu(); ChaosBg.nativeSetPriority({ high: false }).catch(() => {}); }
      else if (up === 'P:0' || up === 'X' || up === 'X:0' || up === 'G:0') ChaosBg.findPhone({ on: false }).catch(() => {});
      else if (up.startsWith('M:')) { const mv = parseInt(up.slice(2), 10); if (!Number.isNaN(mv)) savedMode = mv; }
      else if (up.startsWith('U:')) { savedThresh = up.slice(2); }

      if (up === 'K') {
        const nowTs = Date.now();
        if (nowTs - lastPingTxAt < 950) {
          if (bleConnected && activeRxEmit && (nowTs - lastRealRxAt < 5000)) {
            setTimeout(() => { if (bleConnected && activeRxEmit) activeRxEmit(new DataView(te.encode('K:1\n').buffer)); }, 80);
          }
          return;
        }
        lastPingTxAt = nowTs;
        if (bleConnected && activeRxEmit && (nowTs - lastRealRxAt < 5000)) {
          const sentAt = nowTs;
          setTimeout(() => {
            if (bleConnected && activeRxEmit && lastRealRxAt < sentAt) {
              activeRxEmit(new DataView(te.encode('K:1\n').buffer));
            }
          }, 260);
        }
      }
      if (bleConnected) await ChaosBg.nativeWrite({ text: cmd }).catch(() => {});
    }

    const blePolyfill = {
      getAvailability: async () => true,
      requestDevice: async (opts = {}) => {
        await ensureInit();
        const optSvcs = [];
        if (opts.optionalServices) opts.optionalServices.forEach(s => optSvcs.push(String(s).toLowerCase()));
        if (opts.filters) opts.filters.forEach(f => { if (f.services) f.services.forEach(s => optSvcs.push(String(s).toLowerCase())); });

        let d = null;
        if (prefs.fastConn) {
          try {
            const saved = JSON.parse(localStorage.getItem(DEV_KEY) || 'null');
            if (saved && saved.id) d = { deviceId: saved.id, name: saved.name || 'BBC micro:bit' };
          } catch (e) {}
        }
        if (!d) {
          d = await BleClient.requestDevice({ optionalServices: [...new Set(optSvcs)], scanMode: 2 });
          try { localStorage.setItem(DEV_KEY, JSON.stringify({ id: d.deviceId, name: d.name || 'BBC micro:bit' })); } catch (e) {}
        }

        const devListeners = new Set();
        let gatt = null, device = null;

        function fireDisc() {
          if (!gatt || !gatt.connected) return;
          gatt.connected = false; bleConnected = false; activeRxEmit = null; stopMpu();
          const ev = { target: device };
          devListeners.forEach(fn => { try { fn(ev); } catch (e) {} });
          if (device && typeof device.ongattserverdisconnected === 'function') try { device.ongattserverdisconnected(ev); } catch (e) {}
        }
        activeDiscFn = fireDisc;

        gatt = {
          connected: false,
          connect: async () => {
            manualDisc = false;
            await ChaosBg.syncPrefs(prefs).catch(() => {});
            try {
              await ChaosBg.nativeConnect({ deviceId: d.deviceId, name: d.name || 'BBC micro:bit' });
            } catch (err) {
              if (prefs.fastConn) {
                localStorage.removeItem(DEV_KEY);
                d = await BleClient.requestDevice({ optionalServices: [...new Set(optSvcs)], scanMode: 2 });
                try { localStorage.setItem(DEV_KEY, JSON.stringify({ id: d.deviceId, name: d.name || 'BBC micro:bit' })); } catch (e) {}
                await ChaosBg.nativeConnect({ deviceId: d.deviceId, name: d.name || 'BBC micro:bit' });
              } else {
                throw err;
              }
            }
            gatt.connected = true; bleConnected = true; lastRealRxAt = Date.now();
            if (!askedBat) { askedBat = true; ChaosBg.requestBattery().catch(() => {}); }
            return gatt;
          },
          disconnect: () => {
            manualDisc = true; bleConnected = false; activeRxEmit = null; stopMpu();
            ChaosBg.findPhone({ on: false }).catch(() => {});
            ChaosBg.nativeDisconnect().catch(() => {});
            fireDisc();
          },
          getPrimaryService: async (svcUuid) => ({
            uuid: String(svcUuid).toLowerCase(),
            getCharacteristic: async (charUuid) => {
              const cListeners = new Set();
              const ch = {
                uuid: String(charUuid).toLowerCase(), value: null,
                addEventListener: (t, fn) => { if (t === 'characteristicvaluechanged') cListeners.add(fn); },
                removeEventListener: (t, fn) => { if (t === 'characteristicvaluechanged') cListeners.delete(fn); },
                startNotifications: async () => {
                  activeRxEmit = (dv) => {
                    ch.value = dv;
                    const ev = { target: ch, currentTarget: ch };
                    cListeners.forEach(fn => { try { fn(ev); } catch (e) {} });
                    if (typeof ch.oncharacteristicvaluechanged === 'function') try { ch.oncharacteristicvaluechanged(ev); } catch (e) {}
                  };
                  setTimeout(restoreActiveSensors, 750);
                  return ch;
                },
                stopNotifications: async () => { activeRxEmit = null; return ch; },
                writeValueWithoutResponse: async (data) => { await writeToNative(data); },
                writeValueWithResponse: async (data) => { await writeToNative(data); },
                writeValue: async (data) => { await writeToNative(data); },
                readValue: async () => new DataView(new ArrayBuffer(0))
              };
              return ch;
            }
          })
        };

        device = { id: d.deviceId, name: d.name || 'BBC micro:bit', gatt, addEventListener: (t, fn) => { if (t === 'gattserverdisconnected') devListeners.add(fn); }, removeEventListener: (t, fn) => { if (t === 'gattserverdisconnected') devListeners.delete(fn); } };
        gatt.device = device;
        return device;
      }
    };
    Object.defineProperty(navigator, 'bluetooth', { value: blePolyfill, configurable: true, writable: true });
  }
}
// END CAP-BLE
