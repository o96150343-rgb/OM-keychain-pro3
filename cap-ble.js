// === CAP-BLE PART 1/12 START (V13.7 — IMPORTS, STATE, SLIDERS & BUTTON STUDIO DEFAULTS) ===
import { Capacitor, registerPlugin } from '@capacitor/core';
import { BleClient } from '@capacitor-community/bluetooth-le';

const IS_NATIVE = Capacitor.isNativePlatform();
const ChaosBg = registerPlugin('ChaosBg');
const td = new TextDecoder(), te = new TextEncoder();

(function ensureViewportCover() {
  try {
    const head = document.head || document.documentElement;
    if (!head) return;
    let vp = document.querySelector('meta[name="viewport"]');
    if (!vp) {
      vp = document.createElement('meta');
      vp.name = 'viewport';
      vp.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
      head.appendChild(vp);
    } else if (!/viewport-fit\s*=\s*cover/i.test(vp.content || '')) {
      vp.content = (vp.content ? vp.content + ', ' : '') + 'viewport-fit=cover';
    }
  } catch (e) {}
})();

let bleConnected = false, manualDisc = false, recActive = false, lastDiscAt = 0;
let remoteMode = 0, videoRecActive = false;
let lastRealRxAt = 0, lastPingTxAt = 0, activeRxEmit = null, activeDiscFn = null;
let txLineBuf = '', txFlushTimer = 0, connectAttemptAt = 0, lastHwRssi = 0, lastRttMs = 0, lastHwZone = 'LIVE';
let refreshHubStatus = () => {}, openNameModal = () => {}, setConnVisual = () => {};
let stopMpuRef = () => {}, pushDevConsole = () => {}, applyDevConfigRef = () => {}, showToastRef = () => {};
let syncRemoteModeUiRef = () => {}, fillBtnStudioRef = () => {};
let dispatchTxCommandRef = async () => {}, updateSonarCardRef = () => {}, mountDashBridgeRef = () => {};
let findConnectButtonRef = () => null, syncNativeOnOpenRef = async () => {}, requestFirstRunPermsRef = () => {};

const rapidTimers = new Map(), rapidPending = new Map(), rapidLastSent = new Map();
const PREF_KEY = 'chaos_v11_pro_prefs', DEV_KEY = 'chaos_v11_last_dev', GPS_KEY = 'chaos_v11_last_gps';
const NAME_KEY = 'chaos_v12_user_name', DEV_CFG_KEY = 'chaos_dev_portal_v2', BTN_CFG_KEY = 'chaos_btn_studio_v1';
const REMOTE_MODE_NAMES = ['OFF', 'MEDIA', 'SCROLL', 'AIR MOUSE'];

const BTN_ACTION_OPTIONS = [
  ['none', 'Off / None'],
  ['bit_next_anim', 'micro:bit: Next Animation (Default 1×A)'],
  ['bit_next_mode', 'micro:bit: Next Mode (Default 1×B)'],
  ['bit_txt_dnt', 'micro:bit: Scroll DO NOT TOUCH (Default 2×B)'],
  ['bit_txt_name', 'micro:bit: Scroll Owner Name (Default 3×B)'],
  ['bit_bt_badge', 'micro:bit: Toggle BT Badge (Mode 10)'],
  ['bit_temp', 'micro:bit: Show Temperature'],
  ['lock', 'Phone: Lock Screen (Default 2×A)'],
  ['silent', 'Phone: Silent / Sound Toggle (Default 3×A)'],
  ['cap3', 'Phone: 3-Pic Capture [Scr/F/B] (Default 4×A)'],
  ['dnd', 'Phone: Do Not Disturb Toggle (Default 5×A)'],
  ['rec', 'Phone: Voice Record Toggle (Default Hold A)'],
  ['find', 'Phone: Find My Phone Alarm (Default Hold B)'],
  ['vid', 'Video: Unlimited Start/Stop [Mic ON] (Default Hold A+B)'],
  ['vid_front', 'Video: Toggle Front Camera [F]'],
  ['vid_back', 'Video: Toggle Back Camera [B]'],
  ['rm_cycle', 'Remote: Cycle Off→Media→Scroll→Mouse (Default 4×B)'],
  ['rm_media', 'Remote: Enter Media Mode'],
  ['rm_scroll', 'Remote: Enter Scroll Mode'],
  ['rm_mouse', 'Remote: Enter Air Mouse Mode'],
  ['rm_off', 'Remote: Exit Remote Mode'],
  ['media_play', 'Media: Play / Pause'],
  ['media_next', 'Media: Next Track'],
  ['media_prev', 'Media: Previous Track'],
  ['media_ff10', 'Media: Forward +10s'],
  ['media_rw10', 'Media: Backward -10s'],
  ['vol_up', 'Volume: Increase +1'],
  ['vol_down', 'Volume: Decrease -1'],
  ['extra1', 'Extra Mode 1 (Future Use)'],
  ['extra2', 'Extra Mode 2 (Future Use)'],
  ['extra3', 'Extra Mode 3 (Future Use)'],
  ['extra4', 'Extra Mode 4 (Future Use)']
];

const DEFAULT_BTN_CFG = {
  tapGapMs: 440, holdAMs: 6000, holdBMs: 6000, holdABMs: 5000, abDblMs: 900,
  a: ['bit_next_anim', 'lock', 'silent', 'cap3', 'dnd', 'none', 'none', 'none', 'none', 'none'],
  b: ['bit_next_mode', 'bit_txt_dnt', 'bit_txt_name', 'rm_cycle', 'none', 'none', 'none', 'none', 'none', 'none'],
  holdA: 'rec', holdB: 'find', holdAB: 'vid',
  extraCmds: ['G:EXTRA 1', 'G:EXTRA 2', 'G:EXTRA 3', 'G:EXTRA 4']
};

const DEFAULT_DEV_CFG = {
  fullscreen: true, splashOn: true, splashMs: 4000,
  appTitle: '', appSub: '', accent: '', bgColor: '', uiScale: 100,
  txMode: 'auto', txDelayMs: 28, preScan: true, autoReconn: true, hbSec: 9, deadSec: 32,
  actLock: true, actSilent: true, actDnd: true,
  capScreen: true, capFront: true, capBack: true, capStamp: true,
  mouseSpeed: 5, mouseSmooth: 7, rmLatMs: 160, scrollPauseMode: 'tap',
  scrollDist: 540, saveX: 92, saveY: 78,
  cursorStyle: 'medium', cursorColor: '#39FF14',
  vidBack: false,
  customCss: '', customJs: ''
};

let devCfg = { ...DEFAULT_DEV_CFG };
try { devCfg = { ...DEFAULT_DEV_CFG, ...JSON.parse(localStorage.getItem(DEV_CFG_KEY) || '{}') }; } catch (e) {}

function cloneDefaultBtnCfg() {
  return {
    tapGapMs: DEFAULT_BTN_CFG.tapGapMs, holdAMs: DEFAULT_BTN_CFG.holdAMs,
    holdBMs: DEFAULT_BTN_CFG.holdBMs, holdABMs: DEFAULT_BTN_CFG.holdABMs,
    abDblMs: DEFAULT_BTN_CFG.abDblMs,
    a: [...DEFAULT_BTN_CFG.a], b: [...DEFAULT_BTN_CFG.b],
    holdA: DEFAULT_BTN_CFG.holdA, holdB: DEFAULT_BTN_CFG.holdB, holdAB: DEFAULT_BTN_CFG.holdAB,
    extraCmds: [...DEFAULT_BTN_CFG.extraCmds]
  };
}

let btnCfg = cloneDefaultBtnCfg();
try {
  const saved = JSON.parse(localStorage.getItem(BTN_CFG_KEY) || 'null');
  if (saved && typeof saved === 'object') {
    btnCfg = {
      ...cloneDefaultBtnCfg(), ...saved,
      a: Array.isArray(saved.a) && saved.a.length === 10 ? saved.a : [...DEFAULT_BTN_CFG.a],
      b: Array.isArray(saved.b) && saved.b.length === 10 ? saved.b : [...DEFAULT_BTN_CFG.b],
      extraCmds: Array.isArray(saved.extraCmds) && saved.extraCmds.length === 4 ? saved.extraCmds : [...DEFAULT_BTN_CFG.extraCmds]
    };
  }
} catch (e) {}

let prefs = { enabled: true, calls: true, callBuzz: true, wa: true, sms: true, other: false, maps: true, bat: true, remote: false, fastConn: true };
try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') }; } catch (e) {}
let userName = '';
try { userName = (localStorage.getItem(NAME_KEY) || '').trim(); } catch (e) {}

const modeState = {
  light: false, mic: false, compass: false, live: 0, mpu3d: false,
  theft: false, clap: false, eco: false, snd: false,
  flip: true, disp: true, shut: false, mode: 0, thresh: ''
};
// === CAP-BLE PART 1/12 END ===
// === CAP-BLE PART 2/12 START (V13.7 — CONFIG SYNC, RL LATENCY, UNLIMITED VIDEO & BUTTON STUDIO) ===
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const isOn = (id) => { const e = document.getElementById(id); return !!(e && (e.classList.contains('on') || e.classList.contains('red-on'))); };

const savePrefs = () => {
  try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {}
  if (IS_NATIVE) ChaosBg.syncPrefs({ ...prefs, userName: userName || 'OM' }).catch(() => {});
};

function computeOverrideMasks(cfg) {
  let maskA = 0, maskB = 0, maskH = 0;
  if (cfg.a[0] !== 'bit_next_anim') maskA |= 1;
  if (cfg.b[0] !== 'bit_next_mode') maskB |= 1;
  if (cfg.b[1] !== 'bit_txt_dnt') maskB |= 2;
  if (cfg.b[2] !== 'bit_txt_name') maskB |= 4;
  if (cfg.b[3] !== 'rm_cycle') maskB |= 8;
  if (cfg.holdA !== 'rec') maskH |= 1;
  if (cfg.holdB !== 'find') maskH |= 2;
  if (cfg.holdAB !== 'vid') maskH |= 4;
  return { maskA, maskB, maskH };
}

function syncBtnCfgToNativeAndBit(pushBle = true) {
  const { maskA, maskB, maskH } = computeOverrideMasks(btnCfg);
  if (IS_NATIVE) {
    ChaosBg.syncButtonConfig({
      mapJson: JSON.stringify(btnCfg),
      tapGapMs: Number(btnCfg.tapGapMs) || 440,
      holdAMs: Number(btnCfg.holdAMs) || 6000,
      holdBMs: Number(btnCfg.holdBMs) || 6000,
      holdABMs: Number(btnCfg.holdABMs) || 5000,
      abDblMs: Number(btnCfg.abDblMs) || 900,
      maskA, maskB, maskH
    }).catch(() => {});
    if (pushBle && bleConnected) {
      ChaosBg.nativeWrite({ text: `TM:${btnCfg.tapGapMs},${btnCfg.holdAMs},${btnCfg.holdBMs},${btnCfg.holdABMs},${btnCfg.abDblMs}` }).catch(() => {});
      setTimeout(() => { ChaosBg.nativeWrite({ text: `BO:${maskA},${maskB},${maskH}` }).catch(() => {}); }, 90);
      setTimeout(() => { ChaosBg.nativeWrite({ text: `RL:${Math.max(0, Math.min(350, parseInt(devCfg.rmLatMs, 10) || 0))}` }).catch(() => {}); }, 180);
    }
  }
}

function saveBtnCfg(nextBtn) {
  btnCfg = {
    ...cloneDefaultBtnCfg(), ...nextBtn,
    tapGapMs: Math.max(220, Math.min(900, parseInt(nextBtn.tapGapMs, 10) || 440)),
    holdAMs: Math.max(1000, Math.min(10000, parseInt(nextBtn.holdAMs, 10) || 6000)),
    holdBMs: Math.max(1000, Math.min(10000, parseInt(nextBtn.holdBMs, 10) || 6000)),
    holdABMs: Math.max(1000, Math.min(10000, parseInt(nextBtn.holdABMs, 10) || 5000)),
    abDblMs: Math.max(350, Math.min(1500, parseInt(nextBtn.abDblMs, 10) || 900)),
    a: Array.isArray(nextBtn.a) && nextBtn.a.length === 10 ? [...nextBtn.a] : [...DEFAULT_BTN_CFG.a],
    b: Array.isArray(nextBtn.b) && nextBtn.b.length === 10 ? [...nextBtn.b] : [...DEFAULT_BTN_CFG.b],
    extraCmds: Array.isArray(nextBtn.extraCmds) && nextBtn.extraCmds.length === 4 ? [...nextBtn.extraCmds] : [...DEFAULT_BTN_CFG.extraCmds]
  };
  try { localStorage.setItem(BTN_CFG_KEY, JSON.stringify(btnCfg)); } catch (e) {}
  syncBtnCfgToNativeAndBit(true);
}

function resetButtonsOnlyToDefault() {
  try { localStorage.removeItem(BTN_CFG_KEY); } catch (e) {}
  saveBtnCfg(cloneDefaultBtnCfg());
  fillBtnStudioRef();
  showToastRef('Normal button mappings & timings reset to default', false);
}

function saveDevCfg(nextCfg, pushRlBle = true) {
  const spd = Math.max(1, Math.min(10, parseInt(nextCfg.mouseSpeed, 10) || 5));
  const sm = Math.max(1, Math.min(10, parseInt(nextCfg.mouseSmooth, 10) || 7));
  const rlat = nextCfg.rmLatMs === 0 || nextCfg.rmLatMs === '0' ? 0 : Math.max(0, Math.min(350, parseInt(nextCfg.rmLatMs, 10) || 160));
  devCfg = { ...DEFAULT_DEV_CFG, ...nextCfg, mouseSpeed: spd, mouseSmooth: sm, rmLatMs: rlat };
  try { localStorage.setItem(DEV_CFG_KEY, JSON.stringify(devCfg)); } catch (e) {}
  if (IS_NATIVE) {
    ChaosBg.setFullscreen({ on: !!devCfg.fullscreen }).catch(() => {});
    ChaosBg.setCursorStyle({ style: devCfg.cursorStyle || 'medium', color: devCfg.cursorColor || '#39FF14' }).catch(() => {});
    ChaosBg.syncDevConfig({
      txMode: devCfg.txMode, txDelayMs: Number(devCfg.txDelayMs) || 28,
      preScan: !!devCfg.preScan, autoReconn: !!devCfg.autoReconn,
      hbSec: Number(devCfg.hbSec) || 9, deadSec: Number(devCfg.deadSec) || 32,
      actLock: !!devCfg.actLock, actSilent: !!devCfg.actSilent, actDnd: !!devCfg.actDnd,
      capScreen: !!devCfg.capScreen, capFront: !!devCfg.capFront, capBack: !!devCfg.capBack, capStamp: !!devCfg.capStamp,
      mouseSpeed: spd, mouseSmooth: sm, rmLatMs: rlat,
      scrollPauseMode: devCfg.scrollPauseMode === 'media' ? 'media' : 'tap',
      scrollDist: Number(devCfg.scrollDist) || 540,
      saveX: Number(devCfg.saveX) || 92, saveY: Number(devCfg.saveY) || 78,
      cursorStyle: devCfg.cursorStyle || 'medium', cursorColor: devCfg.cursorColor || '#39FF14',
      vidBack: !!devCfg.vidBack
    }).catch(() => {});
    if (pushRlBle && bleConnected) {
      ChaosBg.nativeWrite({ text: `RL:${rlat}` }).catch(() => {});
    }
  }
  applyDevConfigRef();
  syncRemoteModeUiRef();
}

function resetDevCfgToDefault() {
  try { localStorage.removeItem(DEV_CFG_KEY); localStorage.removeItem(BTN_CFG_KEY); } catch (e) {}
  saveBtnCfg(cloneDefaultBtnCfg());
  saveDevCfg({ ...DEFAULT_DEV_CFG });
  setTimeout(() => { try { location.reload(); } catch (e) {} }, 250);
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

function pushModeState() { if (IS_NATIVE) ChaosBg.syncModeState({ ...modeState }).catch(() => {}); }

function setRemoteModeState(mode, pushNative = true) {
  const m = Math.max(0, Math.min(3, parseInt(mode, 10) || 0));
  remoteMode = m;
  syncRemoteModeUiRef();
  if (pushNative && IS_NATIVE) {
    ChaosBg.setRemoteMode({ mode: m }).catch(() => {});
    showToastRef(`Remote Mode: ${REMOTE_MODE_NAMES[m]}`, false);
  }
}

function setVideoLens(useBack) {
  devCfg.vidBack = !!useBack;
  saveDevCfg(devCfg, false);
  showToastRef(`Video Camera: ${devCfg.vidBack ? 'BACK [B]' : 'FRONT [F]'} (Mic ON · Unlimited)`, false);
}

function triggerVideoClip(overrideBack = null) {
  if (!IS_NATIVE) return;
  const back = overrideBack === null ? !!devCfg.vidBack : !!overrideBack;
  ChaosBg.triggerFrontVideo({ back }).catch(() => {});
  showToastRef(videoRecActive ? 'Stopping video & saving...' : `5→1 countdown → UNLIMITED ${back ? 'BACK [B]' : 'FRONT [F]'} video (Mic ON)`, false);
}
// === CAP-BLE PART 2/12 END ===
// === CAP-BLE PART 3/12 START (V13.7 — FAST TX, DISCONNECT, SENSOR RESTORE & NATIVE HOOKS) ===
function clearRapidQueues(onlyPrefix = null) {
  for (const [k, t] of rapidTimers.entries()) {
    if (!onlyPrefix || k === onlyPrefix) {
      clearTimeout(t); rapidTimers.delete(k); rapidPending.delete(k);
    }
  }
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
  pushDevConsole('TX', line);
  ChaosBg.nativeWrite({ text: line }).catch(() => {});
}

function sendFastNative(cmd, up) {
  let key = null;
  if (up.startsWith('B:') || up.startsWith('V:') || up.startsWith('W:') || up.startsWith('F:')) key = up.slice(0, 2);
  else if (up.startsWith('E:') && cmd.length >= 27) key = 'E:';
  if (!key) {
    if (up === 'E:0') clearRapidQueues('E:');
    pushDevConsole('TX', cmd);
    return ChaosBg.nativeWrite({ text: cmd }).catch(() => {});
  }
  const now = Date.now(), last = rapidLastSent.get(key) || 0, gap = key === 'E:' ? 50 : 55, wait = gap - (now - last);
  if (wait <= 0 && !rapidTimers.has(key)) {
    rapidLastSent.set(key, now); pushDevConsole('TX', cmd);
    return ChaosBg.nativeWrite({ text: cmd }).catch(() => {});
  }
  rapidPending.set(key, cmd);
  if (!rapidTimers.has(key)) {
    rapidTimers.set(key, setTimeout(() => {
      rapidTimers.delete(key);
      const latest = rapidPending.get(key); rapidPending.delete(key);
      if (latest) { rapidLastSent.set(key, Date.now()); pushDevConsole('TX', latest); ChaosBg.nativeWrite({ text: latest }).catch(() => {}); }
    }, Math.max(20, wait)));
  }
  return Promise.resolve();
}

function forceFullDisconnect(reason = 'Disconnected cleanly') {
  manualDisc = true; bleConnected = false; recActive = false; videoRecActive = false; remoteMode = 0;
  lastDiscAt = Date.now(); activeRxEmit = null; clearRapidQueues();
  modeState.theft = false; modeState.clap = false; modeState.mode = 0;
  stopMpuRef(); muteInAppWebSiren(); pushModeState(); syncRemoteModeUiRef();
  if (IS_NATIVE) {
    ChaosBg.setRemoteMode({ mode: 0 }).catch(() => {});
    ChaosBg.findPhone({ on: false }).catch(() => {});
    ChaosBg.toggleRecord({ on: false }).catch(() => {});
    ChaosBg.nativeDisconnect().catch(() => {});
  }
  const fn = activeDiscFn; activeDiscFn = null;
  if (fn) setTimeout(() => { try { fn(true); } catch (e) {} }, 25);
  setConnVisual('disconnected');
  const lg = document.getElementById('chLog'); if (lg) lg.textContent = reason;
  const rd = document.getElementById('chRadar'); if (rd) rd.textContent = 'Native Engine: Disconnected';
}

function restoreActiveSensors() {
  readUiIntoModeState();
  if (!bleConnected) return;
  const { maskA, maskB, maskH } = computeOverrideMasks(btnCfg);
  const rlat = Math.max(0, Math.min(350, parseInt(devCfg.rmLatMs, 10) || 0));
  const cmds = [
    `TM:${btnCfg.tapGapMs},${btnCfg.holdAMs},${btnCfg.holdBMs},${btnCfg.holdABMs},${btnCfg.abDblMs}`,
    `BO:${maskA},${maskB},${maskH}`,
    `RL:${rlat}`
  ];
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
  cmds.forEach((c, idx) => setTimeout(() => sendNativeLine(c), 1200 + idx * 110));
}

if (IS_NATIVE) {
  ChaosBg.setFullscreen({ on: !!devCfg.fullscreen }).catch(() => {});
  ChaosBg.syncPrefs({ ...prefs, userName: userName || 'OM' }).catch(() => {});
  if (userName) ChaosBg.setUserName({ name: userName }).catch(() => {});
  syncBtnCfgToNativeAndBit(false);
  saveDevCfg(devCfg, false);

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
// === CAP-BLE PART 3/12 END ===
// === CAP-BLE PART 4/12 START (V13.7 — HEADER PILL, DISCONNECT BUTTON, TOAST & NATIVE SYNC) ===
if (IS_NATIVE) {
  let cachedPill = null, cachedConnBtn = null, toastTimer = 0;

  showToastRef = (msg, isErr = false) => {
    const el = document.getElementById('chLiveToast');
    if (!el || !msg) return;
    el.textContent = msg;
    el.style.borderColor = isErr ? '#ff2d55' : '#39ff14';
    el.style.color = isErr ? '#fecdd3' : '#d9f99d';
    el.style.display = 'block';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.display = 'none'; }, isErr ? 5500 : 2800);
  };

  function findHeaderPill() {
    if (cachedPill && document.body.contains(cachedPill)) return cachedPill;
    const direct = document.querySelector('#connStatus, #connBadge, #bleStatus, #statusPill, #connPill, .conn-pill, .status-pill');
    if (direct) { cachedPill = direct; return cachedPill; }
    for (const el of document.querySelectorAll('span, div')) {
      if (el.closest('button') || el.id === 'chaosReconnBar' || el.children.length > 2) continue;
      const t = (el.textContent || '').trim();
      if (t === 'Connected' || t === 'Disconnected' || t === 'Offline' || t === 'Reconnecting...') { cachedPill = el; return cachedPill; }
    }
    return null;
  }

  function findConnectButton() {
    if (cachedConnBtn && document.body.contains(cachedConnBtn)) return cachedConnBtn;
    const direct = document.querySelector('#btnConnect, #connectBtn, #bleConnectBtn, #btnBle, #btnConn');
    if (direct) { cachedConnBtn = direct; return cachedConnBtn; }
    for (const b of document.querySelectorAll('button')) {
      if (b.id === 'chDirectDiscBtn' || b.id === 'chaosHubBtn' || b.closest('#chaosHubModal,#chaosNameModal,#chaosReconnBar,#chDevPortal')) continue;
      const t = (b.textContent || '').trim().toLowerCase();
      if (t === 'connect' || t === 'disconnect' || t === 'connecting...' || t === 'reconnect') { cachedConnBtn = b; return cachedConnBtn; }
    }
    return null;
  }
  findConnectButtonRef = findConnectButton;

  function mountDisconnectButton(state) {
    const connBtn = findConnectButton();
    if (!connBtn || !connBtn.parentNode) return;
    let disc = document.getElementById('chDirectDiscBtn');
    if (!disc) {
      disc = document.createElement('button');
      disc.id = 'chDirectDiscBtn'; disc.type = 'button'; disc.textContent = 'Disconnect';
      disc.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); forceFullDisconnect('Disconnected from header button'); });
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
      if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length > 0) { n.nodeValue = ' ' + label; textUpdated = true; }
      else if (n.nodeType === 1) {
        const nt = (n.textContent || '').trim();
        if (!nt) { n.style.background = dotColor; n.style.boxShadow = `0 0 8px ${dotColor}`; }
        else if (nt === 'Connected' || nt === 'Disconnected' || nt === 'Offline' || nt === 'Reconnecting...') { n.textContent = label; textUpdated = true; }
      }
    }
    if (!textUpdated) el.textContent = label;
  }

  setConnVisual = (state) => {
    const bar = document.getElementById('chaosReconnBar'), pill = findHeaderPill();
    if (state === 'reconnecting') { if (bar) bar.style.display = 'flex'; setPillLabel(pill, 'Reconnecting...', '#f59e0b'); }
    else if (state === 'connected') { if (bar) bar.style.display = 'none'; setPillLabel(pill, 'Connected', '#26de81'); }
    else { if (bar) bar.style.display = 'none'; setPillLabel(pill, 'Offline', '#ff2d55'); }
    mountDisconnectButton(state);
  };

  syncNativeOnOpenRef = async () => {
    try {
      const st = await ChaosBg.getNativeState().catch(() => null);
      if (!st) return;
      if (typeof st.rec === 'boolean') recActive = st.rec;
      if (typeof st.videoRec === 'boolean') videoRecActive = st.videoRec;
      if (typeof st.remoteMode === 'number') { remoteMode = st.remoteMode; syncRemoteModeUiRef(); }
      if (st.connected) { bleConnected = true; manualDisc = false; lastRealRxAt = Date.now(); setConnVisual('connected'); }
      else if (st.reconnecting) { bleConnected = false; manualDisc = false; setConnVisual('reconnecting'); }
    } catch (e) {}
  };

  requestFirstRunPermsRef = () => {
    if (!localStorage.getItem('chaos_v11_perms_v2')) {
      localStorage.setItem('chaos_v11_perms_v2', '1');
      ChaosBg.requestAllPermissions().catch(() => {});
    }
  };

  openNameModal = (forceFirst = false) => {
    const m = document.getElementById('chaosNameModal'), inp = document.getElementById('chNameInp'), cancel = document.getElementById('chNameCancel');
    if (!m || !inp) return;
    inp.value = userName || '';
    if (cancel) cancel.style.display = forceFirst && !userName ? 'none' : 'inline-block';
    m.style.display = 'flex';
    setTimeout(() => { try { inp.focus(); } catch (e) {} }, 120);
  };
}
// === CAP-BLE PART 4/12 END ===
// === CAP-BLE PART 5/12 START (V13.7 — 4S HEX/LASER SPLASH, RECONNECT BAR & OWNER NAME MODAL) ===
if (IS_NATIVE) {
  function mountSplashAndName() {
    let skipSplash = false, autoConn = false;
    try {
      skipSplash = sessionStorage.getItem('chaos_skip_splash') === '1';
      if (skipSplash) sessionStorage.removeItem('chaos_skip_splash');
      autoConn = sessionStorage.getItem('chaos_auto_conn') === '1';
      if (autoConn) sessionStorage.removeItem('chaos_auto_conn');
    } catch (e) {}

    if (!document.getElementById('chaos-splash-css')) {
      const s = document.createElement('style');
      s.id = 'chaos-splash-css';
      s.textContent = `
        html,body{background-color:#070a12!important;margin:0!important;padding-top:0!important;min-height:100vh}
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
        #chLiveToast{position:fixed;left:50%;bottom:138px;transform:translateX(-50%);z-index:10020;display:none;max-width:88vw;padding:8px 14px;border-radius:999px;background:rgba(7,10,18,.95);border:1px solid #39ff14;color:#d9f99d;font:700 11.5px/1.25 monospace;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.6);pointer-events:none}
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
        #chaosReconnBar{position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:9997;display:none;align-items:center;gap:8px;padding:6px 10px 6px 13px;border-radius:999px;background:rgba(15,23,42,.96);border:1px solid rgba(245,158,11,.65);color:#fde68a;font:700 12px/1 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45)}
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

    if (document.body && !document.getElementById('chLiveToast')) {
      const tt = document.createElement('div'); tt.id = 'chLiveToast'; document.body.appendChild(tt);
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
        if (saveUserName(inp.value)) { nm.style.display = 'none'; requestFirstRunPermsRef(); }
        else { inp.style.borderColor = '#ff2d55'; inp.placeholder = 'Please type your name'; }
      });
    }

    const dur = Math.max(0, Math.min(6000, Number(devCfg.splashMs) || 4000));
    if (document.body && !skipSplash && devCfg.splashOn && dur >= 500 && !document.getElementById('chaosSplash')) {
      const sp = document.createElement('div');
      sp.id = 'chaosSplash';
      sp.innerHTML = `<div class="cs-grid"></div>
        <div class="cs-stage">
          <div class="cs-glow"></div><div class="cs-ring1"></div><div class="cs-ring2"></div><div class="cs-laser"></div>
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
        <div class="cs-bar"><div class="cs-fill" style="animation-duration:${Math.max(400, dur - 550)}ms"></div></div>`;
      document.body.appendChild(sp);
      setTimeout(() => {
        sp.classList.add('out');
        setTimeout(() => {
          try { sp.remove(); } catch (e) {}
          if (!userName) openNameModal(true); else requestFirstRunPermsRef();
          syncNativeOnOpenRef();
        }, 450);
      }, Math.max(300, dur - 450));
    } else {
      setTimeout(() => {
        if (!userName) openNameModal(true); else requestFirstRunPermsRef();
        syncNativeOnOpenRef();
        if (autoConn) setTimeout(() => { const cb = findConnectButtonRef(); if (cb && !bleConnected) cb.click(); }, 320);
      }, 120);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountSplashAndName);
  else mountSplashAndName();
}
// === CAP-BLE PART 5/12 END ===
// === CAP-BLE PART 6/12 START (V13.7 — DEV PORTAL 1/3: CONSOLE, CSS/JS & SLIDER CONTROLS HTML) ===
let customJsRan = false;
const consoleLines = [];

if (IS_NATIVE) {
  pushDevConsole = (dir, msg) => {
    const t = new Date().toTimeString().slice(0, 8);
    consoleLines.push(`[${t}] ${dir}: ${msg}`);
    if (consoleLines.length > 16) consoleLines.shift();
    const el = document.getElementById('chDevLog');
    if (el) el.textContent = consoleLines.join('\n');
  };

  applyDevConfigRef = () => {
    let ov = document.getElementById('chDevOverrideCss');
    if (!ov) { ov = document.createElement('style'); ov.id = 'chDevOverrideCss'; (document.head || document.documentElement).appendChild(ov); }
    let rules = '';
    if (devCfg.bgColor && /^#[0-9a-f]{3,8}$/i.test(devCfg.bgColor.trim())) rules += `html,body{background:${devCfg.bgColor.trim()}!important}\n`;
    if (devCfg.accent && /^#[0-9a-f]{3,8}$/i.test(devCfg.accent.trim())) {
      const ac = devCfg.accent.trim();
      rules += `:root{--accent:${ac};--red:${ac};--primary:${ac}}\n#chaosHubDot,.ch-bt.red,.cs-pill{background:${ac}!important}\n`;
    }
    const sc = Number(devCfg.uiScale) || 100;
    if (sc !== 100 && sc >= 80 && sc <= 120) rules += `body{zoom:${(sc / 100).toFixed(2)}}\n`;
    if (devCfg.customCss && devCfg.customCss.trim()) rules += devCfg.customCss + '\n';
    ov.textContent = rules;

    if (devCfg.appTitle && devCfg.appTitle.trim()) {
      const h1 = document.querySelector('header h1, .app-title, .hdr-title, .brand-title');
      if (h1) h1.textContent = devCfg.appTitle.trim();
    }
    if (devCfg.appSub && devCfg.appSub.trim()) {
      const sub = document.querySelector('header p, .app-sub, .hdr-sub, .brand-sub');
      if (sub) sub.textContent = devCfg.appSub.trim();
    }
    if (!customJsRan && devCfg.customJs && devCfg.customJs.trim()) {
      customJsRan = true;
      try { new Function('ChaosBg', 'sendNativeLine', 'devCfg', 'btnCfg', devCfg.customJs)(ChaosBg, sendNativeLine, devCfg, btnCfg); }
      catch (e) { pushDevConsole('JS ERR', e && e.message ? e.message : String(e)); }
    }
  };
}

function buildDevPortalTopHtml(optsHtml, tapRowsA, tapRowsB) {
  return `
    <div class="ch-dev-hdr">
      <div><div class="ch-dev-tag">LIVE OVERRIDE ENGINE · V13.7</div><div class="ch-dev-ttl">Developer Portal</div></div>
      <button type="button" id="chDevResetTop" class="ch-dev-btn red sm">Reset All</button>
    </div>
    <div class="ch-dev-sub">Glowing 120Hz Air Mouse (Speed &amp; Smoothness 1–10), Cat Exit Anim, Unlimited Video (Mic Always ON), Manual Remote Latency &amp; Button Studio.</div>
    <div class="ch-dev-sec">V13.7 Remote Modes, Unlimited Video (Mic ON) &amp; Glowing Cursors</div>
    <div class="ch-rm-row" id="dvRmRow">
      <button type="button" class="ch-rm-btn" data-rm="0">Off</button>
      <button type="button" class="ch-rm-btn" data-rm="1">Media</button>
      <button type="button" class="ch-rm-btn" data-rm="2">Scroll</button>
      <button type="button" class="ch-rm-btn" data-rm="3">Air Mouse</button>
    </div>
    <div class="ch-rm-row">
      <button type="button" class="ch-rm-btn" data-vlens="front">Cam: Front [F]</button>
      <button type="button" class="ch-rm-btn" data-vlens="back">Cam: Back [B]</button>
      <button type="button" class="ch-rm-btn vid" id="dvVidNow">Start Video (No Limit)</button>
    </div>
    <div class="ch-dev-grid2">
      <label class="ch-dev-fld"><span>Glowing Cursor (5 Types)</span>
        <select id="dvCurStyle">
          <option value="mini">1. Mini (Neon Dot)</option>
          <option value="medium">2. Medium (Crosshair)</option>
          <option value="round">3. Round (Halo Circle)</option>
          <option value="ghost">4. Ghost (Spectral Ring)</option>
          <option value="transparent">5. Transparent (Glass Glow)</option>
        </select>
      </label>
      <label class="ch-dev-fld"><span>Cursor Glow Color</span>
        <div class="ch-col-row"><input type="color" id="dvCurPick" value="#39FF14" style="width:42px;padding:2px;height:34px"><input type="text" id="dvCurCol" placeholder="#39FF14"></div>
      </label>
    </div>
    <div class="ch-rng-box">
      <div class="ch-rng-hdr"><span>Air Mouse Speed (1–10)</span><b id="dvMouseSpdVal">5</b></div>
      <input type="range" id="dvMouseSpd" min="1" max="10" step="1" value="5">
      <div class="ch-rng-hdr"><span>Air Mouse Smoothness / Stability (1–10)</span><b id="dvMouseSmVal">7</b></div>
      <input type="range" id="dvMouseSm" min="1" max="10" step="1" value="7">
      <div class="ch-rng-hdr"><span>Remote Latency (Media/Scroll/Mouse ONLY)</span><b id="dvRmLatVal">160 ms</b></div>
      <input type="range" id="dvRmLat" min="0" max="350" step="10" value="160">
      <div class="ch-rng-note">0 ms = Instant Press (no release wait; skips 2×–4×). 120–180 ms = Near-Instant + all 2×/3×/4× taps active. Normal mode untouched.</div>
    </div>
    <div class="ch-dev-grid2">
      <label class="ch-dev-fld"><span>Scroll 4×B Pause/Play</span>
        <select id="dvScPause">
          <option value="tap">Center Tap (Reels/Shorts)</option>
          <option value="media">Media Play/Pause Key</option>
        </select>
      </label>
      <label class="ch-dev-fld"><span>Scroll Swipe (px)</span><input type="number" id="dvScrollDist" min="150" max="1200" step="30"></label>
      <label class="ch-dev-fld"><span>Save Reel Fallback X%</span><input type="number" id="dvSaveX" min="5" max="99" step="1"></label>
      <label class="ch-dev-fld"><span>Save Reel Fallback Y%</span><input type="number" id="dvSaveY" min="5" max="99" step="1"></label>
    </div>
    <div class="ch-dev-sec"><span>Button Studio (1–10 Taps, Timings &amp; 4 Extra Modes)</span><button type="button" id="dvBtnResetMini" class="ch-dev-btn red sm" style="float:right;margin-top:-4px">Reset Buttons Only</button></div>
    <div class="ch-dev-grid2">
      <label class="ch-dev-fld"><span>Multi-Tap Wait (ms)</span><input type="number" id="bmTapGap" min="220" max="900" step="20"></label>
      <label class="ch-dev-fld"><span>A+B Double-Tap (ms)</span><input type="number" id="bmAbDbl" min="350" max="1500" step="50"></label>
      <label class="ch-dev-fld"><span>Hold A Time (ms)</span><input type="number" id="bmHoldAMs" min="1000" max="10000" step="500"></label>
      <label class="ch-dev-fld"><span>Hold B Time (ms)</span><input type="number" id="bmHoldBMs" min="1000" max="10000" step="500"></label>
      <label class="ch-dev-fld"><span>Hold A+B Time (ms)</span><input type="number" id="bmHoldABMs" min="1000" max="10000" step="500"></label>
      <label class="ch-dev-fld"><span>Hold A+B Action</span><select id="bmHoldAB">${optsHtml}</select></label>
      <label class="ch-dev-fld"><span>Hold A Action</span><select id="bmHoldA">${optsHtml}</select></label>
      <label class="ch-dev-fld"><span>Hold B Action</span><select id="bmHoldB">${optsHtml}</select></label>
    </div>
    <details class="ch-dev-det"><summary>Button A Custom Taps (1×A to 10×A)</summary><div class="ch-dev-grid2">${tapRowsA}</div></details>
    <details class="ch-dev-det"><summary>Button B Custom Taps (1×B to 10×B)</summary><div class="ch-dev-grid2">${tapRowsB}</div></details>
    <details class="ch-dev-det"><summary>4 Extra Future Modes (UART Commands)</summary>
      <div class="ch-dev-grid2">
        <label class="ch-dev-fld"><span>Extra 1 Command</span><input type="text" id="bmEx1" placeholder="G:EXTRA 1"></label>
        <label class="ch-dev-fld"><span>Extra 2 Command</span><input type="text" id="bmEx2" placeholder="G:EXTRA 2"></label>
        <label class="ch-dev-fld"><span>Extra 3 Command</span><input type="text" id="bmEx3" placeholder="G:EXTRA 3"></label>
        <label class="ch-dev-fld"><span>Extra 4 Command</span><input type="text" id="bmEx4" placeholder="G:EXTRA 4"></label>
      </div>
    </details>
    <button type="button" id="dvBtnSave" class="ch-dev-btn pri" style="width:100%;margin-top:8px">Save Button Studio &amp; Sync micro:bit</button>`;
}
// === CAP-BLE PART 6/12 END ===
// === CAP-BLE PART 7/12 START (V13.7 — DEV PORTAL 2/3: BOTTOM HTML & FIELD FILLERS) ===
function buildDevPortalBottomHtml() {
  return `
    <div class="ch-dev-sec">Display &amp; Branding</div>
    <label class="ch-dev-row"><span>Always Full-Screen (True Edge-to-Edge)</span><input type="checkbox" id="dvFull"></label>
    <label class="ch-dev-row"><span>Entry Splash Animation</span><input type="checkbox" id="dvSplOn"></label>
    <div class="ch-dev-grid2">
      <label class="ch-dev-fld"><span>Splash Duration (ms)</span><input type="number" id="dvSplMs" min="0" max="6000" step="200"></label>
      <label class="ch-dev-fld"><span>UI Scale (%)</span><input type="number" id="dvScale" min="80" max="120" step="5"></label>
      <label class="ch-dev-fld"><span>Accent Hex</span><input type="text" id="dvAccent" placeholder="#FF2D55"></label>
      <label class="ch-dev-fld"><span>Bg Hex</span><input type="text" id="dvBg" placeholder="#070A12"></label>
      <label class="ch-dev-fld"><span>Header Title Override</span><input type="text" id="dvTitle" placeholder="CHAOS PROMISE"></label>
      <label class="ch-dev-fld"><span>Owner Name</span><input type="text" id="dvOwner" placeholder="OM"></label>
    </div>
    <div class="ch-dev-sec">Bluetooth &amp; TX Engine</div>
    <div class="ch-dev-grid2">
      <label class="ch-dev-fld"><span>TX Write Mode</span><select id="dvTxMode"><option value="auto">Auto-Probe (Best)</option><option value="nr">Force No-Response</option><option value="rsp">Force Write With Response</option></select></label>
      <label class="ch-dev-fld"><span>TX Delay (ms)</span><input type="number" id="dvTxDelay" min="10" max="150"></label>
      <label class="ch-dev-fld"><span>Heartbeat (sec)</span><input type="number" id="dvHb" min="5" max="30"></label>
      <label class="ch-dev-fld"><span>Watchdog Timeout (sec)</span><input type="number" id="dvDead" min="15" max="90"></label>
    </div>
    <label class="ch-dev-row"><span>BLE Pre-Scan Before Connect</span><input type="checkbox" id="dvPreScan"></label>
    <label class="ch-dev-row"><span>Native Auto-Reconnect on Signal Drop</span><input type="checkbox" id="dvAutoRec"></label>
    <div class="ch-dev-sec">Button Triggers &amp; 4×A 3-Pic Camera</div>
    <label class="ch-dev-row"><span>2×A Lock Phone Screen</span><input type="checkbox" id="dvLock"></label>
    <label class="ch-dev-row"><span>3×A Silent / Sound Toggle</span><input type="checkbox" id="dvSilent"></label>
    <label class="ch-dev-row"><span>5×A Do Not Disturb Toggle</span><input type="checkbox" id="dvDnd"></label>
    <label class="ch-dev-row"><span>4×A Pic 1: Screenshot</span><input type="checkbox" id="dvCapScr"></label>
    <label class="ch-dev-row"><span>4×A Pic 2: Front Camera [F]</span><input type="checkbox" id="dvCapF"></label>
    <label class="ch-dev-row"><span>4×A Pic 3: Back Camera [B]</span><input type="checkbox" id="dvCapB"></label>
    <label class="ch-dev-row"><span>Date/Time + [F]/[B] Stamp on Photos</span><input type="checkbox" id="dvStamp"></label>
    <div class="ch-dev-sec">Live Raw UART Command &amp; Monitor</div>
    <div class="ch-dev-cmdrow"><input type="text" id="dvRawCmd" placeholder="Command e.g. P:1, D:0, G:HELLO, S" /><button type="button" id="dvRawSend" class="ch-dev-btn pri">Send</button></div>
    <pre id="chDevLog" class="ch-dev-console">Waiting for UART TX/RX...</pre>
    <div class="ch-dev-sec">Live Custom CSS / Custom JS</div>
    <label class="ch-dev-fld full"><span>Custom CSS</span><textarea id="dvCss" rows="3" placeholder=".card { border-color: #ff2d55 !important; }"></textarea></label>
    <label class="ch-dev-fld full"><span>Custom JS</span><textarea id="dvJs" rows="3" placeholder="// e.g. sendNativeLine('G:HELLO');"></textarea></label>
    <div class="ch-dev-actions">
      <button type="button" id="dvApply" class="ch-dev-btn grn">Save &amp; Apply All</button>
      <button type="button" id="dvExport" class="ch-dev-btn">Copy Config JSON</button>
      <button type="button" id="dvReset" class="ch-dev-btn red">Reset All to Default</button>
    </div>
    <div id="dvStatus" class="ch-dev-status">Ready · All changes save locally on device</div>`;
}

function formatLatencyLbl(ms) {
  const v = Math.max(0, Math.min(350, parseInt(ms, 10) || 0));
  return v === 0 ? '0 ms (INSTANT)' : `${v} ms`;
}

function fillDevPortalFields() {
  const g = (id) => document.getElementById(id);
  if (!g('dvFull')) return;
  g('dvFull').checked = !!devCfg.fullscreen; g('dvSplOn').checked = !!devCfg.splashOn;
  g('dvSplMs').value = devCfg.splashMs; g('dvScale').value = devCfg.uiScale;
  g('dvAccent').value = devCfg.accent || ''; g('dvBg').value = devCfg.bgColor || '';
  g('dvTitle').value = devCfg.appTitle || ''; g('dvOwner').value = userName || 'OM';
  g('dvTxMode').value = devCfg.txMode || 'auto'; g('dvTxDelay').value = devCfg.txDelayMs;
  g('dvHb').value = devCfg.hbSec; g('dvDead').value = devCfg.deadSec;
  g('dvPreScan').checked = !!devCfg.preScan; g('dvAutoRec').checked = !!devCfg.autoReconn;
  g('dvLock').checked = !!devCfg.actLock; g('dvSilent').checked = !!devCfg.actSilent; g('dvDnd').checked = !!devCfg.actDnd;
  g('dvCapScr').checked = !!devCfg.capScreen; g('dvCapF').checked = !!devCfg.capFront; g('dvCapB').checked = !!devCfg.capBack; g('dvStamp').checked = !!devCfg.capStamp;
  const spd = Math.max(1, Math.min(10, parseInt(devCfg.mouseSpeed, 10) || 5));
  const sm = Math.max(1, Math.min(10, parseInt(devCfg.mouseSmooth, 10) || 7));
  const rlat = devCfg.rmLatMs === 0 ? 0 : Math.max(0, Math.min(350, parseInt(devCfg.rmLatMs, 10) || 160));
  g('dvMouseSpd').value = spd; g('dvMouseSpdVal').textContent = `${spd} / 10`;
  g('dvMouseSm').value = sm; g('dvMouseSmVal').textContent = `${sm} / 10`;
  g('dvRmLat').value = rlat; g('dvRmLatVal').textContent = formatLatencyLbl(rlat);
  g('dvScPause').value = devCfg.scrollPauseMode === 'media' ? 'media' : 'tap';
  g('dvScrollDist').value = devCfg.scrollDist ?? 540;
  g('dvSaveX').value = devCfg.saveX ?? 92; g('dvSaveY').value = devCfg.saveY ?? 78;
  g('dvCurStyle').value = devCfg.cursorStyle || 'medium';
  const col = /^#[0-9a-f]{6}$/i.test(devCfg.cursorColor || '') ? devCfg.cursorColor : '#39FF14';
  g('dvCurPick').value = col; g('dvCurCol').value = col;
  g('dvCss').value = devCfg.customCss || ''; g('dvJs').value = devCfg.customJs || '';
  fillBtnStudioRef();
}
// === CAP-BLE PART 7/12 END ===
// === CAP-BLE PART 8/12 START (V13.7 — DEV PORTAL 3/3: MOUNT, LIVE SLIDERS & SAVE) ===
if (IS_NATIVE) {
  function findManualPane() {
    const exact = document.querySelector('#pane-manual, #manualPane, [data-pane="manual"]');
    if (exact) return exact;
    for (const el of document.querySelectorAll('[id*="manual" i]')) {
      if (el.tagName === 'BUTTON' || el.closest('nav, .nav, .tabs, .bottom-nav, header')) continue;
      return el;
    }
    const panes = document.querySelectorAll('.pane, .tab-pane, section[id^="pane-"]');
    return panes.length ? panes[panes.length - 1] : null;
  }

  function mountDeveloperPortal() {
    if (document.getElementById('chDevPortal')) return;
    const host = findManualPane();
    if (!host) return;

    const optsHtml = BTN_ACTION_OPTIONS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
    let tapRowsA = '', tapRowsB = '';
    for (let i = 1; i <= 10; i++) {
      tapRowsA += `<label class="ch-dev-fld"><span>${i}× Button A</span><select id="bmA${i}">${optsHtml}</select></label>`;
      tapRowsB += `<label class="ch-dev-fld"><span>${i}× Button B</span><select id="bmB${i}">${optsHtml}</select></label>`;
    }

    const card = document.createElement('div');
    card.id = 'chDevPortal'; card.className = 'card';
    card.innerHTML = buildDevPortalTopHtml(optsHtml, tapRowsA, tapRowsB) + buildDevPortalBottomHtml();
    host.prepend(card);

    const g = (id) => document.getElementById(id);
    fillBtnStudioRef = () => {
      if (!g('bmTapGap')) return;
      g('bmTapGap').value = btnCfg.tapGapMs; g('bmAbDbl').value = btnCfg.abDblMs;
      g('bmHoldAMs').value = btnCfg.holdAMs; g('bmHoldBMs').value = btnCfg.holdBMs; g('bmHoldABMs').value = btnCfg.holdABMs;
      g('bmHoldA').value = btnCfg.holdA; g('bmHoldB').value = btnCfg.holdB; g('bmHoldAB').value = btnCfg.holdAB;
      for (let i = 1; i <= 10; i++) { g(`bmA${i}`).value = btnCfg.a[i - 1] || 'none'; g(`bmB${i}`).value = btnCfg.b[i - 1] || 'none'; }
      for (let k = 1; k <= 4; k++) g(`bmEx${k}`).value = btnCfg.extraCmds[k - 1] || `G:EXTRA ${k}`;
    };
    fillDevPortalFields();

    const setSt = (m) => { const s = g('dvStatus'); if (s) s.textContent = m; };
    g('dvCurPick').addEventListener('input', (e) => { g('dvCurCol').value = e.target.value.toUpperCase(); ChaosBg.setCursorStyle({ style: g('dvCurStyle').value, color: e.target.value }).catch(() => {}); });
    g('dvCurStyle').addEventListener('change', (e) => { ChaosBg.setCursorStyle({ style: e.target.value, color: g('dvCurCol').value || '#39FF14' }).catch(() => {}); });

    g('dvMouseSpd').addEventListener('input', (e) => { g('dvMouseSpdVal').textContent = `${e.target.value} / 10`; });
    g('dvMouseSpd').addEventListener('change', (e) => { devCfg.mouseSpeed = parseInt(e.target.value, 10) || 5; saveDevCfg(devCfg, false); setSt(`Air Mouse Speed: ${devCfg.mouseSpeed}/10`); });
    g('dvMouseSm').addEventListener('input', (e) => { g('dvMouseSmVal').textContent = `${e.target.value} / 10`; });
    g('dvMouseSm').addEventListener('change', (e) => { devCfg.mouseSmooth = parseInt(e.target.value, 10) || 7; saveDevCfg(devCfg, false); setSt(`Air Mouse Smoothness: ${devCfg.mouseSmooth}/10`); });
    g('dvRmLat').addEventListener('input', (e) => { g('dvRmLatVal').textContent = formatLatencyLbl(e.target.value); });
    g('dvRmLat').addEventListener('change', (e) => { devCfg.rmLatMs = parseInt(e.target.value, 10) || 0; saveDevCfg(devCfg, true); setSt(`Remote Latency synced: ${formatLatencyLbl(devCfg.rmLatMs)}`); });

    g('dvRmRow').addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-rm]') : null; if (!b) return; const m = parseInt(b.getAttribute('data-rm'), 10) || 0; setRemoteModeState(m, true); setSt(`Remote Mode set: ${REMOTE_MODE_NAMES[m]}`); });
    card.addEventListener('click', (e) => { const vl = e.target && e.target.closest ? e.target.closest('[data-vlens]') : null; if (!vl) return; setVideoLens(vl.getAttribute('data-vlens') === 'back'); setSt(`Video camera set: ${devCfg.vidBack ? 'BACK [B]' : 'FRONT [F]'} (Mic ON)`); });
    g('dvVidNow').addEventListener('click', () => { triggerVideoClip(); setSt(videoRecActive ? 'Stopping unlimited video...' : `Starting unlimited ${devCfg.vidBack ? 'BACK' : 'FRONT'} video (Mic ON)...`); });

    const readBtnStudio = () => {
      const a = [], b = [], extraCmds = [];
      for (let i = 1; i <= 10; i++) { a.push(g(`bmA${i}`).value); b.push(g(`bmB${i}`).value); }
      for (let k = 1; k <= 4; k++) extraCmds.push((g(`bmEx${k}`).value || `G:EXTRA ${k}`).trim());
      return {
        tapGapMs: parseInt(g('bmTapGap').value, 10) || 440, abDblMs: parseInt(g('bmAbDbl').value, 10) || 900,
        holdAMs: parseInt(g('bmHoldAMs').value, 10) || 6000, holdBMs: parseInt(g('bmHoldBMs').value, 10) || 6000, holdABMs: parseInt(g('bmHoldABMs').value, 10) || 5000,
        holdA: g('bmHoldA').value, holdB: g('bmHoldB').value, holdAB: g('bmHoldAB').value, a, b, extraCmds
      };
    };

    g('dvBtnSave').addEventListener('click', () => { saveBtnCfg(readBtnStudio()); setSt('Button Studio (1–10 taps & timings) saved & synced!'); showToastRef('Button Studio saved & synced', false); });
    g('dvBtnResetMini').addEventListener('click', () => { resetButtonsOnlyToDefault(); setSt('Normal button mappings & timings restored to default.'); });

    g('dvApply').addEventListener('click', () => {
      const ownerVal = (g('dvOwner').value || '').trim();
      if (ownerVal) saveUserName(ownerVal);
      customJsRan = false;
      saveBtnCfg(readBtnStudio());
      const curHex = /^#[0-9a-f]{6}$/i.test((g('dvCurCol').value || '').trim()) ? g('dvCurCol').value.trim() : '#39FF14';
      saveDevCfg({
        fullscreen: g('dvFull').checked, splashOn: g('dvSplOn').checked,
        splashMs: Math.max(0, Math.min(6000, parseInt(g('dvSplMs').value, 10) || 4000)),
        uiScale: Math.max(80, Math.min(120, parseInt(g('dvScale').value, 10) || 100)),
        accent: g('dvAccent').value.trim(), bgColor: g('dvBg').value.trim(), appTitle: g('dvTitle').value.trim(),
        txMode: g('dvTxMode').value, txDelayMs: Math.max(10, Math.min(150, parseInt(g('dvTxDelay').value, 10) || 28)),
        hbSec: Math.max(5, Math.min(30, parseInt(g('dvHb').value, 10) || 9)), deadSec: Math.max(15, Math.min(90, parseInt(g('dvDead').value, 10) || 32)),
        preScan: g('dvPreScan').checked, autoReconn: g('dvAutoRec').checked,
        actLock: g('dvLock').checked, actSilent: g('dvSilent').checked, actDnd: g('dvDnd').checked,
        capScreen: g('dvCapScr').checked, capFront: g('dvCapF').checked, capBack: g('dvCapB').checked, capStamp: g('dvStamp').checked,
        mouseSpeed: Math.max(1, Math.min(10, parseInt(g('dvMouseSpd').value, 10) || 5)),
        mouseSmooth: Math.max(1, Math.min(10, parseInt(g('dvMouseSm').value, 10) || 7)),
        rmLatMs: parseInt(g('dvRmLat').value, 10) || 0,
        scrollPauseMode: g('dvScPause').value === 'media' ? 'media' : 'tap',
        scrollDist: Math.max(150, Math.min(1200, parseInt(g('dvScrollDist').value, 10) || 540)),
        saveX: Math.max(5, Math.min(99, parseInt(g('dvSaveX').value, 10) || 92)),
        saveY: Math.max(5, Math.min(99, parseInt(g('dvSaveY').value, 10) || 78)),
        cursorStyle: g('dvCurStyle').value || 'medium', cursorColor: curHex,
        vidBack: !!devCfg.vidBack,
        customCss: g('dvCss').value, customJs: g('dvJs').value
      }, true);
      setSt('Saved & applied live! Air Mouse, Latency, Video & Button Studio updated.');
    });

    g('dvRawSend').addEventListener('click', () => { const cmd = (g('dvRawCmd').value || '').trim(); if (!cmd) return; sendNativeLine(cmd); setSt('Sent raw command: ' + cmd); });
    g('dvExport').addEventListener('click', async () => {
      const txt = JSON.stringify({ devCfg, btnCfg, prefs, userName }, null, 2);
      try { await navigator.clipboard.writeText(txt); setSt('Config JSON copied to clipboard!'); }
      catch (e) { setSt('JSON ready in console log'); pushDevConsole('CFG', txt.slice(0, 180)); }
    });
    const doReset = () => { setSt('Resetting to factory defaults...'); resetDevCfgToDefault(); };
    g('dvReset').addEventListener('click', doReset);
    g('chDevResetTop').addEventListener('click', doReset);
    syncRemoteModeUiRef();
  }

  const bootDev = () => { applyDevConfigRef(); mountDeveloperPortal(); setTimeout(mountDeveloperPortal, 700); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootDev); else bootDev();
}
// === CAP-BLE PART 8/12 END ===
// === CAP-BLE PART 9/12 START (V13.7 — STYLES, SLIDER CSS + MASTER SENSOR SWITCH) ===
if (IS_NATIVE) {
  let sensBusy = false;

  function updateMasterSensUI() {
    let onCnt = 0;
    ['swLight', 'swMic', 'swCompass', 'sw3d'].forEach(id => { if (isOn(id)) onCnt++; });
    const inst = isOn('swInst'), live = isOn('swLive2s');
    const st = document.getElementById('chSensStat');
    if (st) st.textContent = `${onCnt}/4 ON · ${inst ? 'INSTANT' : (live ? 'LIVE 2S' : 'MANUAL')}`;
    const q3 = document.getElementById('ch3dQ');
    if (q3) { const m3 = isOn('sw3d'); q3.classList.toggle('on', m3); q3.textContent = m3 ? '3D MPU: ON' : '3D MPU: OFF'; }
  }

  async function setAllSensors(turnOn) {
    if (sensBusy) return;
    sensBusy = true;
    const targets = turnOn ? ['swLight', 'swMic', 'swCompass', 'swInst'] : ['swInst', 'swLive2s', 'swLight', 'swMic', 'swCompass', 'sw3d'];
    try {
      for (const id of targets) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (isOn(id) !== turnOn) { el.click(); await sleep(120); }
      }
      if (turnOn) { await sleep(120); const ro = document.getElementById('btnReadOnce'); if (ro) ro.click(); }
    } finally { sensBusy = false; updateMasterSensUI(); readUiIntoModeState(); }
  }

  const injectStylesAndSens = () => {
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
        .ch-rm-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
        .ch-rm-btn{flex:1 1 auto;padding:7px 8px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);color:#e2e8f0;font:700 11px/1 system-ui,sans-serif}
        .ch-rm-btn.on{background:#ff2d55;border-color:#ff2d55;color:#fff}
        .ch-rm-btn.vid{background:#0284c7;border-color:#38bdf8;color:#fff}
        .ch-rm-btn.vid.rec{background:#dc2626;border-color:#ff2d55;color:#fff}
        .ch-rng-box{margin:8px 0;padding:10px;border-radius:12px;background:rgba(57,255,20,.05);border:1px solid rgba(57,255,20,.24)}
        .ch-rng-hdr{display:flex;justify-content:space-between;align-items:center;font-size:11.5px;color:#e2e8f0;margin-top:4px}
        .ch-rng-hdr b{color:#39ff14;font-family:monospace}
        .ch-rng-box input[type="range"]{width:100%;accent-color:#39ff14;margin:4px 0 8px}
        .ch-rng-note{font-size:10.5px;color:#94a3b8;line-height:1.35}
        .ch-col-row{display:flex;gap:6px;align-items:center}
        .ch-hub-cur{display:flex;gap:6px;align-items:center;margin-top:8px}
        .ch-hub-cur select{flex:1;padding:7px 8px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:#0f172a;color:#fff;font:600 11.5px/1.2 system-ui,sans-serif}
        .ch-lg{margin-top:8px;font:11px/1.35 monospace;color:#94a3b8;word-break:break-word}
        #chDevPortal{padding:14px!important;margin-bottom:14px;border:1px solid rgba(255,45,85,.35)!important;background:rgba(10,15,28,.92)!important;color:#eef4ff;font-family:system-ui,sans-serif}
        .ch-dev-hdr{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}
        .ch-dev-tag{font-size:10px;font-weight:800;letter-spacing:1.6px;color:#39ff14}
        .ch-dev-ttl{font-size:17px;font-weight:800;color:#fff}
        .ch-dev-sub{font-size:11.5px;color:#94a3b8;margin-bottom:10px;line-height:1.4}
        .ch-dev-sec{margin:12px 0 6px;padding-top:8px;border-top:1px solid rgba(255,255,255,.1);font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#38bdf8}
        .ch-dev-row{display:flex;justify-content:space-between;align-items:center;padding:6px 0;font-size:12.5px;color:#e2e8f0}
        .ch-dev-row input{width:18px;height:18px;accent-color:#ff2d55}
        .ch-dev-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0}
        .ch-dev-fld{display:flex;flex-direction:column;gap:4px;font-size:11px;color:#94a3b8}
        .ch-dev-fld.full{margin-top:6px}
        .ch-dev-fld input,.ch-dev-fld select,.ch-dev-fld textarea,.ch-dev-cmdrow input{width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:#0f172a;color:#fff;font:600 11.5px/1.3 monospace;outline:none}
        .ch-dev-det{margin-top:6px;padding:7px 9px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1)}
        .ch-dev-det summary{cursor:pointer;font:700 12px/1.2 system-ui,sans-serif;color:#f8fafc}
        .ch-dev-cmdrow{display:flex;gap:6px;margin-bottom:6px}
        .ch-dev-console{margin:4px 0 0;padding:8px;border-radius:10px;background:#050810;border:1px solid rgba(255,255,255,.1);color:#7ef9ff;font:10.5px/1.35 monospace;max-height:110px;overflow-y:auto;white-space:pre-wrap;word-break:break-word}
        .ch-dev-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
        .ch-dev-btn{padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.1);color:#fff;font:700 12px/1 system-ui,sans-serif}
        .ch-dev-btn.sm{padding:6px 10px;font-size:10.5px}
        .ch-dev-btn.pri{background:#1e90ff;border-color:#1e90ff}
        .ch-dev-btn.grn{background:#16a34a;border-color:#16a34a;grid-column:span 2}
        .ch-dev-btn.red{background:#dc2626;border-color:#dc2626}
        .ch-dev-status{margin-top:8px;font:11px/1.3 monospace;color:#94a3b8}`;
      (document.head || document.documentElement).appendChild(st);
    }

    const sPane = document.getElementById('pane-sensors');
    if (sPane && !document.getElementById('chSensCard')) {
      const sc = document.createElement('div');
      sc.id = 'chSensCard'; sc.className = 'card';
      sc.innerHTML = `<div class="card-hdr"><span class="card-ttl">Master Sensor Switch</span><span id="chSensStat" class="st-pill">0/4 ON · MANUAL</span></div>
        <div class="grid-2"><button id="chAllOn" class="btn sm pri" type="button">All Sensors ON</button><button id="chAllOff" class="btn sm red" type="button">All Sensors OFF</button><button id="chInstNow" class="btn sm" type="button">Instant Read</button><button id="ch3dQ" class="btn sm" type="button">3D MPU: OFF</button></div>`;
      sPane.prepend(sc);
      document.getElementById('chAllOn').addEventListener('click', () => setAllSensors(true));
      document.getElementById('chAllOff').addEventListener('click', () => setAllSensors(false));
      document.getElementById('chInstNow').addEventListener('click', () => { const ro = document.getElementById('btnReadOnce'); if (ro) ro.click(); else sendNativeLine('S'); });
      document.getElementById('ch3dQ').addEventListener('click', () => { const s3 = document.getElementById('sw3d'); if (s3) s3.click(); setTimeout(() => { updateMasterSensUI(); readUiIntoModeState(); }, 40); });
      sPane.addEventListener('click', () => setTimeout(() => { updateMasterSensUI(); readUiIntoModeState(); }, 70));
      const s3El = document.getElementById('sw3d');
      if (s3El) s3El.addEventListener('click', () => setTimeout(() => { updateMasterSensUI(); readUiIntoModeState(); }, 70));
      updateMasterSensUI();
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectStylesAndSens); else injectStylesAndSens();
}
// === CAP-BLE PART 9/12 END ===
// === CAP-BLE PART 10/12 START (V13.7 — HUB MODAL, GLOWING CURSORS & UNLIMITED VIDEO TOGGLE) ===
if (IS_NATIVE) {
  syncRemoteModeUiRef = () => {
    document.querySelectorAll('[data-rm]').forEach((b) => {
      const m = parseInt(b.getAttribute('data-rm'), 10) || 0;
      b.classList.toggle('on', m === remoteMode);
    });
    document.querySelectorAll('[data-vlens]').forEach((b) => {
      const isBack = b.getAttribute('data-vlens') === 'back';
      b.classList.toggle('on', isBack === !!devCfg.vidBack);
    });
    const dvVid = document.getElementById('dvVidNow');
    if (dvVid) { dvVid.textContent = videoRecActive ? 'Stop Video ●' : 'Start Video (No Limit)'; dvVid.classList.toggle('rec', !!videoRecActive); }
    const hbVid = document.getElementById('chHubVid');
    if (hbVid) { hbVid.textContent = videoRecActive ? 'Stop Vid ●' : 'A+B 5s Vid'; hbVid.classList.toggle('rec', !!videoRecActive); }
    const hc = document.getElementById('chHubCur');
    if (hc) hc.value = devCfg.cursorStyle || 'medium';
    const hcol = document.getElementById('chHubCurCol');
    if (hcol && /^#[0-9a-f]{6}$/i.test(devCfg.cursorColor || '')) hcol.value = devCfg.cursorColor;
    const st = document.getElementById('chRmStat');
    if (st) st.textContent = `Mode: ${REMOTE_MODE_NAMES[remoteMode] || 'OFF'} · Vid: ${devCfg.vidBack ? 'BACK [B]' : 'FRONT [F]'} (Mic ON)${videoRecActive ? ' · REC ●' : ''}`;
  };

  refreshHubStatus = async () => {
    const st = document.getElementById('chStat'), dot = document.getElementById('chaosHubDot'), nt = document.getElementById('chNameTag');
    if (nt) nt.textContent = userName || 'OM';
    try {
      const [nRes, dRes, aRes] = await Promise.all([
        ChaosBg.isNotifEnabled().catch(() => ({ enabled: false })),
        ChaosBg.isDndPermEnabled().catch(() => ({ enabled: false })),
        ChaosBg.isAccessEnabled().catch(() => ({ enabled: false }))
      ]);
      const nOk = !!(nRes && nRes.enabled), dOk = !!(dRes && dRes.enabled), aOk = !!(aRes && aRes.enabled);
      if (st) { st.textContent = `Notif: ${nOk ? 'ON' : 'OFF'} · DND: ${dOk ? 'ON' : 'OFF'} · Access: ${aOk ? 'ON' : 'OFF'}`; st.style.color = (nOk && dOk && aOk) ? '#26de81' : '#ffbe76'; }
      if (dot) dot.style.background = (nOk && prefs.enabled) ? '#26de81' : '#ff2d55';
    } catch (e) { if (st) { st.textContent = 'Native error: ' + (e && e.message ? e.message : e); st.style.color = '#ff6b6b'; } }
  };

  const injectHub = () => {
    if (!document.body || document.getElementById('chaosHubBtn')) return;
    const btn = document.createElement('button');
    btn.id = 'chaosHubBtn'; btn.type = 'button';
    btn.innerHTML = '<span id="chaosHubDot"></span><span>HUB</span>';
    document.body.appendChild(btn);

    const modal = document.createElement('div');
    modal.id = 'chaosHubModal';
    modal.innerHTML = `<div id="chaosHubBox">
      <div class="ch-hd"><b>CHAOS PROMISE · V13.7 (<span id="chNameTag">${userName || 'OM'}</span>)</b><button type="button" class="ch-cl" id="chClose">Done</button></div>
      <div class="ch-st" id="chStat">Checking permissions...</div>
      <div class="ch-st" id="chRadar">Native Engine: Disconnected</div>
      <div class="ch-st" id="chRmStat">Mode: OFF · Vid: FRONT [F] (Mic ON)</div>
      <label class="ch-rw"><span>Alerts Master Switch</span><input type="checkbox" id="chEn"></label>
      <label class="ch-rw"><span>Incoming Calls + Buzzer</span><input type="checkbox" id="chCalls"></label>
      <label class="ch-rw"><span>WhatsApp &amp; SMS Icons</span><input type="checkbox" id="chWa"></label>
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
        <button type="button" class="ch-bt vio" id="chAccPerm">Lock &amp; Screenshot Access</button>
        <button type="button" class="ch-bt" id="chEditName">Change Name</button>
        <button type="button" class="ch-bt" id="chAppSet">Open App Settings</button>
        <button type="button" class="ch-bt" id="chPin">Last Seen Map</button>
        <button type="button" class="ch-bt" id="chTest">Test TX Beep</button>
        <button type="button" class="ch-bt red" id="chStopAl">Stop Alarm / Rec</button>
        <button type="button" class="ch-bt" id="chForget">Forget micro:bit</button>
      </div>
      <div class="ch-rm-row" id="chHubRmRow"><button type="button" class="ch-rm-btn" data-rm="0">Off</button><button type="button" class="ch-rm-btn" data-rm="1">Media</button><button type="button" class="ch-rm-btn" data-rm="2">Scroll</button><button type="button" class="ch-rm-btn" data-rm="3">Mouse</button></div>
      <div class="ch-rm-row" id="chHubVidRow"><button type="button" class="ch-rm-btn" data-vlens="front">Front [F]</button><button type="button" class="ch-rm-btn" data-vlens="back">Back [B]</button><button type="button" class="ch-rm-btn vid" id="chHubVid">A+B 5s Vid</button></div>
      <div class="ch-hub-cur"><select id="chHubCur"><option value="mini">Glow: Mini</option><option value="medium">Glow: Medium</option><option value="round">Glow: Round</option><option value="ghost">Glow: Ghost</option><option value="transparent">Glow: Transparent</option></select><input type="color" id="chHubCurCol" value="#39FF14" style="width:42px;height:32px;border:0;background:transparent"></div>
      <div class="ch-lg" id="chLog">Hold A+B 5s Start/Stop Video (Mic ON) · 4xB Remote · 2x(A+B) Exit/Disarm</div>
    </div>`;
    document.body.appendChild(modal);

    [['chEn','enabled'],['chCalls','calls'],['chWa','wa'],['chMaps','maps'],['chBat','bat'],['chRem','remote'],['chFast','fastConn']].forEach(([id, k]) => {
      const el = document.getElementById(id); el.checked = !!prefs[k];
      el.addEventListener('change', (e) => { prefs[k] = !!e.target.checked; if (k === 'wa') prefs.sms = prefs.wa; if (k === 'calls') prefs.callBuzz = prefs.calls; savePrefs(); refreshHubStatus(); });
    });

    const setLog = (msg) => { const l = document.getElementById('chLog'); if (l) l.textContent = msg; };
    const closeHub = () => { modal.style.display = 'none'; };

    document.getElementById('chHubRmRow').addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-rm]') : null; if (!b) return; const m = parseInt(b.getAttribute('data-rm'), 10) || 0; setRemoteModeState(m, true); setLog(`Remote Mode: ${REMOTE_MODE_NAMES[m]}`); });
    document.getElementById('chHubVidRow').addEventListener('click', (e) => { const vl = e.target && e.target.closest ? e.target.closest('[data-vlens]') : null; if (!vl) return; setVideoLens(vl.getAttribute('data-vlens') === 'back'); setLog(`Video lens: ${devCfg.vidBack ? 'BACK [B]' : 'FRONT [F]'} (Mic ON)`); });
    document.getElementById('chHubVid').addEventListener('click', () => { triggerVideoClip(); setLog(videoRecActive ? 'Stopping & saving video...' : `Unlimited ${devCfg.vidBack ? 'BACK [B]' : 'FRONT [F]'} video (Mic ON)...`); });
    document.getElementById('chHubCur').addEventListener('change', (e) => { devCfg.cursorStyle = e.target.value; saveDevCfg(devCfg, false); setLog(`Glowing Cursor: ${devCfg.cursorStyle}`); });
    document.getElementById('chHubCurCol').addEventListener('input', (e) => { devCfg.cursorColor = e.target.value.toUpperCase(); saveDevCfg(devCfg, false); });

    btn.addEventListener('click', () => { modal.style.display = 'flex'; refreshHubStatus(); syncRemoteModeUiRef(); });
    document.getElementById('chClose').addEventListener('click', closeHub);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeHub(); });
    document.getElementById('chDiscNow').addEventListener('click', () => forceFullDisconnect('Disconnected from HUB'));
    document.getElementById('chEditName').addEventListener('click', () => { closeHub(); openNameModal(false); });
    document.getElementById('chAllPerm').addEventListener('click', () => { ChaosBg.requestAllPermissions().then(r => { ChaosBg.requestBattery().catch(() => {}); setLog((r && r.requested > 0) ? `Requested ${r.requested} permissions.` : 'All runtime permissions granted!'); }).catch(e => setLog('Perm err: ' + (e && e.message ? e.message : e))); });
    document.getElementById('chOverlay').addEventListener('click', () => { ChaosBg.requestOverlayPerm().then(r => setLog(r && r.granted ? 'Overlay popup permission already ACTIVE!' : 'Turn ON Display over other apps for CHAOS PROMISE')).catch(e => setLog('Overlay err: ' + (e && e.message ? e.message : e))); });
    document.getElementById('chNotif').addEventListener('click', () => ChaosBg.openNotifAccess().catch(e => setLog('Notif err: ' + (e && e.message ? e.message : e))));
    document.getElementById('chDndPerm').addEventListener('click', () => ChaosBg.openDndSettings().catch(e => setLog('DND err: ' + (e && e.message ? e.message : e))));
    document.getElementById('chAccPerm').addEventListener('click', () => ChaosBg.openAccessSettings().catch(e => setLog('Access err: ' + (e && e.message ? e.message : e))));
    document.getElementById('chAppSet').addEventListener('click', () => ChaosBg.openAppSettings().catch(e => setLog('Settings err: ' + (e && e.message ? e.message : e))));
    document.getElementById('chStopAl').addEventListener('click', () => { ChaosBg.findPhone({ on: false }).catch(() => {}); muteInAppWebSiren(); ChaosBg.toggleRecord({ on: false }).then(() => { recActive = false; sendNativeLine('4:0'); setLog('Alarm & Recording stopped.'); }).catch(() => {}); });
    document.getElementById('chForget').addEventListener('click', () => { localStorage.removeItem(DEV_KEY); forceFullDisconnect('Saved micro:bit forgotten & disconnected'); });
    document.getElementById('chPin').addEventListener('click', async () => {
      try {
        let g = await ChaosBg.getLastGps().catch(() => null);
        if (!(g && g.ok && g.lat && g.lng)) g = JSON.parse(localStorage.getItem(GPS_KEY) || 'null');
        if (g && g.lat && g.lng) { setLog(`Exact Pin: ${g.lat}, ${g.lng} (±${g.acc || '?'}m · ${g.t || ''})`); window.open(`https://maps.google.com/?q=${g.lat},${g.lng}`, '_blank'); }
        else setLog('No GPS fix saved yet — turn ON Location (GPS) outdoors.');
      } catch (e) {}
    });
    document.getElementById('chTest').addEventListener('click', () => {
      if (!bleConnected) { setLog('Connect micro:bit first.'); return; }
      sendNativeLine('P:1'); setTimeout(() => sendNativeLine('P:0'), 550); setLog('Sent TX Beep test (P:1 -> P:0)...');
    });
    refreshHubStatus(); syncRemoteModeUiRef();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectHub); else injectHub();
  window.addEventListener('focus', refreshHubStatus);
}
// === CAP-BLE PART 10/12 END ===
// === CAP-BLE PART 11/12 START (V13.7 — AUTO-SONAR, 3D MPU, DASHBOARD BRIDGE & BLE LISTENERS) ===
if (IS_NATIVE) {
  let tx3 = 0, ty3 = 0, tz3 = -1000, sx3 = 0, sy3 = 0, sz3 = -1000;
  let mpuActive = false, rafId = 0, lastMpuTs = 0, lastDirectTxCmd = '', lastDirectTxAt = 0;
  let dashBridgeObs = null, reloadingAfterDisc = false, lastSonarPingAt = 0, k1LoggedOnce = false;

  function scheduleCleanStateReset(autoReconnect = false) {
    if (reloadingAfterDisc) return;
    reloadingAfterDisc = true;
    try { sessionStorage.setItem('chaos_skip_splash', '1'); if (autoReconnect) sessionStorage.setItem('chaos_auto_conn', '1'); } catch (e) {}
    setTimeout(() => { try { location.reload(); } catch (e) {} }, 360);
  }

  function tagHubVersion() {
    try {
      const hd = document.querySelector('#chaosHubBox .ch-hd b');
      if (hd && hd.firstChild && hd.firstChild.nodeType === 3) hd.firstChild.nodeValue = hd.firstChild.nodeValue.replace(/V13\.\d+/i, 'V13.7');
    } catch (e) {}
  }

  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target.closest('#btnDisarmAll,#rtDisarm,#btnStopSiren') : null;
    if (t) { modeState.theft = false; modeState.clap = false; modeState.mode = 0; pushModeState(); ChaosBg.findPhone({ on: false }).catch(() => {}); }
    const discBtn = e.target && e.target.closest ? e.target.closest('#chDirectDiscBtn,#chDiscNow,#chForget,#crStopBtn') : null;
    if (discBtn) { scheduleCleanStateReset(false); return; }
    const btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (btn && !btn.closest('#chaosHubModal,#chaosNameModal,#chaosReconnBar,#chDevPortal')) {
      const lbl = (btn.textContent || '').trim().toLowerCase();
      if ((lbl === 'connect' || lbl === 'reconnect') && !bleConnected) {
        const tapAt = Date.now();
        setTimeout(() => { if (!bleConnected && connectAttemptAt < tapAt && !reloadingAfterDisc) scheduleCleanStateReset(true); }, 850);
      }
    }
  }, true);

  function findSonarCard() {
    for (const c of document.querySelectorAll('.card, section')) {
      if (c.id === 'chDevPortal' || c.closest('#chDevPortal')) continue;
      if (/RF Signal\s*&\s*500ms\s+Sonar/i.test(c.textContent || '')) return c;
    }
    return null;
  }

  function updateSonarCard() {
    const card = findSonarCard();
    if (!card) return;
    const online = !!bleConnected, rssi = lastHwRssi;
    const zone = rssi ? (rssi > -62 ? 'CLOSE' : (rssi > -78 ? 'NEAR' : 'FAR')) : (lastHwZone || 'LIVE');
    const dist = rssi ? Math.min(25, Math.max(0.2, Math.pow(10, (-55 - rssi) / 22))).toFixed(1) : (lastRttMs > 0 ? Math.min(20, Math.max(0.4, lastRttMs / 55)).toFixed(1) : null);
    const barsOn = !online ? 0 : (rssi ? (rssi > -58 ? 5 : (rssi > -67 ? 4 : (rssi > -76 ? 3 : (rssi > -85 ? 2 : 1)))) : 4);
    const barColor = barsOn >= 3 ? '#26de81' : (barsOn === 2 ? '#f59e0b' : '#ff2d55');

    for (const el of card.querySelectorAll('span, div')) {
      if (el.closest('button') || el.children.length > 0) continue;
      const t = (el.textContent || '').trim();
      if (/^(OFFLINE|ONLINE|LIVE(\s*·\s*\w+)?|CLOSE|NEAR|FAR|STRONG|GOOD|WEAK)$/i.test(t)) {
        el.textContent = online ? ('LIVE · ' + zone) : 'OFFLINE';
        el.style.color = online ? (zone === 'FAR' ? '#fde68a' : '#86efac') : '';
        el.style.borderColor = online ? (zone === 'FAR' ? 'rgba(245,158,11,.55)' : 'rgba(38,222,129,.55)') : '';
      } else if (/^(Est\s*)?RSSI:/i.test(t)) {
        el.textContent = online && rssi ? `RSSI: ${rssi} dBm (${zone})` : (online ? 'RSSI: LIVE' : 'Est RSSI: -- dBm');
      } else if (t === 'PING RTT' && el.parentElement) {
        const val = el.nextElementSibling || el.parentElement.querySelector('b, strong, .val, .value, div:last-child');
        if (val && val !== el) val.textContent = online && lastRttMs > 0 ? `${lastRttMs} ms` : '-- ms';
      } else if (t === 'EST. DIST' && el.parentElement) {
        const val = el.nextElementSibling || el.parentElement.querySelector('b, strong, .val, .value, div:last-child');
        if (val && val !== el) val.textContent = online && dist ? `${dist} m` : '-- m';
      } else if (t === 'SIGNAL' && el.parentElement) {
        const barWrap = el.nextElementSibling || el.parentElement.querySelector('div:last-child');
        if (barWrap && barWrap.children.length >= 4) {
          Array.from(barWrap.children).forEach((b, idx) => { b.style.background = idx < barsOn ? barColor : 'rgba(255,255,255,0.18)'; b.style.opacity = idx < barsOn ? '1' : '0.45'; });
        }
      }
    }
  }
  updateSonarCardRef = updateSonarCard;

  setInterval(() => {
    if (!bleConnected || document.hidden || mpuActive || remoteMode === 3) return;
    const card = findSonarCard();
    if (!card || card.offsetParent === null) return;
    const now = Date.now();
    if (lastSonarPingAt > 0 && (now - lastSonarPingAt) < 1200) return;
    lastSonarPingAt = now;
    ChaosBg.nativeWrite({ text: 'K' }).catch(() => {});
  }, 1500);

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
    sx3 += (tx3 - sx3) * k; sy3 += (ty3 - sy3) * k; sz3 += (tz3 - sz3) * k;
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
    else if (up.startsWith('M:')) { const mv = parseInt(up.slice(2), 10); if (!Number.isNaN(mv)) { modeState.mode = mv; modeState.theft = (mv === 9); modeState.clap = (mv === 7); dirty = true; } }
    else if (up === 'X' || up === 'X:0') { modeState.theft = false; modeState.clap = false; modeState.mode = 0; dirty = true; }
    else if (up.startsWith('U:')) { modeState.thresh = up.slice(2); dirty = true; }
    if (dirty) pushModeState();
  }

  async function dispatchTxCommand(cmd, fromDirect = false) {
    if (!cmd) return;
    if (fromDirect) { lastDirectTxCmd = cmd; lastDirectTxAt = Date.now(); }
    const up = cmd.toUpperCase();
    trackCommandState(up);
    if (up === '3:1') ChaosBg.nativeSetPriority({ high: true }).catch(() => {});
    else if (up === '3:0') { stopMpu(); ChaosBg.nativeSetPriority({ high: false }).catch(() => {}); }
    else if (up === 'P:0' || up === 'X' || up === 'X:0' || up === 'G:0') ChaosBg.findPhone({ on: false }).catch(() => {});
    if (up === 'K') { const nowTs = Date.now(); if (nowTs - lastPingTxAt < 220) return; lastPingTxAt = nowTs; lastSonarPingAt = nowTs; }
    await sendFastNative(cmd, up);
  }
  dispatchTxCommandRef = dispatchTxCommand;

  function findDashTermBox() {
    for (const c of document.querySelectorAll('.card, section')) {
      if (c.id === 'chDevPortal' || c.closest('#chDevPortal')) continue;
      if (!/Raw UART Terminal/i.test(c.textContent || '')) continue;
      const b = c.querySelector('pre, [id*="log" i], [id*="term" i], [id*="uart" i], [id*="console" i], [class*="log" i], [class*="term" i], [class*="console" i]');
      if (b && b.id !== 'chDevLog') return b;
      for (const el of c.querySelectorAll('div')) { const ov = getComputedStyle(el).overflowY; if (ov === 'auto' || ov === 'scroll') return el; }
    }
    return null;
  }

  function mountPermanentDashBridge() {
    tagHubVersion();
    if (dashBridgeObs) return;
    const term = findDashTermBox();
    if (!term) return;
    dashBridgeObs = new MutationObserver((muts) => {
      if (!bleConnected) return;
      for (const m of muts) {
        for (const n of m.addedNodes) {
          const hit = (n.textContent || '').trim().match(/TX:\s*([^\r\n]+)$/);
          if (!hit) continue;
          const cmd = hit[1].trim();
          if (!cmd) continue;
          setTimeout(() => { if (lastDirectTxCmd === cmd && (Date.now() - lastDirectTxAt) < 160) return; dispatchTxCommand(cmd, false); }, 25);
        }
      }
    });
    dashBridgeObs.observe(term, { childList: true, subtree: true });
    pushDevConsole('SYS', 'Built-in Dashboard Bridge active (V13.7)');
  }
  mountDashBridgeRef = mountPermanentDashBridge;

  const bootBridge = () => { mountPermanentDashBridge(); setTimeout(mountPermanentDashBridge, 700); setTimeout(mountPermanentDashBridge, 2000); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootBridge); else bootBridge();

  ChaosBg.addListener('bleRx', (ev) => {
    if (!ev || !ev.line) return;
    const ln = String(ev.line).trim();
    if (!ln) return;
    lastRealRxAt = Date.now();
    if (ln === 'K:1') {
      if (lastSonarPingAt > 0) { lastRttMs = Math.max(12, Math.min(999, lastRealRxAt - lastSonarPingAt)); lastSonarPingAt = 0; updateSonarCard(); }
      if (!k1LoggedOnce) { k1LoggedOnce = true; pushDevConsole('RX', ln); }
    } else if (!ln.startsWith('3:') && !ln.startsWith('AM:')) { pushDevConsole('RX', ln); }
    if (ln.startsWith('3:')) {
      const ps = ln.slice(2).split(',').map(Number);
      if (ps.length >= 3 && !Number.isNaN(ps[0])) {
        tx3 = ps[0]; ty3 = ps[1]; tz3 = ps[2];
        if (!mpuActive) { sx3 = tx3; sy3 = ty3; sz3 = tz3; mpuActive = true; if (!rafId) rafId = requestAnimationFrame(tickMpu); }
      }
    }
    if (ln === 'MODE:OFF' || ln === 'MODE:0' || ln === 'RMODE:0' || ln === 'MODE:EXIT' || ln === '2XAB') setRemoteModeState(0, false);
    else if (ln === 'MODE:MEDIA' || ln === 'MODE:1' || ln === 'RMODE:1') setRemoteModeState(1, false);
    else if (ln === 'MODE:SCROLL' || ln === 'MODE:2' || ln === 'RMODE:2') setRemoteModeState(2, false);
    else if (ln === 'MODE:MOUSE' || ln === 'MODE:3' || ln === 'RMODE:3') setRemoteModeState(3, false);
    if (ln === 'DISARMED') { modeState.theft = false; modeState.clap = false; modeState.mode = 0; muteInAppWebSiren(); }
    if (activeRxEmit) { try { activeRxEmit(new DataView(te.encode(ln + '\n').buffer)); } catch (e) {} }
  }).catch(() => {});

  ChaosBg.addListener('bleState', (ev) => {
    if (!ev) return;
    const lg = document.getElementById('chLog'), rd = document.getElementById('chRadar');
    if (typeof ev.rec === 'boolean') recActive = ev.rec;
    if (typeof ev.videoRec === 'boolean') { videoRecActive = ev.videoRec; syncRemoteModeUiRef(); }
    if (typeof ev.remoteMode === 'number') { remoteMode = ev.remoteMode; syncRemoteModeUiRef(); }
    if (ev.log) {
      if (lg) lg.textContent = ev.log;
      pushDevConsole('SYS', ev.log);
      if (/TX VERIFIED|TX ERR|TX BLOCKED|UNPAIR|MODE:|VIDEO|EXTRA/i.test(ev.log)) showToastRef(ev.log, /ERR|BLOCKED|UNPAIR/i.test(ev.log));
    }
    if (ev.connected === true) {
      bleConnected = true; k1LoggedOnce = false; lastRealRxAt = Date.now();
      setConnVisual('connected'); mountPermanentDashBridge(); updateSonarCard();
      if (ev.reconnected) setTimeout(() => sendNativeLine('S'), 900);
    }
    if (typeof ev.rssi === 'number' && ev.rssi !== 0 && bleConnected) {
      lastHwRssi = ev.rssi; lastHwZone = ev.zone || 'LIVE';
      if (rd) rd.textContent = `Native BLE: ${ev.rssi} dBm (${lastHwZone})`;
      updateSonarCard();
    }
    if (ev.connected === false) {
      if (ev.reconnecting && !manualDisc) {
        bleConnected = false; lastHwRssi = 0; setConnVisual('reconnecting'); updateSonarCard();
        if (rd) rd.textContent = 'Native BLE: Reconnecting to micro:bit...';
      } else {
        bleConnected = false; lastHwRssi = 0; lastRttMs = 0; stopMpu(); setConnVisual('disconnected'); updateSonarCard();
        const fn = activeDiscFn; activeDiscFn = null;
        if (fn) setTimeout(() => { try { fn(true); } catch (e) {} }, 25);
      }
    }
    if (ev.phase === 'stop_phone' || ev.phase === 'disarm') {
      muteInAppWebSiren();
      if (ev.phase === 'disarm') { modeState.theft = false; modeState.clap = false; modeState.mode = 0; const b = document.getElementById('btnDisarmAll'); if (b) b.click(); }
      const dis = document.getElementById('btnDismissModal'), mod = document.getElementById('alertModal');
      if (dis && mod && mod.classList.contains('show')) dis.click();
    }
  }).catch(() => {});
}
// === CAP-BLE PART 11/12 END ===
// === CAP-BLE PART 12/12 START (V13.7 — WEB BLUETOOTH POLYFILL + CLEAN END) ===
if (IS_NATIVE && !navigator.bluetooth) {
  let inited = false, askedBat = false, polyReloading = false;
  const UART_SVC_UUID = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
  const UART_TX_UUID = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
  const UART_RX_UUID = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';

  function resetReloadQuiet() {
    if (polyReloading) return;
    polyReloading = true;
    try { sessionStorage.setItem('chaos_skip_splash', '1'); } catch (e) {}
    setTimeout(() => { try { location.reload(); } catch (e) {} }, 360);
  }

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
    if (typeof d === 'string') return te.encode(d);
    if (d instanceof DataView) return new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
    if (ArrayBuffer.isView(d)) return new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
    if (d instanceof ArrayBuffer) return new Uint8Array(d);
    return new Uint8Array(d || 0);
  }

  async function writeToNative(data) {
    try {
      const raw = td.decode(toBytes(data));
      if (!raw) return;
      txLineBuf += raw;
      if (txFlushTimer) { clearTimeout(txFlushTimer); txFlushTimer = 0; }
      if (txLineBuf.includes('\n')) {
        const parts = txLineBuf.split('\n');
        txLineBuf = parts.pop() || '';
        for (const p of parts) {
          const line = p.replace(/\r/g, '').trim();
          if (line) await dispatchTxCommandRef(line, true);
        }
      }
      if (txLineBuf.trim()) {
        txFlushTimer = setTimeout(() => {
          txFlushTimer = 0;
          const line = txLineBuf.replace(/\r/g, '').trim();
          txLineBuf = '';
          if (line) dispatchTxCommandRef(line, true);
        }, 45);
      }
    } catch (e) { pushDevConsole('TX JS ERR', e && e.message ? e.message : String(e)); }
  }

  const blePolyfill = {
    getAvailability: async () => true,
    requestDevice: async (opts = {}) => {
      connectAttemptAt = Date.now(); manualDisc = false;
      await ensureInit();
      await BleClient.stopLEScan().catch(() => {});
      const sinceDisc = Date.now() - lastDiscAt;
      if (sinceDisc < 500) await sleep(500 - sinceDisc);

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

      const devListeners = new Set(), charMap = new Map();
      let gatt = null, device = null, discFired = false;

      function fireDisc(force = false) {
        if (!gatt || (!force && !gatt.connected) || discFired) return;
        discFired = true;
        gatt.connected = false; bleConnected = false; activeRxEmit = null; stopMpuRef();
        lastHwRssi = 0; lastRttMs = 0; setConnVisual('disconnected'); updateSonarCardRef();
        const ev = { target: device };
        devListeners.forEach(fn => { try { fn(ev); } catch (e) {} });
        if (device && typeof device.ongattserverdisconnected === 'function') try { device.ongattserverdisconnected(ev); } catch (e) {}
        if (manualDisc) resetReloadQuiet();
      }
      activeDiscFn = fireDisc;

      function makeService(svcUuid) {
        const sUuid = String(svcUuid || UART_SVC_UUID).toLowerCase();
        const svc = {
          uuid: sUuid, device, isPrimary: true,
          getCharacteristic: async (charUuid) => getOrMakeChar(charUuid, svc),
          getCharacteristics: async () => [getOrMakeChar(UART_TX_UUID, svc), getOrMakeChar(UART_RX_UUID, svc)]
        };
        return svc;
      }

      function getOrMakeChar(charUuid, svcRef) {
        const u = String(charUuid).toLowerCase();
        if (charMap.has(u)) return charMap.get(u);
        const isTxNotify = (u === UART_TX_UUID), isRxWrite = (u === UART_RX_UUID), cListeners = new Set();
        const ch = {
          uuid: u, service: svcRef, value: null,
          properties: { broadcast: false, read: isTxNotify || !isRxWrite, writeWithoutResponse: isRxWrite || !isTxNotify, write: isRxWrite || !isTxNotify, notify: isTxNotify || !isRxWrite, indicate: isTxNotify || !isRxWrite, authenticatedSignedWrites: false, reliableWrite: false, writableAuxiliaries: false },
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
          readValue: async () => new DataView(new ArrayBuffer(0)),
          getDescriptor: async (du) => ({ uuid: String(du).toLowerCase(), characteristic: ch, value: null, readValue: async () => new DataView(new ArrayBuffer(0)), writeValue: async () => {} }),
          getDescriptors: async () => []
        };
        charMap.set(u, ch);
        return ch;
      }

      gatt = {
        connected: false,
        connect: async () => {
          connectAttemptAt = Date.now(); manualDisc = false; discFired = false; txLineBuf = '';
          if (txFlushTimer) { clearTimeout(txFlushTimer); txFlushTimer = 0; }
          activeDiscFn = fireDisc;
          await BleClient.stopLEScan().catch(() => {});
          const sinceD = Date.now() - lastDiscAt;
          if (sinceD < 500) await sleep(500 - sinceD);
          await ChaosBg.syncPrefs({ ...prefs, userName: userName || 'OM' }).catch(() => {});
          syncBtnCfgToNativeAndBit(false);
          readUiIntoModeState();
          try {
            await ChaosBg.nativeConnect({ deviceId: d.deviceId, name: d.name || 'BBC micro:bit' });
          } catch (err) {
            const em = String(err && err.message ? err.message : err || '');
            if (/Disconnected|Replaced/i.test(em)) throw err;
            localStorage.removeItem(DEV_KEY);
            d = await BleClient.requestDevice({ optionalServices: [...new Set(optSvcs)], scanMode: 2 });
            try { localStorage.setItem(DEV_KEY, JSON.stringify({ id: d.deviceId, name: d.name || 'BBC micro:bit' })); } catch (e) {}
            await ChaosBg.nativeConnect({ deviceId: d.deviceId, name: d.name || 'BBC micro:bit' });
          }
          gatt.connected = true; bleConnected = true; lastRealRxAt = Date.now();
          setConnVisual('connected'); mountDashBridgeRef(); updateSonarCardRef();
          if (!askedBat) { askedBat = true; ChaosBg.requestBattery().catch(() => {}); }
          return gatt;
        },
        disconnect: () => {
          manualDisc = true; gatt.connected = false; bleConnected = false; lastDiscAt = Date.now();
          activeRxEmit = null; txLineBuf = '';
          if (txFlushTimer) { clearTimeout(txFlushTimer); txFlushTimer = 0; }
          clearRapidQueues(); stopMpuRef();
          ChaosBg.setRemoteMode({ mode: 0 }).catch(() => {});
          ChaosBg.findPhone({ on: false }).catch(() => {});
          ChaosBg.nativeDisconnect().catch(() => {});
          setTimeout(() => fireDisc(true), 25);
        },
        getPrimaryService: async (svcUuid) => makeService(svcUuid),
        getPrimaryServices: async () => [makeService(UART_SVC_UUID)]
      };

      device = { id: d.deviceId, name: d.name || 'BBC micro:bit', gatt, addEventListener: (t, fn) => { if (t === 'gattserverdisconnected') devListeners.add(fn); }, removeEventListener: (t, fn) => { if (t === 'gattserverdisconnected') devListeners.delete(fn); } };
      gatt.device = device;
      return device;
    }
  };
  Object.defineProperty(navigator, 'bluetooth', { value: blePolyfill, configurable: true, writable: true });
}
// === CAP-BLE PART 12/12 END ===
// END CAP-BLE
