// CAP-BLE PART 1/4 (V12.6 — CHAOS PROMISE · ZERO SCROLL LOCK · DIRECT BLE)
import { Capacitor, registerPlugin } from '@capacitor/core';
import { BleClient } from '@capacitor-community/bluetooth-le';

const IS_NATIVE = Capacitor.isNativePlatform();
const ChaosBg = registerPlugin('ChaosBg');
const td = new TextDecoder(), te = new TextEncoder();

let bleConnected = false, manualDisc = false, recActive = false;
let lastRealRxAt = 0, lastPingTxAt = 0, activeRxEmit = null, activeDiscFn = null;
let refreshHubStatus = () => {}, openNameModal = () => {}, setConnVisual = () => {};
let stopMpuRef = () => {}, findConnectBtnRef = () => null;

const rapidTimers = new Map();
const rapidPending = new Map();
const rapidLastSent = new Map();

const ICONS = {
  wa: '0FFF0F000FF0F0F0FFF0F0000'
};

const PREF_KEY = 'chaos_v11_pro_prefs', DEV_KEY = 'chaos_v11_last_dev', GPS_KEY = 'chaos_v11_last_gps', NAME_KEY = 'chaos_v12_user_name';
let prefs = { enabled: true, calls: true, callBuzz: true, wa: true, sms: true, other: false, maps: true, bat: true, remote: false, fastConn: true, heyBit: false };
try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') }; } catch (e) {}
let userName = '';
try { userName = (localStorage.getItem(NAME_KEY) || '').trim(); } catch (e) {}

const modeState = {
  light: false, mic: false, compass: false, live: 0, mpu3d: false,
  theft: false, clap: false, eco: false, snd: false,
  flip: true, disp: true, shut: false, mode: 0, thresh: ''
};

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const isOn = (id) => { const e = document.getElementById(id); return !!(e && (e.classList.contains('on') || e.classList.contains('red-on'))); };

const savePrefs = () => {
  try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {}
  if (IS_NATIVE) ChaosBg.syncPrefs({ ...prefs, userName: userName || 'OM' }).catch(() => {});
};

function clearRapidQueues(onlyPrefix = null) {
  for (const [k, t] of rapidTimers.entries()) {
    if (!onlyPrefix || k === onlyPrefix) {
      clearTimeout(t);
      rapidTimers.delete(k);
      rapidPending.delete(k);
    }
  }
}

function saveUserName(raw) {
  const clean = String(raw || '').replace(/[^\w\s'.-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  if (!clean) return false;
  userName = clean;
  try { localStorage.setItem(NAME_KEY, userName); } catch (e) {}
  if (IS_NATIVE) {
    ChaosBg.setUserName({ name: userName }).catch(() => {});
    ChaosBg.syncPrefs({ ...prefs, userName }).catch(() => {});
  }
  const el = document.getElementById('chNameTag');
  if (el) el.textContent = userName;
  return true;
}

function pushModeState() {
  if (!IS_NATIVE) return;
  ChaosBg.syncModeState({ ...modeState }).catch(() => {});
}

function readUiIntoModeState() {
  if (document.getElementById('swLight')) modeState.light = isOn('swLight');
  if (document.getElementById('swMic')) modeState.mic = isOn('swMic');
  if (document.getElementById('swCompass')) modeState.compass = isOn('swCompass');
  if (document.getElementById('swInst') && isOn('swInst')) modeState.live = 2;
  else if (document.getElementById('swLive2s') && isOn('swLive2s')) modeState.live = 1;
  else if (document.getElementById('swInst') || document.getElementById('swLive2s')) modeState.live = 0;
  if (document.getElementById('sw3d')) modeState.mpu3d = isOn('sw3d');
  if (document.getElementById('rtTheft')) modeState.theft = isOn('rtTheft');
  if (document.getElementById('rtClap')) modeState.clap = isOn('rtClap');
  if (document.getElementById('rtEco')) modeState.eco = isOn('rtEco');
  if (document.getElementById('rtSnd')) modeState.snd = isOn('rtSnd');
  if (document.getElementById('rtFlip')) modeState.flip = isOn('rtFlip');
  if (document.getElementById('rtDisp')) modeState.disp = isOn('rtDisp');
  if (document.getElementById('rtShut')) modeState.shut = isOn('rtShut');
  pushModeState();
}

function muteInAppWebSiren() {
  try {
    const sw = document.getElementById('swPhSiren');
    if (sw && (sw.classList.contains('red-on') || sw.classList.contains('on'))) sw.click();
  } catch (e) {}
}

function sendNativeLine(line) {
  if (!IS_NATIVE) return;
  ChaosBg.nativeWrite({ text: line }).catch(() => {});
}

function sendFastNative(cmd, up) {
  let key = null;
  if (up.startsWith('B:') || up.startsWith('V:') || up.startsWith('W:') || up.startsWith('F:')) key = up.slice(0, 2);
  else if (up.startsWith('E:') && cmd.length >= 27) key = 'E:';
  if (!key) {
    if (up === 'E:0') clearRapidQueues('E:');
    return ChaosBg.nativeWrite({ text: cmd }).catch(() => {});
  }
  const now = Date.now();
  const last = rapidLastSent.get(key) || 0;
  const gap = key === 'E:' ? 40 : 45;
  const wait = gap - (now - last);
  if (wait <= 0 && !rapidTimers.has(key)) {
    rapidLastSent.set(key, now);
    return ChaosBg.nativeWrite({ text: cmd }).catch(() => {});
  }
  rapidPending.set(key, cmd);
  if (!rapidTimers.has(key)) {
    const tid = setTimeout(() => {
      rapidTimers.delete(key);
      const latest = rapidPending.get(key);
      rapidPending.delete(key);
      if (latest) {
        rapidLastSent.set(key, Date.now());
        ChaosBg.nativeWrite({ text: latest }).catch(() => {});
      }
    }, Math.max(18, wait));
    rapidTimers.set(key, tid);
  }
  return Promise.resolve();
}

function forceFullDisconnect(reason = 'Disconnected cleanly') {
  manualDisc = true;
  bleConnected = false;
  recActive = false;
  activeRxEmit = null;
  clearRapidQueues();
  modeState.theft = false;
  modeState.clap = false;
  modeState.mode = 0;
  stopMpuRef();
  muteInAppWebSiren();
  pushModeState();
  if (IS_NATIVE) {
    ChaosBg.findPhone({ on: false }).catch(() => {});
    ChaosBg.toggleRecord({ on: false }).catch(() => {});
    ChaosBg.nativeDisconnect().catch(() => {});
  }
  if (activeDiscFn) {
    try { activeDiscFn(true); } catch (e) {}
  }
  setTimeout(() => {
    const b = findConnectBtnRef();
    if (b && (b.textContent || '').trim().toLowerCase() === 'disconnect') {
      try { b.click(); } catch (e) {}
    }
  }, 120);
  setConnVisual('disconnected');
  const lg = document.getElementById('chLog');
  if (lg) lg.textContent = reason;
  const rd = document.getElementById('chRadar');
  if (rd) rd.textContent = 'Native Engine: Disconnected';
}

function restoreActiveSensors() {
  readUiIntoModeState();
  if (!bleConnected) return;
  const cmds = [];
  if (modeState.light) cmds.push('Y:1');
  if (modeState.mic) cmds.push('1:1');
  if (modeState.compass) cmds.push('I:1');
  if (modeState.live === 2) cmds.push('L:2');
  else if (modeState.live === 1) cmds.push('L:1');
  if (modeState.mpu3d) cmds.push('3:1');
  if (modeState.theft) cmds.push('G:1');
  if (modeState.clap) cmds.push('N:1');
  if (modeState.eco) cmds.push('J:1');
  if (modeState.snd) cmds.push('C:1');
  if (!modeState.flip) cmds.push('O:0');
  if (!modeState.disp) cmds.push('D:0');
  if (modeState.shut) cmds.push('H:1');
  if (recActive) cmds.push('4:1');
  if (modeState.thresh) cmds.push('U:' + modeState.thresh);
  if (modeState.mode > 0 && !modeState.theft && !modeState.clap) cmds.push('M:' + modeState.mode);
  cmds.push('S');
  cmds.forEach((c, idx) => setTimeout(() => sendNativeLine(c), idx * 95));
  const lg = document.getElementById('chLog');
  if (lg && cmds.length > 1) lg.textContent = `Native BLE synced ${cmds.length - 1} active modes`;
}

if (IS_NATIVE) {
  ChaosBg.syncPrefs({ ...prefs, userName: userName || 'OM' }).catch(() => {});
  if (userName) ChaosBg.setUserName({ name: userName }).catch(() => {});
  if (prefs.heyBit) setTimeout(() => ChaosBg.setVoiceMode({ on: true }).catch(() => {}), 1200);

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
// CAP-BLE PART 2/4 (V12.6 — 4S PREMIUM CHAOS PROMISE SPLASH + NAME POPUP + SAFE DISCONNECT)
if (IS_NATIVE) {
  let cachedPill = null, cachedConnBtn = null;

  function findHeaderPill() {
    if (cachedPill && document.body.contains(cachedPill)) return cachedPill;
    const direct = document.querySelector('#connStatus, #connBadge, #bleStatus, #statusPill, #connPill, .conn-pill, .status-pill');
    if (direct) { cachedPill = direct; return cachedPill; }
    const nodes = document.querySelectorAll('span, div');
    for (const el of nodes) {
      if (el.closest('button') || el.id === 'chaosReconnBar') continue;
      if (el.children.length > 2) continue;
      const t = (el.textContent || '').trim();
      if (t === 'Connected' || t === 'Disconnected' || t === 'Reconnecting...') {
        cachedPill = el;
        return cachedPill;
      }
    }
    return null;
  }

  function findConnectButton() {
    if (cachedConnBtn && document.body.contains(cachedConnBtn)) return cachedConnBtn;
    const direct = document.querySelector('#btnConnect, #connectBtn, #bleConnectBtn, #btnBle, #btnConn');
    if (direct) { cachedConnBtn = direct; return cachedConnBtn; }
    const btns = document.querySelectorAll('button');
    for (const b of btns) {
      if (b.id === 'chDirectDiscBtn' || b.id === 'chaosHubBtn' || b.closest('#chaosHubModal') || b.closest('#chaosNameModal') || b.closest('#chaosReconnBar')) continue;
      const t = (b.textContent || '').trim().toLowerCase();
      if (t === 'connect' || t === 'disconnect' || t === 'connecting...' || t === 'reconnect') {
        cachedConnBtn = b;
        return cachedConnBtn;
      }
    }
    return null;
  }
  findConnectBtnRef = findConnectButton;

  function mountDisconnectButton(state) {
    const connBtn = findConnectButton();
    if (!connBtn || !connBtn.parentNode) return;
    let disc = document.getElementById('chDirectDiscBtn');
    if (!disc) {
      disc = document.createElement('button');
      disc.id = 'chDirectDiscBtn';
      disc.type = 'button';
      disc.textContent = 'Disconnect';
      disc.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        forceFullDisconnect('Disconnected from header button');
      });
      connBtn.insertAdjacentElement('afterend', disc);
    }
    const connTxt = (connBtn.textContent || '').trim().toLowerCase();
    const live = (state === 'connected' || state === 'reconnecting');
    disc.style.display = (live && connTxt !== 'disconnect') ? 'inline-flex' : 'none';
    disc.textContent = state === 'reconnecting' ? 'Stop' : 'Disconnect';
  }

  function setPillLabel(el, label, dotColor) {
    if (!el) return;
    let textUpdated = false;
    for (const n of el.childNodes) {
      if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length > 0) {
        n.nodeValue = ' ' + label;
        textUpdated = true;
      } else if (n.nodeType === 1) {
        const nt = (n.textContent || '').trim();
        if (!nt) {
          n.style.background = dotColor;
          n.style.boxShadow = `0 0 8px ${dotColor}`;
        } else if (nt === 'Connected' || nt === 'Disconnected' || nt === 'Reconnecting...') {
          n.textContent = label;
          textUpdated = true;
        }
      }
    }
    if (!textUpdated) el.textContent = label;
  }

  setConnVisual = (state) => {
    const bar = document.getElementById('chaosReconnBar');
    const pill = findHeaderPill();
    if (state === 'reconnecting') {
      if (bar) bar.style.display = 'flex';
      setPillLabel(pill, 'Reconnecting...', '#f59e0b');
    } else if (state === 'connected') {
      if (bar) bar.style.display = 'none';
      setPillLabel(pill, 'Connected', '#26de81');
    } else {
      if (bar) bar.style.display = 'none';
      setPillLabel(pill, 'Disconnected', '#ff2d55');
    }
    mountDisconnectButton(state);
  };

  async function syncNativeOnOpen() {
    try {
      const st = await ChaosBg.getNativeState().catch(() => null);
      if (!st) return;
      if (typeof st.rec === 'boolean') recActive = st.rec;
      if (typeof st.voiceOn === 'boolean') {
        prefs.heyBit = st.voiceOn;
        const hb = document.getElementById('chHeyBit');
        if (hb) hb.checked = st.voiceOn;
      }
      if (st.connected) {
        bleConnected = true;
        manualDisc = false;
        lastRealRxAt = Date.now();
        setConnVisual('connected');
      } else if (st.reconnecting) {
        bleConnected = false;
        manualDisc = false;
        setConnVisual('reconnecting');
      }
    } catch (e) {}
  }

  function requestFirstRunPerms() {
    if (!localStorage.getItem('chaos_v11_perms_v2')) {
      localStorage.setItem('chaos_v11_perms_v2', '1');
      ChaosBg.requestAllPermissions().catch(() => {});
    }
  }

  openNameModal = (forceFirst = false) => {
    const m = document.getElementById('chaosNameModal');
    const inp = document.getElementById('chNameInp');
    const cancel = document.getElementById('chNameCancel');
    if (!m || !inp) return;
    inp.value = userName || '';
    if (cancel) cancel.style.display = forceFirst && !userName ? 'none' : 'inline-block';
    m.style.display = 'flex';
    setTimeout(() => { try { inp.focus(); } catch (e) {} }, 120);
  };

  function mountSplashAndName() {
    if (!document.getElementById('chaos-splash-css')) {
      const s = document.createElement('style');
      s.id = 'chaos-splash-css';
      s.textContent = `
        @keyframes chSpinCW{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes chSpinCCW{from{transform:rotate(360deg)}to{transform:rotate(0deg)}}
        @keyframes chHexDraw{0%{stroke-dashoffset:320;opacity:.2}60%{opacity:1}100%{stroke-dashoffset:0;opacity:1}}
        @keyframes chCorePop{0%{opacity:0;transform:scale(.4)}60%{opacity:1;transform:scale(1.08)}100%{opacity:1;transform:scale(1)}}
        @keyframes chLaser{0%{transform:translateY(-64px);opacity:0}20%{opacity:.9}80%{opacity:.9}100%{transform:translateY(64px);opacity:0}}
        @keyframes chTitleIn{0%{opacity:0;transform:translateY(14px);letter-spacing:10px}100%{opacity:1;transform:translateY(0);letter-spacing:4.5px}}
        @keyframes chBadgeIn{0%{opacity:0;transform:scale(.82)}100%{opacity:1;transform:scale(1)}}
        @keyframes chBarFill{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
        @keyframes chPulse{0%,100%{opacity:.35;transform:scale(.95)}50%{opacity:1;transform:scale(1.06)}}
        #chDirectDiscBtn{display:none;align-items:center;justify-content:center;margin-top:5px;border-radius:999px;border:0;background:#ff2d55;color:#fff;font:700 11px/1 system-ui,sans-serif;padding:7px 12px;box-shadow:0 0 12px rgba(255,45,85,.45)}
        #chaosSplash{position:fixed;inset:0;z-index:10050;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 42%,#1a0b16 0%,#090c14 48%,#04060a 100%);transition:opacity .45s ease,transform .45s ease;font-family:system-ui,sans-serif;user-select:none;overflow:hidden}
        #chaosSplash.out{opacity:0;transform:scale(1.04);pointer-events:none}
        .cs-grid{position:absolute;inset:0;opacity:.14;background-image:linear-gradient(rgba(255,45,85,.35) 1px,transparent 1px),linear-gradient(90deg,rgba(255,45,85,.35) 1px,transparent 1px);background-size:32px 32px}
        .cs-stage{position:relative;width:184px;height:184px;display:flex;align-items:center;justify-content:center}
        .cs-ring1{position:absolute;inset:0;border-radius:50%;border:1.5px dashed rgba(255,45,85,.55);animation:chSpinCW 8s linear infinite}
        .cs-ring2{position:absolute;inset:14px;border-radius:50%;border:1.5px solid transparent;border-top-color:#f8fafc;border-bottom-color:#ff2d55;animation:chSpinCCW 3.2s linear infinite}
        .cs-glow{position:absolute;inset:32px;border-radius:50%;background:radial-gradient(circle,rgba(255,45,85,.34) 0%,rgba(255,45,85,0) 72%);animation:chPulse 1.8s ease-in-out infinite}
        .cs-laser{position:absolute;left:28px;right:28px;height:2px;background:linear-gradient(90deg,transparent,#ff2d55,#fff,#ff2d55,transparent);box-shadow:0 0 14px #ff2d55;animation:chLaser 1.6s ease-in-out infinite}
        .cs-svg{width:132px;height:132px;position:relative;z-index:2;filter:drop-shadow(0 0 18px rgba(255,45,85,.45))}
        .cs-hex{stroke-dasharray:320;stroke-dashoffset:320;animation:chHexDraw 1.5s .15s cubic-bezier(.2,.9,.2,1) forwards}
        .cs-core{transform-origin:54px 54px;animation:chCorePop .85s .75s cubic-bezier(.2,.9,.2,1) both}
        .cs-brand{position:relative;z-index:2;display:flex;align-items:center;gap:9px;margin-top:24px}
        .cs-ttl{font-size:27px;font-weight:900;color:#ffffff;text-shadow:0 0 22px rgba(255,45,85,.4);animation:chTitleIn .9s .95s both}
        .cs-pill{padding:5px 11px;border-radius:999px;background:#ff2d55;color:#fff;font-size:12px;font-weight:800;letter-spacing:1.6px;box-shadow:0 0 18px rgba(255,45,85,.65);animation:chBadgeIn .6s 1.45s both}
        .cs-sub{position:relative;z-index:2;margin-top:9px;font-size:10.5px;font-weight:700;letter-spacing:3.2px;color:#94a3b8;animation:chBadgeIn .7s 1.75s both}
        .cs-bar{position:relative;z-index:2;width:190px;height:3px;margin-top:26px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden}
        .cs-fill{width:100%;height:100%;transform-origin:left center;background:linear-gradient(90deg,#ff2d55,#fff,#ff2d55);animation:chBarFill 3.45s .1s cubic-bezier(.22,.61,.36,1) forwards}
        #chaosReconnBar{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:9997;display:none;align-items:center;gap:8px;padding:6px 10px 6px 13px;border-radius:999px;background:rgba(15,23,42,.96);border:1px solid rgba(245,158,11,.65);color:#fde68a;font:700 12px/1 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45)}
        .cr-spin{width:11px;height:11px;border-radius:50%;border:2px solid rgba(253,230,138,.25);border-top-color:#f59e0b;animation:chSpinCW .8s linear infinite}
        #crStopBtn{margin-left:2px;padding:5px 10px;border-radius:999px;border:0;background:#ff2d55;color:#fff;font:700 11px/1 system-ui,sans-serif}
        #chaosNameModal{position:fixed;inset:0;z-index:10040;display:none;align-items:center;justify-content:center;background:rgba(4,7,14,.84);padding:18px;font-family:system-ui,sans-serif}
        #chaosNameBox{width:100%;max-width:340px;border-radius:24px;padding:22px 20px;background:#0b1120;border:1px solid rgba(255,45,85,.38);box-shadow:0 20px 50px rgba(0,0,0,.7);color:#f8fafc;text-align:center}
        .cn-badge{display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(255,45,85,.15);color:#ff2d55;font-size:11px;font-weight:700;letter-spacing:1.4px;margin-bottom:10px}
        .cn-h{font-size:19px;font-weight:800;margin:0 0 6px}
        .cn-p{font-size:12px;color:#94a3b8;margin:0 0 16px;line-height:1.45}
        #chNameInp{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:#111a2e;color:#fff;font-size:15px;font-weight:600;text-align:center;outline:none}
        #chNameInp:focus{border-color:#ff2d55}
        .cn-row{display:flex;gap:8px;margin-top:14px}
        .cn-btn{flex:1;padding:11px 12px;border-radius:14px;border:0;font-weight:700;font-size:13px;color:#fff;background:#ff2d55}
        .cn-btn.sec{background:rgba(255,255,255,.12)}`;
      (document.head || document.documentElement).appendChild(s);
    }

    if (document.body && !document.getElementById('chaosReconnBar')) {
      const rb = document.createElement('div');
      rb.id = 'chaosReconnBar';
      rb.innerHTML = '<span class="cr-spin"></span><span>Reconnecting...</span><button type="button" id="crStopBtn">Disconnect</button>';
      document.body.appendChild(rb);
      document.getElementById('crStopBtn').addEventListener('click', () => forceFullDisconnect('Reconnect cancelled'));
    }

    if (document.body && !document.getElementById('chaosNameModal')) {
      const nm = document.createElement('div');
      nm.id = 'chaosNameModal';
      nm.innerHTML = `<div id="chaosNameBox">
        <div class="cn-badge">CHAOS PROMISE · IDENTITY</div>
        <h3 class="cn-h">CHAOS wants to know your name</h3>
        <p class="cn-p">Your name personalizes Theft, Clap, Find Phone popups and the live notification shade.</p>
        <input id="chNameInp" type="text" maxlength="24" placeholder="Enter your name" autocomplete="name" />
        <div class="cn-row">
          <button type="button" class="cn-btn sec" id="chNameCancel">Cancel</button>
          <button type="button" class="cn-btn" id="chNameSave">Save Name</button>
        </div>
      </div>`;
      document.body.appendChild(nm);
      document.getElementById('chNameCancel').addEventListener('click', () => { nm.style.display = 'none'; });
      document.getElementById('chNameSave').addEventListener('click', () => {
        const inp = document.getElementById('chNameInp');
        if (saveUserName(inp.value)) {
          nm.style.display = 'none';
          requestFirstRunPerms();
        } else {
          inp.style.borderColor = '#ff2d55';
          inp.placeholder = 'Please type your name';
        }
      });
    }

    if (document.body && !document.getElementById('chaosSplash')) {
      const sp = document.createElement('div');
      sp.id = 'chaosSplash';
      sp.innerHTML = `<div class="cs-grid"></div>
        <div class="cs-stage">
          <div class="cs-glow"></div>
          <div class="cs-ring1"></div>
          <div class="cs-ring2"></div>
          <div class="cs-laser"></div>
          <svg class="cs-svg" viewBox="0 0 108 108" fill="none">
            <polygon class="cs-hex" points="54,10 91,31 91,77 54,98 17,77 17,31" fill="#0B1120" stroke="#F8FAFC" stroke-width="3.4"/>
            <polygon class="cs-hex" points="54,18 84,35 84,73 54,90 24,73 24,35" fill="none" stroke="#FF2D55" stroke-width="2.2"/>
            <g class="cs-core">
              <path d="M68 38 H46 L36 48 V60 L46 70 H68" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="square" stroke-linejoin="miter"/>
              <path d="M56 47 L66 54 L56 61" stroke="#FF2D55" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="48" cy="54" r="3.4" fill="#FF2D55"/>
            </g>
          </svg>
        </div>
        <div class="cs-brand"><span class="cs-ttl">CHAOS</span><span class="cs-pill">PROMISE</span></div>
        <div class="cs-sub">TACTICAL SMART KEYCHAIN · INITIALIZING</div>
        <div class="cs-bar"><div class="cs-fill"></div></div>`;
      document.body.appendChild(sp);
      setTimeout(() => {
        sp.classList.add('out');
        setTimeout(() => {
          try { sp.remove(); } catch (e) {}
          if (!userName) openNameModal(true);
          else requestFirstRunPerms();
          syncNativeOnOpen();
        }, 450);
      }, 3550);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountSplashAndName);
  else mountSplashAndName();
}
// CAP-BLE PART 3/4 (V12.6 — CLEAN HUB + ZERO SCROLL-BLOCKING CSS + LIVE HEY BIT)
if (IS_NATIVE) {
  let sensBusy = false;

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
      readUiIntoModeState();
    }
  }

  const injectUI = () => {
    if (!document.getElementById('chaos-perf-css')) {
      const st = document.createElement('style');
      st.id = 'chaos-perf-css';
      st.textContent = `
        .chaos-mpu-lock{transform:var(--chaos-mpu-tf)!important;will-change:transform!important;transition:none!important}
        #chaosYawHud{position:relative;margin:8px auto 0;padding:5px 12px;width:fit-content;border-radius:999px;font:600 12px/1.2 monospace;color:#7ef9ff;background:rgba(8,16,32,.9);border:1px solid rgba(126,249,255,.35)}
        #chaosHubBtn{position:fixed;right:14px;bottom:86px;z-index:9998;display:flex;align-items:center;gap:7px;padding:9px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(11,17,32,.96);color:#fff;font:600 12px/1 system-ui,sans-serif}
        #chaosHubDot{width:8px;height:8px;border-radius:50%;background:#ff2d55}
        #chaosHubModal{position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.78);padding:14px}
        #chaosHubBox{width:100%;max-width:370px;max-height:84vh;overflow-y:auto;-webkit-overflow-scrolling:touch;border-radius:22px;padding:16px;background:#0b1120;border:1px solid rgba(255,255,255,.16);color:#eef4ff;font-family:system-ui,sans-serif}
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
        .ch-bt.red2{background:#dc2626;border-color:#dc2626;grid-column:span 2}
        .ch-lg{margin-top:8px;font:11px/1.35 monospace;color:#94a3b8;word-break:break-word}`;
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
        setTimeout(() => { updateMasterSensUI(); readUiIntoModeState(); }, 40);
      });
      sPane.addEventListener('click', () => setTimeout(() => { updateMasterSensUI(); readUiIntoModeState(); }, 70));
      const s3El = document.getElementById('sw3d');
      if (s3El) s3El.addEventListener('click', () => setTimeout(() => { updateMasterSensUI(); readUiIntoModeState(); }, 70));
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
        <div class="ch-hd"><b>CHAOS PROMISE · V12.6 (<span id="chNameTag">${userName || 'OM'}</span>)</b><button type="button" class="ch-cl" id="chClose">Done</button></div>
        <div class="ch-st" id="chStat">Checking permissions...</div>
        <div class="ch-st" id="chRadar">Native Engine: Disconnected</div>
        <label class="ch-rw"><span><b>Hey Bit</b> Live Voice (Mic Always ON)</span><input type="checkbox" id="chHeyBit"></label>
        <label class="ch-rw"><span>Alerts Master Switch</span><input type="checkbox" id="chEn"></label>
        <label class="ch-rw"><span>Incoming Calls + Buzzer</span><input type="checkbox" id="chCalls"></label>
        <label class="ch-rw"><span>WhatsApp & SMS Icons</span><input type="checkbox" id="chWa"></label>
        <label class="ch-rw"><span>Google Maps Turn Arrows</span><input type="checkbox" id="chMaps"></label>
        <label class="ch-rw"><span>Phone Battery 100% / 15%</span><input type="checkbox" id="chBat"></label>
        <label class="ch-rw"><span>Pocket Remote (Media/Find)</span><input type="checkbox" id="chRem"></label>
        <label class="ch-rw"><span>Fast 1-Tap Reconnect</span><input type="checkbox" id="chFast"></label>
        <div class="ch-gd">
          <button type="button" class="ch-bt red2" id="chDiscNow">Disconnect micro:bit Now</button>
          <button type="button" class="ch-bt grn" id="chAllPerm">Grant All Permissions (Cam/Mic/BT/GPS)</button>
          <button type="button" class="ch-bt amb" id="chOverlay">Allow Popup Over Other Apps</button>
          <button type="button" class="ch-bt pri" id="chNotif">Enable Notification Access</button>
          <button type="button" class="ch-bt vio" id="chDndPerm">Allow DND Access</button>
          <button type="button" class="ch-bt vio" id="chAccPerm">Lock & Screenshot Access</button>
          <button type="button" class="ch-bt" id="chEditName">Change Name</button>
          <button type="button" class="ch-bt" id="chAppSet">Open App Settings</button>
          <button type="button" class="ch-bt" id="chPin">Last Seen Map</button>
          <button type="button" class="ch-bt" id="chTest">Test Alert</button>
          <button type="button" class="ch-bt red" id="chStopAl">Stop Alarm / Rec</button>
          <button type="button" class="ch-bt" id="chForget">Forget micro:bit</button>
        </div>
        <div class="ch-lg" id="chLog">Say: "Hey Bit theft / clap / normal / screen off / screen on / take photo / take screenshot"</div>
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
      const closeHub = () => { modal.style.display = 'none'; };
      const hbEl = document.getElementById('chHeyBit');
      hbEl.checked = !!prefs.heyBit;
      hbEl.addEventListener('change', async (e) => {
        const on = !!e.target.checked;
        if (!on) {
          prefs.heyBit = false; savePrefs();
          ChaosBg.setVoiceMode({ on: false }).then(() => setLog('Hey Bit Live Mic OFF')).catch(() => {});
          refreshHubStatus();
          return;
        }
        try {
          const r = await ChaosBg.setVoiceMode({ on: true });
          if (r && r.on) {
            prefs.heyBit = true; savePrefs();
            setLog(r.msg || 'Hey Bit Live Mic ACTIVE');
          } else {
            prefs.heyBit = false; hbEl.checked = false; savePrefs();
            if (r && r.needPerm) await ChaosBg.requestCameraPerm().catch(() => {});
            setLog((r && r.msg) ? r.msg : 'Allow Mic permission, then turn Hey Bit ON again');
          }
        } catch (err) {
          prefs.heyBit = false; hbEl.checked = false; savePrefs();
          setLog('Voice err: ' + (err && err.message ? err.message : err));
        }
        refreshHubStatus();
      });

      btn.addEventListener('click', () => { modal.style.display = 'flex'; refreshHubStatus(); });
      document.getElementById('chClose').addEventListener('click', closeHub);
      modal.addEventListener('click', (e) => { if (e.target === modal) closeHub(); });
      document.getElementById('chDiscNow').addEventListener('click', () => forceFullDisconnect('Disconnected from HUB'));
      document.getElementById('chEditName').addEventListener('click', () => { closeHub(); openNameModal(false); });
      document.getElementById('chAllPerm').addEventListener('click', () => {
        ChaosBg.requestAllPermissions()
          .then(r => { ChaosBg.requestBattery().catch(() => {}); setLog((r && r.requested > 0) ? `Requested ${r.requested} permissions.` : 'All runtime permissions granted!'); })
          .catch(e => setLog('Perm err: ' + (e && e.message ? e.message : e)));
      });
      document.getElementById('chOverlay').addEventListener('click', () => {
        ChaosBg.requestOverlayPerm()
          .then(r => setLog(r && r.granted ? 'Overlay popup permission already ACTIVE!' : 'Turn ON Display over other apps for CHAOS PROMISE'))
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
          sendNativeLine('4:0');
          setLog('Alarm & Recording stopped.');
        }).catch(() => {});
      });
      document.getElementById('chForget').addEventListener('click', () => {
        localStorage.removeItem(DEV_KEY);
        forceFullDisconnect('Saved micro:bit forgotten & disconnected');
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
        setTimeout(() => sendNativeLine('G:WA CHAOS PROMISE OK'), 850);
        setLog('Sent native test icon + message');
      });
      refreshHubStatus();
    }
  };

  refreshHubStatus = async () => {
    const st = document.getElementById('chStat'), dot = document.getElementById('chaosHubDot');
    const nt = document.getElementById('chNameTag');
    if (nt) nt.textContent = userName || 'OM';
    try {
      const [nRes, dRes, aRes] = await Promise.all([
        ChaosBg.isNotifEnabled().catch(() => ({ enabled: false })),
        ChaosBg.isDndPermEnabled().catch(() => ({ enabled: false })),
        ChaosBg.isAccessEnabled().catch(() => ({ enabled: false }))
      ]);
      const nOk = !!(nRes && nRes.enabled), dOk = !!(dRes && dRes.enabled), aOk = !!(aRes && aRes.enabled);
      if (st) {
        st.textContent = `Notif: ${nOk ? 'ON' : 'OFF'} · DND: ${dOk ? 'ON' : 'OFF'} · Access: ${aOk ? 'ON' : 'OFF'} · Mic: ${prefs.heyBit ? 'ON' : 'OFF'}`;
        st.style.color = (nOk && dOk && aOk) ? '#26de81' : '#ffbe76';
      }
      if (dot) dot.style.background = prefs.heyBit ? '#38bdf8' : ((nOk && prefs.enabled) ? '#26de81' : '#ff2d55');
    } catch (e) {
      if (st) { st.textContent = 'Native error: ' + (e && e.message ? e.message : e); st.style.color = '#ff6b6b'; }
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectUI); else injectUI();
  window.addEventListener('focus', refreshHubStatus);
}
// CAP-BLE PART 4/4 (V12.6 — NATIVE BLE BRIDGE + DIRECT WRITES + 120FPS 3D MPU)
if (IS_NATIVE) {
  let tx3 = 0, ty3 = 0, tz3 = -1000, sx3 = 0, sy3 = 0, sz3 = -1000;
  let mpuActive = false, rafId = 0, lastMpuTs = 0;

  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target.closest('#btnDisarmAll,#rtDisarm,#btnStopSiren') : null;
    if (t) {
      modeState.theft = false; modeState.clap = false; modeState.mode = 0;
      pushModeState();
      ChaosBg.findPhone({ on: false }).catch(() => {});
    }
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
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    lastMpuTs = 0;
    const pcb = findPcb3d();
    if (pcb) pcb.classList.remove('chaos-mpu-lock');
  }
  stopMpuRef = stopMpu;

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
      if (hud) hud.textContent = `P: ${Math.round(pitch)}° · R: ${Math.round(roll)}°`;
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
    if (ln === 'DISARMED') {
      modeState.theft = false; modeState.clap = false; modeState.mode = 0;
      muteInAppWebSiren();
    }
    if (activeRxEmit) {
      try { activeRxEmit(new DataView(te.encode(ln + '\n').buffer)); } catch (e) {}
    }
  }).catch(() => {});

  ChaosBg.addListener('bleState', (ev) => {
    if (!ev) return;
    const lg = document.getElementById('chLog');
    const rd = document.getElementById('chRadar');
    if (typeof ev.rec === 'boolean') recActive = ev.rec;
    if (typeof ev.voiceOn === 'boolean') {
      prefs.heyBit = ev.voiceOn;
      const hb = document.getElementById('chHeyBit');
      if (hb) hb.checked = ev.voiceOn;
      refreshHubStatus();
    }
    if (ev.log && lg) lg.textContent = ev.log;

    if (ev.connected === true) {
      bleConnected = true;
      lastRealRxAt = Date.now();
      setConnVisual('connected');
      if (ev.reconnected) setTimeout(() => sendNativeLine('S'), 700);
    }
    if (typeof ev.rssi === 'number' && ev.rssi !== 0 && rd && bleConnected) {
      rd.textContent = `Native BLE: ${ev.rssi} dBm (${ev.zone || 'LIVE'})`;
    }
    if (ev.connected === false) {
      if (ev.reconnecting && !manualDisc) {
        bleConnected = false;
        setConnVisual('reconnecting');
        if (rd) rd.textContent = 'Native BLE: Reconnecting to micro:bit...';
      } else {
        bleConnected = false;
        stopMpu();
        setConnVisual('disconnected');
        if (activeDiscFn) activeDiscFn(true);
      }
    }
    if (ev.phase === 'stop_phone' || ev.phase === 'disarm') {
      muteInAppWebSiren();
      if (ev.phase === 'disarm') {
        modeState.theft = false; modeState.clap = false; modeState.mode = 0;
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

    function trackCommandState(up) {
      let dirty = false;
      if (up === 'Y:1' || up === 'Y:0') { modeState.light = (up === 'Y:1'); dirty = true; }
      else if (up === '1:1' || up === '1:0') { modeState.mic = (up === '1:1'); dirty = true; }
      else if (up === 'I:1' || up === 'I:0') { modeState.compass = (up === 'I:1'); dirty = true; }
      else if (up.startsWith('L:')) { modeState.live = parseInt(up.slice(2), 10) || 0; dirty = true; }
      else if (up === '3:1' || up === '3:0') { modeState.mpu3d = (up === '3:1'); dirty = true; }
      else if (up === 'G:1' || up === 'G:0') { modeState.theft = (up === 'G:1'); if (modeState.theft) modeState.mode = 9; else if (modeState.mode === 9) modeState.mode = 0; dirty = true; }
      else if (up === 'N:1' || up === 'N:0') { modeState.clap = (up === 'N:1'); if (modeState.clap) modeState.mode = 7; else if (modeState.mode === 7) modeState.mode = 0; dirty = true; }
      else if (up === 'J:1' || up === 'J:0') { modeState.eco = (up === 'J:1'); dirty = true; }
      else if (up === 'C:1' || up === 'C:0') { modeState.snd = (up === 'C:1'); dirty = true; }
      else if (up === 'O:1' || up === 'O:0') { modeState.flip = (up !== 'O:0'); dirty = true; }
      else if (up === 'D:1' || up === 'D:0') { modeState.disp = (up !== 'D:0'); dirty = true; }
      else if (up === 'H:1' || up === 'H:0') { modeState.shut = (up === 'H:1'); dirty = true; }
      else if (up.startsWith('M:')) {
        const mv = parseInt(up.slice(2), 10);
        if (!Number.isNaN(mv)) {
          modeState.mode = mv;
          modeState.theft = (mv === 9);
          modeState.clap = (mv === 7);
          dirty = true;
        }
      } else if (up === 'X' || up === 'X:0') {
        modeState.theft = false; modeState.clap = false; modeState.mode = 0; dirty = true;
      } else if (up.startsWith('U:')) {
        modeState.thresh = up.slice(2); dirty = true;
      }
      if (dirty) pushModeState();
    }

    async function writeToNative(data) {
      const cmd = td.decode(toBytes(data)).trim();
      if (!cmd) return;
      const up = cmd.toUpperCase();
      trackCommandState(up);
      if (up === '3:1') ChaosBg.nativeSetPriority({ high: true }).catch(() => {});
      else if (up === '3:0') { stopMpu(); ChaosBg.nativeSetPriority({ high: false }).catch(() => {}); }
      else if (up === 'P:0' || up === 'X' || up === 'X:0' || up === 'G:0') ChaosBg.findPhone({ on: false }).catch(() => {});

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
      await sendFastNative(cmd, up);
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
        let gatt = null, device = null, discFired = false;

        function fireDisc(force = false) {
          if (!gatt || (!force && !gatt.connected)) return;
          if (discFired && !gatt.connected) return;
          discFired = true;
          gatt.connected = false; bleConnected = false; activeRxEmit = null; stopMpu();
          setConnVisual('disconnected');
          const ev = { target: device };
          devListeners.forEach(fn => { try { fn(ev); } catch (e) {} });
          if (device && typeof device.ongattserverdisconnected === 'function') try { device.ongattserverdisconnected(ev); } catch (e) {}
        }
        activeDiscFn = fireDisc;

        gatt = {
          connected: false,
          connect: async () => {
            manualDisc = false;
            discFired = false;
            await ChaosBg.syncPrefs({ ...prefs, userName: userName || 'OM' }).catch(() => {});
            readUiIntoModeState();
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
            setConnVisual('connected');
            if (!askedBat) { askedBat = true; ChaosBg.requestBattery().catch(() => {}); }
            return gatt;
          },
          disconnect: () => {
            manualDisc = true;
            bleConnected = false;
            activeRxEmit = null;
            clearRapidQueues();
            stopMpu();
            ChaosBg.findPhone({ on: false }).catch(() => {});
            ChaosBg.nativeDisconnect().catch(() => {});
            fireDisc(true);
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
                  setTimeout(restoreActiveSensors, 650);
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
