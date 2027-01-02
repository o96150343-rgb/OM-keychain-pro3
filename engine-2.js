/* CHAOS PROMISE V13.7 — Part 3B: 120Hz Micro:bit LED Engine & Web Audio Sirens */
(function(){
  const S = window.CHAOS;
  const MODE_NAMES = [
    'Normal','Text','Fade','Blink','Mic Row','Mic Fill',
    'Row Scroll','Clap Guard','Pedometer','Anti-Theft','BT Beacon','Compass'
  ];
  window.MODE_NAMES = MODE_NAMES;

  let textCols = [], textPos = 0, textLast = 0, textTempMsg = '', textUntil = 0;
  let customUntil = 0, lastFrame = 0, fpsCount = 0, fpsLast = performance.now();
  let vidStart = 0, vidSweep = 0;

  window.triggerLedText = function(str, ms){
    textTempMsg = String(str || '').toUpperCase();
    textCols = window.buildTextCols(textTempMsg);
    textPos = 0; textLast = performance.now();
    textUntil = ms ? performance.now() + ms : 0;
  };

  window.syncVirtualCmd = function(c){
    if (c.startsWith('M:')) { S.m = Math.max(0, Math.min(11, parseInt(c.slice(2)) || 0)); textUntil = 0; }
    else if (c.startsWith('A:')) {
      const id = parseInt(c.slice(2));
      if (id === 0) S.cycle = !S.cycle;
      else if (id >= 1 && id <= 99) { S.iconId = id; S.m = 0; textUntil = 0; customUntil = 0; }
    }
    else if (c.startsWith('G:')) { S.msg = c.slice(2); S.m = 1; triggerLedText(S.msg, 0); }
    else if (c.startsWith('B:')) { S.brt = Math.round((parseInt(c.slice(2)) || 255) / 2.55); }
    else if (c.startsWith('V:')) { S.vol = Math.round((parseInt(c.slice(2)) || 255) / 2.55); }
    else if (c.startsWith('F:')) { S.tempo = Math.max(1, Math.min(10, parseInt(c.slice(2)) || 5)); }
    else if (c.startsWith('W:')) { S.textSpd = Math.max(1, Math.min(10, parseInt(c.slice(2)) || 6)); }
    else if (c.startsWith('D:')) { S.display = c.slice(2) !== '0'; }
    else if (c.startsWith('P:')) { S.boardSiren = parseInt(c.slice(2)) || 0; }
    else if (c === 'T:1') { triggerLedText(S.temp + 'C', 4500); }
    else if (c === 'X') { S.boardSiren = 0; S.theft = false; S.clap = false; stopSirenAudio(); }
    else if (c.startsWith('E:')) {
      const hex = c.slice(2).trim();
      for (let i = 0; i < 25; i++) S.customFrame[i] = parseInt(hex[i] || '0', 16) * 17;
      customUntil = performance.now() + 12000;
    }
    if (window.refreshAllUI) window.refreshAllUI();
  };

  function getIconFrame(id, tick){
    const list = window.CHAOS_ICONS || [];
    const ic = list[(id - 1 + list.length) % list.length] || list[0];
    if (!ic) return new Uint8Array(25);
    const fi = Math.floor(tick) % ic.f.length;
    return window.parseIcon5(ic.f[fi]);
  }

  function computeMatrix(now){
    const out = new Uint8Array(25);
    if (!S.display) return out;
    const brtScale = (S.eco ? 0.45 : 1) * (Math.max(5, S.brt) / 100);
    const tempoMs = Math.max(110, 820 - S.tempo * 68);
    const tick = now / tempoMs;

    // Unlimited Video 5->1 countdown then 1->25 sweep
    if (S.videoRec) {
      const el = (now - vidStart) / 1000;
      if (el < 5) {
        const num = String(5 - Math.floor(el));
        const cols = window.buildTextCols(num);
        for (let c = 0; c < 5; c++) {
          const m = cols[c + 5] || 0;
          for (let r = 0; r < 5; r++) if ((m >> r) & 1) out[r*5+c] = 255;
        }
      } else {
        vidSweep = Math.floor((now / 120) % 25);
        for (let i = 0; i <= vidSweep; i++) out[i] = 255;
      }
      return applyFlipBrt(out, brtScale);
    }

    // Board Siren Strobe Override
    if (S.boardSiren > 0) {
      const half = Math.floor(now / (S.boardSiren === 3 ? 90 : 180)) % 2;
      for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
        if ((half === 0 && c < 2) || (half === 1 && c > 2)) out[r*5+c] = 255;
      }
      return applyFlipBrt(out, brtScale);
    }

    // Custom 25-LED E: Frame
    if (customUntil > now) {
      for (let i = 0; i < 25; i++) out[i] = S.customFrame[i];
      return applyFlipBrt(out, brtScale);
    }

    // Remote Mode Badge (Media / Scroll / Air Mouse)
    if (S.remMode !== 'off' && textUntil < now && S.m === 0) {
      const ch = S.remMode === 'media' ? 'M' : S.remMode === 'scroll' ? 'S' : 'A';
      const cols = window.buildTextCols(ch);
      for (let c = 0; c < 5; c++) {
        const m = cols[c + 5] || 0;
        for (let r = 0; r < 5; r++) if ((m >> r) & 1) out[r*5+c] = 255;
      }
      return applyFlipBrt(out, brtScale);
    }

    // Active Text (Mode 1 or Temp/Clock flash)
    if (S.m === 1 || textUntil > now) {
      if (!textCols.length) textCols = window.buildTextCols(S.msg || 'CHAOS');
      const spdMs = Math.max(45, 250 - S.textSpd * 19);
      if (now - textLast > spdMs) {
        textLast = now;
        textPos++;
        if (textPos >= textCols.length - 4) {
          if (S.loopText || S.m === 1) textPos = 0;
          else textUntil = 0;
        }
      }
      for (let c = 0; c < 5; c++) {
        const m = textCols[textPos + c] || 0;
        for (let r = 0; r < 5; r++) if ((m >> r) & 1) out[r*5+c] = 255;
      }
      return applyFlipBrt(out, brtScale);
    }

    // Icon Cycle if unlocked
    const activeIcon = S.cycle ? (Math.floor(now / 1500) % 99) + 1 : S.iconId;
    const base = getIconFrame(activeIcon, tick);

    switch (S.m) {
      case 0: out.set(base); break;
      case 2: { // Fade
        const a = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(now / (tempoMs * 0.8)));
        for (let i = 0; i < 25; i++) out[i] = Math.round(base[i] * a);
        break;
      }
      case 3: // Blink
        if (Math.floor(tick) % 2 === 0) out.set(base);
        break;
      case 4: { // Mic Row Bars
        const lv = S.sMic ? Math.max(1, Math.round(S.mic / 51)) : (1 + Math.floor(Math.abs(Math.sin(now/180))*5));
        for (let c = 0; c < 5; c++) {
          const h = Math.min(5, Math.max(1, lv - Math.abs(c - 2) + (Math.floor(now/140 + c) % 2)));
          for (let r = 5 - h; r < 5; r++) out[r*5+c] = 255;
        }
        break;
      }
      case 5: { // Mic Fill
        const cnt = S.sMic ? Math.round((S.mic / 255) * 25) : Math.floor((0.5 + 0.5 * Math.sin(now/260)) * 25);
        for (let i = 0; i < cnt; i++) out[24 - i] = 255;
        break;
      }
      case 6: { // Row Scroll
        const shift = Math.floor(tick) % 5;
        for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) out[((r + shift) % 5)*5 + c] = base[r*5 + c];
        break;
      }
      case 7: // Clap Guard
        out.set(getIconFrame(Math.floor(tick)%2 ? 70 : 15, 0)); break;
      case 8: // Pedometer
        out.set(getIconFrame(72, tick)); break;
      case 9: // Anti-Theft
        out.set(getIconFrame(38, tick)); break;
      case 10: { // BT Beacon Radar
        const ring = Math.floor(tick) % 3;
        for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
          const d = Math.max(Math.abs(r - 2), Math.abs(c - 2));
          if (d === ring) out[r*5+c] = 255;
        }
        break;
      }
      case 11: { // Compass Arrow synced to heading
        const idx = Math.round(((S.heading % 360) + 360) % 360 / 45) % 8;
        const map = [81, 85, 84, 86, 82, 87, 83, 88];
        out.set(getIconFrame(map[idx], 0));
        break;
      }
    }
    return applyFlipBrt(out, brtScale);
  }

  function applyFlipBrt(arr, scale){
    const res = new Uint8Array(25);
    for (let i = 0; i < 25; i++) {
      const idx = S.flip ? (24 - i) : i;
      res[idx] = Math.round(arr[i] * scale);
    }
    return res;
  }

  function paintWell(id, mat){
    const el = document.getElementById(id);
    if (!el || el.children.length !== 25) return;
    for (let i = 0; i < 25; i++) {
      const dot = el.children[i];
      const v = mat[i];
      if (v > 10) {
        dot.classList.add('lit');
        dot.style.opacity = (0.28 + (v / 255) * 0.72).toFixed(2);
      } else {
        dot.classList.remove('lit');
        dot.style.opacity = '1';
      }
    }
  }

  window.setVideoRec = function(on){
    S.videoRec = !!on;
    if (on) vidStart = performance.now();
    sendCmd(on ? ('VID:START:' + S.cam) : 'VID:STOP');
    if (window.refreshAllUI) window.refreshAllUI();
  };

  window.startLedEngine = function(){
    function loop(now){
      fpsCount++;
      if (now - fpsLast >= 600) {
        const fps = Math.round((fpsCount * 1000) / (now - fpsLast));
        const fEl = document.getElementById('fpsTxt');
        if (fEl) fEl.textContent = Math.min(120, fps) + ' FPS';
        fpsCount = 0; fpsLast = now;
      }
      if (now - lastFrame >= 16) {
        lastFrame = now;
        const mat = computeMatrix(now);
        paintWell('heroLed', mat);
        paintWell('pcbLed', mat);
        paintWell('clkLed', mat);
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  };

  // Web Audio Studio (Board Beeper + 8 Phone Sirens + 500ms Sonar Beep)
  let actx = null, sOsc = null, sGain = null, sInt = null;
  function getAudio(){
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  window.playBeep = function(freq, ms){
    if (!S.sound) return;
    try {
      const c = getAudio(), o = c.createOscillator(), g = c.createGain();
      o.frequency.value = freq || 880; g.gain.value = (S.vol / 100) * 0.16;
      o.connect(g); g.connect(c.destination); o.start();
      setTimeout(()=>{ try{o.stop();}catch(e){} }, ms || 90);
    } catch(e){}
  };
  window.stopSirenAudio = function(){
    clearInterval(sInt); sInt = null;
    try { if (sOsc) sOsc.stop(); } catch(e){}
    sOsc = null; S.phoneSiren = false;
  };
  window.playSirenAudio = function(tone, durMs){
    stopSirenAudio();
    try {
      const c = getAudio();
      sOsc = c.createOscillator(); sGain = c.createGain();
      sOsc.type = (tone === 'horn' || tone === 'klaxon' || tone === 'panic') ? 'sawtooth' : 'triangle';
      sGain.gain.value = (S.vol / 100) * 0.25;
      sOsc.connect(sGain); sGain.connect(c.destination); sOsc.start();
      S.phoneSiren = true;
      let t = 0;
      const cfg = {
        wail:[520,1180,60], yelp:[600,1400,25], hilo:[660,880,320], cyber:[440,1760,45],
        horn:[320,410,180], raid:[380,1250,90], klaxon:[280,560,140], panic:[700,1900,30]
      }[tone || S.sirenTone] || [520,1180,60];
      sInt = setInterval(()=>{
        if (!sOsc) return;
        t += 0.18;
        const v = tone === 'hilo' ? (Math.floor(t) % 2 ? cfg[1] : cfg[0])
          : cfg[0] + (cfg[1] - cfg[0]) * (0.5 + 0.5 * Math.sin(t));
        sOsc.frequency.setTargetAtTime(v, c.currentTime, 0.02);
      }, cfg[2]);
      if (durMs) setTimeout(()=>{ stopSirenAudio(); if (window.refreshAllUI) window.refreshAllUI(); }, durMs);
    } catch(e){}
  };
})();
