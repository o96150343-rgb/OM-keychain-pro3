/* CHAOS PROMISE V13.7 — Part 3A: State, Config, Themes & BLE/Native UART Bridge */
(function(){
  const BG_LIST = ['mint','snow','sand','cyan','rose','sage'];
  const ACC_LIST = ['orange','black','white'];
  const ANG_LIST = ['soft','sharp','pill'];
  const SZ_LIST  = ['s','m','l','xl'];
  const DEF = {
    mode:'light', bg:'mint', accent:'orange', angle:'soft', size:'m', logoIdx:0,
    title:'CHAOS PROMISE', owner:'OM PRAKASH SAHOO',
    connected:false, tx:0, rx:0, m:0, iconId:1, cycle:false,
    display:true, sound:true, flip:false, eco:false, theft:false, clap:false,
    boardSiren:0, phoneSiren:false, autoPhoneSiren:true, sirenTone:'wail',
    vol:100, brt:100, tempo:5, textSpd:6, vMode:'brt',
    clk12:true, clkAuto:false, msg:'OM PRAKASH SAHOO', loopText:false, scrollText:true,
    slots:['OM PRAKASH SAHOO','DO NOT TOUCH','CHAOS PRO v13.7','BUSY NOW','CALL ME','HELLO!'],
    mpu:false, pcbSkin:'black', pitch:0, roll:0, yaw:0, g:1.0,
    brush:255, customFrame:new Array(25).fill(0),
    live2s:false, instant:false, sLight:false, sMic:false, sComp:false,
    temp:27, light:0, mic:0, steps:0, volt:'3.12', cpu:'64', heading:0, compSkin:'black',
    sonar:false, rtt:0, dist:0, rssi:0, sensStep:1280, sensTheft:220, sensClap:145,
    autoRec:true, wakeLock:false, remMode:'off', cam:'F', videoRec:false,
    cursorType:'3', cursorColor:'#ff6b2b', speed:10, smooth:6, latency:200,
    scrollPause:'center', scrollPx:540, saveX:92, saveY:78,
    multiTap:440, abDouble:900, holdATime:6000, holdBTime:6000, holdABTime:5000,
    holdAAct:'vol', holdBAct:'find', holdABAct:'vid',
    tapsA:{}, tapsB:{}, extraModes:['','','',''],
    fullScreen:true, splashOn:true, splashMs:4000, uiScale:100, accentHex:'#ff6b2b', bgHex:'',
    txMode:'auto', txDelay:28, hbSec:9, wdSec:32, preScan:true, nativeRec:true,
    t2A:true, t3A:true, t5A:true, t4Shot:true, t4F:true, t4B:true, tStamp:true,
    hubAlerts:true, hubCalls:true, hubWa:true, hubMaps:true, hubBatt:true, hubPocket:false, hubFast:true,
    customCss:'', customJs:''
  };

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('CHAOS_V13_7_CFG') || '{}'); } catch(e){}
  const S = window.CHAOS = Object.assign({}, DEF, saved);
  if (!Array.isArray(S.customFrame) || S.customFrame.length !== 25) S.customFrame = new Array(25).fill(0);
  S.BG_LIST = BG_LIST; S.ACC_LIST = ACC_LIST; S.ANG_LIST = ANG_LIST; S.SZ_LIST = SZ_LIST;

  window.saveChaos = function(){
    try { localStorage.setItem('CHAOS_V13_7_CFG', JSON.stringify(S)); } catch(e){}
  };

  window.applyVisuals = function(){
    const r = document.documentElement;
    r.setAttribute('data-mode', S.mode);
    r.setAttribute('data-bg', S.bg);
    r.setAttribute('data-accent', S.accent);
    r.setAttribute('data-angle', S.angle);
    r.setAttribute('data-size', S.size);
    if (S.bgHex && /^#[0-9a-f]{6}$/i.test(S.bgHex)) r.style.setProperty('--bg', S.bgHex);
    else r.style.removeProperty('--bg');
    r.style.fontSize = (parseFloat(getComputedStyle(r).getPropertyValue('--fs')) || 14) * (S.uiScale / 100) + 'px';
    const t = document.getElementById('brandTitle'), o = document.getElementById('brandOwner');
    if (t) t.textContent = S.title || 'CHAOS PROMISE';
    if (o) o.textContent = (S.owner || 'OM PRAKASH SAHOO') + ' · V13.7';
    const cssTag = document.getElementById('customCssTag');
    if (cssTag) cssTag.textContent = S.customCss || '';
  };

  window.logUart = function(dir, msg){
    const now = new Date().toTimeString().slice(0,8);
    const line = `[${now}] ${dir}: ${msg}`;
    ['termLog','devUartLog'].forEach(id=>{
      const el = document.getElementById(id);
      if (!el) return;
      const d = document.createElement('div');
      d.textContent = line;
      el.appendChild(d);
      while (el.children.length > 90) el.removeChild(el.firstChild);
      el.scrollTop = el.scrollHeight;
    });
  };

  // Real UART Transport: Capacitor/cap-ble.js Native Bridge + Web Bluetooth Fallback
  const UART_SVC = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
  const UART_TX  = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';
  const UART_RX  = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
  let bleDev = null, bleTx = null, wakeObj = null, hbTimer = null, pingAt = 0;

  window.onNativeRx = window.handleUartRx = function(raw){
    const line = String(raw || '').trim();
    if (!line) return;
    S.rx++;
    const rxEl = document.getElementById('rxCnt'); if (rxEl) rxEl.textContent = S.rx;
    logUart('RX', line);
    if (line.startsWith('PONG') || line === 'K') {
      S.rtt = pingAt ? Math.max(8, Date.now() - pingAt) : 24;
      S.rssi = -48 - Math.min(40, Math.round(S.rtt / 3));
      S.dist = +(Math.max(0.3, (Math.abs(S.rssi) - 45) * 0.28)).toFixed(1);
      if (window.updateSensorUI) window.updateSensorUI();
    }
    if (line.includes('THEFT') && window.triggerAlarm) window.triggerAlarm('theft');
    if (line.includes('CLAP')  && window.triggerAlarm) window.triggerAlarm('clap');
    const kv = Object.fromEntries(line.split(/[,\s]+/).map(p=>p.split(':')).filter(a=>a.length===2));
    if (kv.T) S.temp = +kv.T; if (kv.L) S.light = +kv.L; if (kv.S) S.mic = +kv.S;
    if (kv.C) S.heading = (+kv.C) % 360; if (kv.ST) S.steps = +kv.ST;
    if (kv.P) S.pitch = +kv.P; if (kv.R) S.roll = +kv.R; if (kv.Y) S.yaw = +kv.Y;
    if (window.updateSensorUI) window.updateSensorUI();
  };

  window.sendCmd = window.sendNativeLine = async function(cmd){
    const c = String(cmd || '').trim();
    if (!c) return;
    S.tx++;
    const txEl = document.getElementById('txCnt'); if (txEl) txEl.textContent = S.tx;
    if (c === 'K') pingAt = Date.now();
    logUart('TX', c);
    if (window.syncVirtualCmd) window.syncVirtualCmd(c);
    try {
      if (window.CapBle && typeof window.CapBle.send === 'function') await window.CapBle.send(c + '\n');
      else if (window.AndroidBridge && window.AndroidBridge.sendUart) window.AndroidBridge.sendUart(c + '\n');
      else if (bleTx) {
        const data = new TextEncoder().encode(c + '\n');
        if (bleTx.writeValueWithoutResponse) await bleTx.writeValueWithoutResponse(data);
        else await bleTx.writeValue(data);
      } else if (c === 'K') setTimeout(()=>window.handleUartRx('PONG'), 18 + Math.random()*25);
    } catch(e) { logUart('ERR', e.message || e); }
  };

  window.toggleConnect = async function(force){
    if (S.connected && !force) {
      try { if (bleDev && bleDev.gatt.connected) bleDev.gatt.disconnect(); } catch(e){}
      if (window.CapBle && window.CapBle.disconnect) window.CapBle.disconnect();
      S.connected = false; updateConnUI(); logUart('SYS','Disconnected'); return;
    }
    try {
      if (window.CapBle && window.CapBle.connect) {
        await window.CapBle.connect();
        S.connected = true;
      } else if (navigator.bluetooth) {
        bleDev = await navigator.bluetooth.requestDevice({
          filters:[{namePrefix:'BBC micro:bit'},{namePrefix:'CHAOS'}],
          optionalServices:[UART_SVC]
        });
        bleDev.addEventListener('gattserverdisconnected', ()=>{
          S.connected = false; updateConnUI();
          if (S.autoRec) setTimeout(()=>window.toggleConnect(true), 2000);
        });
        const gatt = await bleDev.gatt.connect();
        const svc = await gatt.getPrimaryService(UART_SVC);
        bleTx = await svc.getCharacteristic(UART_TX);
        const rx = await svc.getCharacteristic(UART_RX);
        await rx.startNotifications();
        rx.addEventListener('characteristicvaluechanged', e=>{
          window.handleUartRx(new TextDecoder().decode(e.target.value));
        });
        S.connected = true;
      } else {
        S.connected = true; logUart('SYS','Virtual Link Active (No WebBLE)');
      }
      updateConnUI(); logUart('SYS','Connected · V13.7');
      startHeartbeat();
    } catch(e) { logUart('ERR', 'BLE: ' + (e.message || 'Cancelled')); }
  };

  window.updateConnUI = function(){
    const d = document.getElementById('connDot'), t = document.getElementById('connTxt');
    const b = document.getElementById('btnConn'), h = document.getElementById('hubEngStat');
    if (d) d.classList.toggle('on', S.connected);
    if (t) t.textContent = S.connected ? 'Connected' : 'Offline';
    if (b) b.classList.toggle('on', S.connected);
    if (h) h.textContent = 'Native Engine: ' + (S.connected ? 'Connected' : 'Disconnected');
  };

  window.setWakeLock = async function(on){
    S.wakeLock = !!on; saveChaos();
    try {
      if (on && navigator.wakeLock) wakeObj = await navigator.wakeLock.request('screen');
      else if (wakeObj) { await wakeObj.release(); wakeObj = null; }
    } catch(e){}
  };

  function startHeartbeat(){
    clearInterval(hbTimer);
    hbTimer = setInterval(()=>{
      if (S.connected && S.wakeLock && !S.sonar) sendCmd('K');
    }, Math.max(5, S.hbSec || 12) * 1000);
  }
})();
