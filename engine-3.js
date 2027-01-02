/* CHAOS PROMISE V13.7 — Part 3C: UI Controllers, Sliders, 3D PCB, Tabs, HUB & Popups */
(function(){
  const S = window.CHAOS;
  const LOGOS = [
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6 3"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M6 12c2-4 4 4 6 0s4 4 6 0"/>'
  ];

  function buildWell(id){
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = '';
    for (let i = 0; i < 25; i++) {
      const d = document.createElement('i');
      d.className = 'led-dot'; d.dataset.i = i;
      el.appendChild(d);
    }
  }

  function bindCapSlider(el, onVal){
    if (!el) return;
    const min = +el.dataset.min || 0, max = +el.dataset.max || 100;
    function setFromX(clientX){
      const r = el.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
      const v = Math.round(min + pct * (max - min));
      updateCapFill(el, v);
      onVal(v);
    }
    el.addEventListener('pointerdown', e=>{
      el.setPointerCapture(e.pointerId); setFromX(e.clientX);
    });
    el.addEventListener('pointermove', e=>{ if (e.buttons) setFromX(e.clientX); });
  }

  window.updateCapFill = function(el, val){
    if (!el) return;
    const min = +el.dataset.min || 0, max = +el.dataset.max || 100;
    const pct = Math.max(6, Math.min(100, ((val - min) / (max - min)) * 100));
    const f = el.querySelector('.cap-fill');
    if (f) f.style.width = pct + '%';
    const out = document.getElementById(el.dataset.out);
    if (out) out.textContent = val + (el.dataset.unit || '');
  };

  function bindRotary(el, onDeg){
    if (!el) return;
    function upd(e){
      const r = el.getBoundingClientRect();
      const deg = (Math.round(Math.atan2(e.clientY - (r.top + r.height/2), e.clientX - (r.left + r.width/2)) * 180 / Math.PI) + 450) % 360;
      onDeg(deg);
    }
    el.addEventListener('pointerdown', e=>{ el.setPointerCapture(e.pointerId); upd(e); });
    el.addEventListener('pointermove', e=>{ if (e.buttons) upd(e); });
  }

  // 99 Icons Renderer + AI Keyword Search
  let curCat = 'All';
  window.renderIcons = function(){
    const grid = document.getElementById('iconGrid');
    if (!grid) return;
    const q = (document.getElementById('iconSearch')?.value || '').trim().toLowerCase();
    const list = (window.CHAOS_ICONS || []).filter(ic=>{
      if (curCat !== 'All' && ic.c !== curCat) return false;
      if (q && !(ic.n.toLowerCase().includes(q) || ic.k.includes(q) || String(ic.id) === q)) return false;
      return true;
    });
    grid.innerHTML = '';
    const frag = document.createDocumentFragment();
    list.forEach(ic=>{
      const card = document.createElement('div');
      card.className = 'icon-card neu' + (S.iconId === ic.id ? ' on' : '');
      const mat = window.parseIcon5(ic.f[0]);
      let dots = '';
      for (let i = 0; i < 25; i++) dots += `<i class="led-dot${mat[i]?' lit':''}"></i>`;
      card.innerHTML = `<div class="led-well icon-mini">${dots}</div><div class="icon-name">${ic.id}. ${ic.n}</div>`;
      card.onclick = ()=>{ S.iconId = ic.id; S.m = 0; sendCmd('A:' + ic.id); playBeep(740, 50); renderIcons(); };
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  };

  // 25-LED Interactive PWM Drawing Pad
  window.renderDrawPad = function(){
    const pad = document.getElementById('drawPad');
    if (!pad) return;
    let hex = 'E:';
    for (let i = 0; i < 25; i++) {
      const v = S.customFrame[i] || 0;
      const dot = pad.children[i];
      if (dot) {
        dot.classList.toggle('lit', v > 0);
        dot.style.opacity = v > 0 ? (0.3 + (v/255)*0.7).toFixed(2) : '1';
      }
      hex += Math.min(15, Math.round(v / 17)).toString(16).toUpperCase();
    }
    const out = document.getElementById('ledHexOut');
    if (out) out.textContent = hex;
  };

  // Sensor & Compass UI Refresh
  window.updateSensorUI = function(){
    const set = (id, v)=>{ const e = document.getElementById(id); if (e) e.textContent = v; };
    set('valTemp', S.temp + ' °C');
    set('valLight', S.sLight ? S.light + ' /255' : 'OFF /255');
    set('valMic', S.sMic ? S.mic + ' /255' : 'OFF /255');
    set('valSteps', S.steps + ' stp');
    set('valVolt', S.volt + ' V');
    set('valCpu', S.cpu + ' MHz');
    set('valPitch', Math.round(S.pitch) + '°');
    set('valRoll', Math.round(S.roll) + '°');
    set('valYaw', Math.round(S.yaw) + '°');
    set('valG', S.g.toFixed(2) + 'g');
    const dirs = ['NORTH','NE','EAST','SE','SOUTH','SW','WEST','NW'];
    const dName = dirs[Math.round(S.heading / 45) % 8];
    set('compassRead', Math.round(S.heading) + '° ' + dName);
    set('compassLvl', `LEVEL · P:${Math.round(S.pitch)}° R:${Math.round(S.roll)}°`);
    set('dialVal', Math.round(S.heading) + '°');
    set('dialSub', dName);
    const cn = document.getElementById('compassNeedle'), dn = document.getElementById('dialNeedle');
    if (cn) cn.style.transform = `rotate(${S.heading}deg)`;
    if (dn) dn.style.transform = `rotate(${S.heading}deg)`;
    set('valRtt', S.rtt ? S.rtt + ' ms' : '-- ms');
    set('valDist', S.dist ? S.dist + ' m' : '-- m');
    set('valRssi', 'Est RSSI: ' + (S.rssi ? S.rssi + ' dBm' : '-- dBm'));
    const sb = document.getElementById('sigBars');
    if (sb) {
      const bars = S.connected ? Math.max(1, Math.min(5, Math.round((100 + (S.rssi || -65)) / 10))) : 0;
      [...sb.children].forEach((b, i)=>b.classList.toggle('on', i < bars));
    }
    const cnt = [S.sLight, S.sMic, S.sComp, S.mpu].filter(Boolean).length;
    set('sensCount', cnt + '/4 ON · MANUAL');
  };

  // Master UI Sync
  window.refreshAllUI = function(){
    applyVisuals(); updateConnUI(); updateSensorUI();
    const setCls = (id, on)=>{ const e = document.getElementById(id); if (e) e.classList.toggle('on', !!on); };
    setCls('tile-display', S.display); setCls('tile-sound', S.sound); setCls('tile-flip', S.flip);
    setCls('tile-eco', S.eco); setCls('tile-theft', S.theft); setCls('tile-clap', S.clap);
    setCls('tile-bsiren', S.boardSiren > 0); setCls('tile-psiren', S.phoneSiren);
    setCls('swAutoRec', S.autoRec); setCls('swWake', S.wakeLock); setCls('swMpu', S.mpu);
    setCls('swLoop', S.loopText); setCls('swScroll', S.scrollText);
    setCls('swBoardSiren', S.boardSiren > 0); setCls('swPhoneSiren', S.phoneSiren);
    setCls('swAutoPhoneSiren', S.autoPhoneSiren); setCls('swTheftHero', S.theft);
    setCls('swLive2s', S.live2s); setCls('swInstant', S.instant);
    setCls('swLight', S.sLight); setCls('swMic', S.sMic); setCls('swComp', S.sComp); setCls('swSonar', S.sonar);

    document.querySelectorAll('.mode-btn').forEach(b=>b.classList.toggle('on', +b.dataset.m === S.m));
    document.querySelectorAll('.rem-btn').forEach(b=>b.classList.toggle('on', b.dataset.rem === S.remMode));
    document.querySelectorAll('.cam-btn').forEach(b=>b.classList.toggle('on', b.dataset.cam === S.cam));
    document.querySelectorAll('.bsiren-btn').forEach(b=>b.classList.toggle('on', +b.dataset.p === (S.boardSiren || 1)));
    document.querySelectorAll('.psiren-btn').forEach(b=>b.classList.toggle('on', b.dataset.s === S.sirenTone));

    // Hero Vertical Slider + Mode Ring
    const vv = S.vMode === 'brt' ? S.brt : S.vol;
    const vf = document.getElementById('vFill'), vt = document.getElementById('vVal'), vl = document.getElementById('vModeLbl');
    if (vf) vf.style.height = Math.max(8, vv) + '%';
    if (vt) vt.textContent = vv + '%';
    if (vl) vl.textContent = S.vMode === 'brt' ? 'BRIGHT' : 'VOLUME';
    const rn = document.getElementById('modeRingNum'), rm = document.getElementById('modeRingName'), rf = document.getElementById('modeRingFg');
    if (rn) rn.textContent = String(S.m).padStart(2,'0');
    if (rm) rm.textContent = window.MODE_NAMES[S.m] || 'Normal';
    if (rf) rf.style.strokeDashoffset = (138 - (138 * (S.m + 1) / 12)).toFixed(1);
    const hb = document.getElementById('heroBlock');
    if (hb) hb.textContent = `M:${String(S.m).padStart(2,'0')} · ${window.MODE_NAMES[S.m]}`;
    const av = document.getElementById('btnActionVid');
    if (av) av.textContent = S.videoRec ? '● Recording Video (Tap Stop)' : '+ Start Unlimited Video (Hold A+B 5s)';
    const hm = document.getElementById('hubModeStat');
    if (hm) hm.textContent = `Mode: ${S.remMode.toUpperCase()} · Vid: ${S.cam==='F'?'FRONT [F]':'BACK [B]'} (Mic ON)`;
    const lo = document.getElementById('logoSvg');
    if (lo) lo.innerHTML = LOGOS[S.logoIdx % LOGOS.length];

    // Update all capsulated sliders
    const slMap = {
      'sl-vol':S.vol, 'sl-brt':S.brt, 'sl-tempo':S.tempo, 'sl-textspd':S.textSpd, 'sl-brush':S.brush,
      'sl-step':S.sensStep, 'sl-theft':S.sensTheft, 'sl-clap':S.sensClap,
      'sl-speed':S.speed, 'sl-smooth':S.smooth, 'sl-lat':S.latency
    };
    Object.keys(slMap).forEach(id=>updateCapFill(document.getElementById(id), slMap[id]));
  };

  window.triggerAlarm = function(type){
    const m = document.getElementById('alarmModal'), t = document.getElementById('alarmTitle'), s = document.getElementById('alarmSub');
    if (t) t.textContent = type === 'theft' ? 'ANTI-THEFT BREACH' : type === 'clap' ? 'CLAP GUARD TRIGGERED' : 'FIND MY PHONE';
    if (s) s.textContent = 'Micro:bit V2 motion / acoustic alert active.';
    if (m) m.classList.add('open');
    if (S.autoPhoneSiren) playSirenAudio(S.sirenTone);
    if (navigator.vibrate) navigator.vibrate([300,150,300,150,400]);
  };

  window.playCatExit = function(){
    const o = document.getElementById('catOverlay');
    if (!o) return;
    o.classList.add('open');
    playBeep(660, 120);
    setTimeout(()=>o.classList.remove('open'), 4500);
  };

  window.initChaosApp = function(){
    ['heroLed','pcbLed','clkLed','drawPad'].forEach(buildWell);
    // Build 12 extruded solid PCB thickness layers
    const pcb = document.getElementById('pcb3d');
    if (pcb) {
      for (let z = 1; z <= 11; z++) {
        const l = document.createElement('div');
        l.className = 'pcb-layer';
        l.style.transform = `translateZ(-${z}px)`;
        pcb.appendChild(l);
      }
      let rx = -14, ry = 18;
      const updPcb = ()=>{ pcb.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; S.pitch=rx; S.roll=ry; updateSensorUI(); };
      updPcb();
      const st = document.getElementById('pcbStage');
      let lx = 0, ly = 0;
      st.addEventListener('pointerdown', e=>{ st.setPointerCapture(e.pointerId); lx=e.clientX; ly=e.clientY; });
      st.addEventListener('pointermove', e=>{
        if (!e.buttons) return;
        ry += (e.clientX - lx) * 0.7; rx -= (e.clientY - ly) * 0.7;
        lx = e.clientX; ly = e.clientY; updPcb();
      });
    }

    // Bind Vertical Hero Slider
    const vs = document.getElementById('vSlider');
    if (vs) {
      const setV = y=>{
        const r = vs.getBoundingClientRect();
        const v = Math.round(Math.max(0, Math.min(1, 1 - (y - r.top) / r.height)) * 100);
        if (S.vMode === 'brt') { S.brt = v; sendCmd('B:' + Math.round(v*2.55)); }
        else { S.vol = v; sendCmd('V:' + Math.round(v*2.55)); }
        refreshAllUI();
      };
      vs.addEventListener('pointerdown', e=>{ vs.setPointerCapture(e.pointerId); setV(e.clientY); });
      vs.addEventListener('pointermove', e=>{ if (e.buttons) setV(e.clientY); });
    }

    // Bind All Horizontal Capsulated Sliders
    const cfgSl = [
      ['sl-vol',     v=>{ S.vol=v; sendCmd('V:'+Math.round(v*2.55)); refreshAllUI(); }],
      ['sl-brt',     v=>{ S.brt=v; sendCmd('B:'+Math.round(v*2.55)); refreshAllUI(); }],
      ['sl-tempo',   v=>{ S.tempo=v; sendCmd('F:'+v); }],
      ['sl-textspd', v=>{ S.textSpd=v; sendCmd('W:'+v); }],
      ['sl-brush',   v=>{ S.brush=v; }],
      ['sl-step',    v=>{ S.sensStep=v; }],
      ['sl-theft',   v=>{ S.sensTheft=v; }],
      ['sl-clap',    v=>{ S.sensClap=v; }],
      ['sl-speed',   v=>{ S.speed=v; saveChaos(); }],
      ['sl-smooth',  v=>{ S.smooth=v; saveChaos(); }],
      ['sl-lat',     v=>{ S.latency=v; saveChaos(); }]
    ];
    cfgSl.forEach(([id, fn])=>bindCapSlider(document.getElementById(id), fn));

    // Bind Rotary Dial & Aviation Compass
    const onHeading = deg=>{ S.heading = deg; updateSensorUI(); };
    bindRotary(document.getElementById('dialWrap'), onHeading);
    bindRotary(document.getElementById('compassRing'), onHeading);

    // 25-LED Draw Pad Pointer Drag
    const pad = document.getElementById('drawPad');
    if (pad) {
      let paintVal = 255;
      const paintAt = (x, y)=>{
        const el = document.elementFromPoint(x, y);
        if (el && el.parentElement === pad) {
          S.customFrame[+el.dataset.i] = paintVal;
          renderDrawPad();
        }
      };
      pad.addEventListener('pointerdown', e=>{
        pad.setPointerCapture(e.pointerId);
        const i = +e.target.dataset.i;
        paintVal = S.customFrame[i] > 0 ? 0 : S.brush;
        paintAt(e.clientX, e.clientY);
      });
      pad.addEventListener('pointermove', e=>{ if (e.buttons) paintAt(e.clientX, e.clientY); });
    }

    // Cursor Test Pad
    const cp = document.getElementById('cursorPad'), cd = document.getElementById('cursorDot');
    if (cp && cd) {
      const moveC = e=>{
        const r = cp.getBoundingClientRect();
        cd.style.left = Math.max(10, Math.min(r.width-10, e.clientX - r.left)) + 'px';
        cd.style.top  = Math.max(10, Math.min(r.height-10, e.clientY - r.top)) + 'px';
        cd.style.borderColor = S.cursorColor;
      };
      cp.addEventListener('pointerdown', e=>{ cp.setPointerCapture(e.pointerId); moveC(e); });
      cp.addEventListener('pointermove', e=>{ if (e.buttons) moveC(e); });
    }

    // Category Filter & Search
    document.querySelectorAll('.cat-btn').forEach(b=>b.onclick=()=>{
      curCat = b.dataset.cat;
      document.querySelectorAll('.cat-btn').forEach(x=>x.classList.toggle('on', x===b));
      renderIcons();
    });
    const is = document.getElementById('iconSearch');
    if (is) is.oninput = renderIcons;

    // Dock Tab Switcher (Fixed Bottom)
    document.querySelectorAll('.dock-btn').forEach(b=>b.onclick=()=>{
      document.querySelectorAll('.dock-btn').forEach(x=>x.classList.toggle('active', x===b));
      document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active', v.id === 'view-' + b.dataset.tab));
      window.scrollTo({top:0, behavior:'instant'});
    });

    // Live Clock + 500ms Sonar Loop
    setInterval(()=>{
      const d = new Date();
      let h = d.getHours(), ap = h >= 12 ? 'PM' : 'AM';
      if (S.clk12) h = h % 12 || 12;
      const hh = String(h).padStart(2,'0'), mm = String(d.getMinutes()).padStart(2,'0'), ss = String(d.getSeconds()).padStart(2,'0');
      const ht = document.getElementById('heroTime'), hd = document.getElementById('heroDate');
      if (ht) ht.textContent = `${hh}:${mm}${S.clk12 ? ' ' + ap : ''}`;
      if (hd) hd.textContent = d.toLocaleDateString(undefined, {weekday:'short', day:'2-digit', month:'short'}).toUpperCase();
      if (S.clkAuto && d.getSeconds() === 0) sendCmd(`G:${hh}:${mm}`);
      if (S.live2s && d.getSeconds() % 2 === 0) sendCmd('S');
    }, 1000);
    setInterval(()=>{ if (S.sonar) { sendCmd('K'); playBeep(1100, 45); } }, 500);

    // Populate Button Studio 1x-10x rows
    ['A','B'].forEach(btn=>{
      const box = document.getElementById('btnStudio' + btn);
      if (!box) return;
      let html = '';
      for (let i = 1; i <= 10; i++) {
        const val = (btn==='A'?S.tapsA:S.tapsB)[i] || '';
        html += `<div class="dev-row"><span class="sub">${i}×${btn}</span><input class="inp" style="max-width:65%" value="${val}" placeholder="Action / UART" onchange="CHAOS.taps${btn}[${i}]=this.value;saveChaos()"></div>`;
      }
      box.innerHTML = html;
    });

    renderIcons(); renderDrawPad(); refreshAllUI(); startLedEngine();
    if (S.splashOn) {
      const sp = document.getElementById('splashOverlay');
      if (sp) { sp.classList.add('open'); setTimeout(()=>sp.classList.remove('open'), Math.min(4000, S.splashMs || 1800)); }
    }
  };
})();
