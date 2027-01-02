/* CHAOS PROMISE V13.7 — UI 1: Soft Liquid Hero Deck, Style Switcher, Trio & Quick Tiles */
document.getElementById('view-control').insertAdjacentHTML('beforeend', `
  <!-- Soft Liquid Master Hero Card -->
  <div class="card neu">
    <div class="between">
      <div>
        <div id="heroDate" class="hero-date">SAT, 02 JAN</div>
        <div id="heroTime" class="hero-time">11:00 AM</div>
      </div>
      <div class="row">
        <div id="clkLed" class="led-well" style="width:48px;height:48px;padding:5px;border-radius:50%;gap:2px"></div>
        <div class="sub mono" style="font-size:0.65em">TX <b id="txCnt">0</b><br>RX <b id="rxCnt">0</b></div>
      </div>
    </div>

    <div class="hero-groove neu-in">
      <div>
        <div class="sub" style="font-size:0.64em">CURRENT BLOCK</div>
        <b id="heroBlock" style="font-size:0.86em">M:00 · Normal</b>
      </div>
      <div class="row">
        <button class="btn sm" onclick="CHAOS.clk12=!CHAOS.clk12;saveChaos()">12H</button>
        <button class="btn sm primary" onclick="const d=new Date();sendCmd('G:'+d.toTimeString().slice(0,5))">Sync</button>
        <button class="btn sm" onclick="CHAOS.clkAuto=!CHAOS.clkAuto;saveChaos();this.classList.toggle('on',CHAOS.clkAuto)">Auto</button>
      </div>
    </div>

    <div class="hero-mid">
      <div id="dialWrap" class="dial-wrap neu">
        <div id="dialNeedle" class="dial-needle"></div>
        <div class="dial-read"><b id="dialVal">0°</b><span id="dialSub">NORTH</span></div>
      </div>
      <div class="led-box">
        <div id="heroLed" class="led-well"></div>
        <div class="peanut neu">
          <button onclick="CHAOS.iconId=(CHAOS.iconId%99)+1;sendCmd('A:'+CHAOS.iconId);playBeep(700,45)">A</button>
          <i class="sep"></i>
          <button onclick="CHAOS.m=(CHAOS.m+1)%12;sendCmd('M:'+CHAOS.m);playBeep(820,45)">B</button>
        </div>
      </div>
    </div>

    <div class="grid2 mt8">
      <button class="btn sm" onclick="sendCmd('T:1');playBeep(940,55)">LOGO · Temp</button>
      <button class="btn sm" onclick="sendCmd('X');playBeep(520,60)">A+B · Disarm</button>
    </div>
  </div>

  <!-- Standalone Recessed Action Capsule -->
  <div class="action-groove neu">
    <div id="btnActionVid" class="action-track neu-in" onclick="setVideoRec(!CHAOS.videoRec)">+ Start Unlimited Video (Hold A+B 5s)</div>
    <button class="orb" onclick="sendCmd('X');playBeep(520,60)" title="A+B"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
  </div>

  <!-- 3-Column Soft Liquid Trio -->
  <div class="trio">
    <div class="trio-col neu">
      <div style="text-align:center;cursor:pointer" onclick="CHAOS.vMode=CHAOS.vMode==='brt'?'vol':'brt';refreshAllUI()">
        <b id="vVal" style="font-size:1.05em">100%</b>
        <div id="vModeLbl" class="sub" style="font-size:0.64em">BRIGHT</div>
      </div>
      <div id="vSlider" class="v-slider neu-in"><div id="vFill" class="v-fill"></div></div>
    </div>

    <div class="trio-col neu">
      <div style="text-align:center"><b style="font-size:0.8em">Pulse</b><div class="sub" style="font-size:0.62em">Ping / Siren</div></div>
      <div class="core-pad neu-in" onclick="sendCmd('K');playBeep(1040,50)" oncontextmenu="event.preventDefault();sendCmd('P:1')">
        <div class="core-inner neu"><i class="core-dot"></i></div>
      </div>
      <div class="sub" style="font-size:0.64em">Tap · Hold</div>
    </div>

    <div class="stack-col">
      <div class="mini-card neu">
        <div class="lbl" style="font-size:0.62em">ANTI-THEFT</div>
        <button id="swTheftHero" class="sw" onclick="CHAOS.theft=!CHAOS.theft;sendCmd(CHAOS.theft?'M:9':'X');refreshAllUI()"><i></i></button>
      </div>
      <div class="mini-card neu" style="cursor:pointer" onclick="CHAOS.m=(CHAOS.m+1)%12;sendCmd('M:'+CHAOS.m)">
        <div style="position:relative;display:grid;place-items:center">
          <svg class="ring-svg" viewBox="0 0 50 50">
            <circle class="ring-bg" cx="25" cy="25" r="22"/>
            <circle id="modeRingFg" class="ring-fg" cx="25" cy="25" r="22" stroke-dasharray="138" stroke-dashoffset="126"/>
          </svg>
          <b id="modeRingNum" style="position:absolute;font-size:0.78em">00</b>
        </div>
        <div id="modeRingName" class="sub" style="font-size:0.62em">Normal</div>
      </div>
    </div>
  </div>

  <!-- Compact Style Bar: Accent (Orange/Black/White), Angle, Size, BG -->
  <div class="card neu">
    <div class="between"><span class="lbl">UI STYLE &amp; COLOR</span><span class="sub">120Hz Matte</span></div>
    <div class="grid3 mt6">
      <button class="btn sm" onclick="CHAOS.accent='orange';saveChaos();applyVisuals()">Orange</button>
      <button class="btn sm" onclick="CHAOS.accent='black';saveChaos();applyVisuals()">Black</button>
      <button class="btn sm" onclick="CHAOS.accent='white';saveChaos();applyVisuals()">White</button>
    </div>
    <div class="grid4 mt6">
      <button class="btn sm" onclick="CHAOS.size='s';saveChaos();applyVisuals()">S</button>
      <button class="btn sm" onclick="CHAOS.size='m';saveChaos();applyVisuals()">M</button>
      <button class="btn sm" onclick="CHAOS.size='l';saveChaos();applyVisuals()">L</button>
      <button class="btn sm" onclick="CHAOS.size='xl';saveChaos();applyVisuals()">XL</button>
    </div>
    <div class="grid3 mt6">
      <button class="btn sm" onclick="CHAOS.angle='sharp';saveChaos();applyVisuals()">Sharp</button>
      <button class="btn sm" onclick="CHAOS.angle='soft';saveChaos();applyVisuals()">Soft</button>
      <button class="btn sm" onclick="CHAOS.angle='pill';saveChaos();applyVisuals()">Pill</button>
    </div>
  </div>

  <!-- 10 Quick Hardware Tiles + Capsulated VOL & BRT -->
  <div class="card neu">
    <div class="grid5">
      <button id="tile-display" class="tile-btn" onclick="CHAOS.display=!CHAOS.display;sendCmd('D:'+(CHAOS.display?1:0))"><i class="pill-ind"></i><span>Display</span></button>
      <button id="tile-sound" class="tile-btn" onclick="CHAOS.sound=!CHAOS.sound;sendCmd('U:'+(CHAOS.sound?1:0));refreshAllUI()"><i class="pill-ind"></i><span>Sound</span></button>
      <button id="tile-flip" class="tile-btn" onclick="CHAOS.flip=!CHAOS.flip;sendCmd('R:'+(CHAOS.flip?1:0));refreshAllUI()"><i class="pill-ind"></i><span>Flip</span></button>
      <button id="tile-eco" class="tile-btn" onclick="CHAOS.eco=!CHAOS.eco;sendCmd('O:'+(CHAOS.eco?1:0));refreshAllUI()"><i class="pill-ind"></i><span>Eco</span></button>
      <button class="tile-btn" onclick="sendCmd('SNAP');playBeep(1200,40)"><i class="pill-ind"></i><span>Shutter</span></button>
      <button id="tile-theft" class="tile-btn" onclick="CHAOS.theft=!CHAOS.theft;sendCmd(CHAOS.theft?'M:9':'X');refreshAllUI()"><i class="pill-ind"></i><span>Theft</span></button>
      <button id="tile-clap" class="tile-btn" onclick="CHAOS.clap=!CHAOS.clap;sendCmd(CHAOS.clap?'M:7':'X');refreshAllUI()"><i class="pill-ind"></i><span>Clap</span></button>
      <button id="tile-bsiren" class="tile-btn" onclick="sendCmd(CHAOS.boardSiren?'P:0':'P:1')"><i class="pill-ind"></i><span>B-Siren</span></button>
      <button id="tile-psiren" class="tile-btn" onclick="CHAOS.phoneSiren?stopSirenAudio():playSirenAudio(CHAOS.sirenTone);refreshAllUI()"><i class="pill-ind"></i><span>P-Siren</span></button>
      <button class="tile-btn" onclick="sendCmd('X');playBeep(480,60)"><i class="pill-ind"></i><span>Disarm</span></button>
    </div>
    <div class="sl-wrap">
      <div class="sl-head"><span>VOLUME</span><span id="outVol" class="mono">100%</span></div>
      <div class="sl-row">
        <div id="sl-vol" class="cap-track" data-min="0" data-max="100" data-out="outVol" data-unit="%"><div class="cap-fill"><i class="cap-knob"></i></div></div>
        <button class="orb" onclick="CHAOS.vol=100;sendCmd('V:255')"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>
      </div>
    </div>
    <div class="sl-wrap">
      <div class="sl-head"><span>BRIGHTNESS</span><span id="outBrt" class="mono">100%</span></div>
      <div class="sl-row">
        <div id="sl-brt" class="cap-track" data-min="0" data-max="100" data-out="outBrt" data-unit="%"><div class="cap-fill"><i class="cap-knob"></i></div></div>
        <button class="orb" onclick="CHAOS.brt=100;sendCmd('B:255')"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>
      </div>
    </div>
  </div>
`);
