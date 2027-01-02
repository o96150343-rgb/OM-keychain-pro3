/* CHAOS PROMISE V13.7 — UI 2: Keep-Alive, 3D PCB, 12 Modes, Messages & Siren Studio */
document.getElementById('view-control').insertAdjacentHTML('beforeend', `
  <!-- Keep-Alive & Auto-Reconnect -->
  <div class="card neu">
    <div class="between"><span class="lbl">KEEP-ALIVE &amp; AUTO-RECONNECT</span><button class="btn sm" onclick="toggleConnect(true)">Force Reconnect</button></div>
    <div class="dev-row mt6"><div><b>Auto-Reconnect</b><div class="sub">Up to 6 retries on drop</div></div><button id="swAutoRec" class="sw" onclick="CHAOS.autoRec=!CHAOS.autoRec;saveChaos();refreshAllUI()"><i></i></button></div>
    <div class="dev-row"><div><b>Keep-Alive &amp; Wake Lock</b><div class="sub">12s K heartbeat (pauses on Sonar)</div></div><button id="swWake" class="sw" onclick="setWakeLock(!CHAOS.wakeLock);refreshAllUI()"><i></i></button></div>
  </div>

  <!-- 3D Live Tilt (MPU) Solid 12px PCB -->
  <div class="card neu">
    <div class="between"><span class="lbl">3D LIVE TILT (SOLID 12PX V2 PCB)</span><button id="swMpu" class="sw" onclick="CHAOS.mpu=!CHAOS.mpu;sendCmd('Q:'+(CHAOS.mpu?1:0));refreshAllUI()"><i></i></button></div>
    <div id="pcbStage" class="pcb-stage mt8">
      <div id="pcb3d" class="pcb-3d" data-pcb="black">
        <div class="pcb-face">
          <div class="between" style="width:100%;font-size:0.58em;font-weight:800"><span>V2</span><span style="color:#e5a928">LOGO</span><span>MIC</span></div>
          <div id="pcbLed" class="led-well" style="width:58px;height:58px;padding:5px;border-radius:10px;gap:3px"></div>
          <div class="pcb-pins"><i></i><i></i><i></i><i></i><i></i></div>
        </div>
        <div class="pcb-face pcb-back"><div class="sub" style="color:#9aa4b2;font-size:0.6em">nRF52833 · V2 BACK<br>USB · JST · SPEAKER</div></div>
      </div>
    </div>
    <div class="grid4 mt8">
      <button class="btn sm" onclick="document.getElementById('pcb3d').dataset.pcb='black'">Black</button>
      <button class="btn sm" onclick="document.getElementById('pcb3d').dataset.pcb='white'">White</button>
      <button class="btn sm" onclick="document.getElementById('pcb3d').dataset.pcb='cyan'">Cyan</button>
      <button class="btn sm" onclick="document.getElementById('pcb3d').dataset.pcb='yellow'">Yellow</button>
    </div>
    <div class="grid4 mt8" style="text-align:center">
      <div class="neu-in" style="border-radius:12px;padding:6px"><div class="sub">PITCH</div><b id="valPitch">0°</b></div>
      <div class="neu-in" style="border-radius:12px;padding:6px"><div class="sub">ROLL</div><b id="valRoll">0°</b></div>
      <div class="neu-in" style="border-radius:12px;padding:6px"><div class="sub">YAW</div><b id="valYaw">0°</b></div>
      <div class="neu-in" style="border-radius:12px;padding:6px"><div class="sub">G-FORCE</div><b id="valG">1.00g</b></div>
    </div>
  </div>

  <!-- Display Modes (12) + Anim Tempo & Text Speed -->
  <div class="card neu">
    <div class="lbl">DISPLAY MODES (12)</div>
    <div class="grid3 mt8">
      ${['Normal','Text','Fade','Blink','Mic Row','Mic Fill','Row Scroll','Clap Guard','Pedometer','Anti-Theft','BT Beacon','Compass']
        .map((n,i)=>`<button class="btn sm mode-btn" data-m="${i}" onclick="sendCmd('M:${i}')">M:${i} ${n}</button>`).join('')}
    </div>
    <div class="sl-wrap">
      <div class="sl-head"><span>ANIM TEMPO</span><span id="outTempo" class="mono">5</span></div>
      <div class="sl-row">
        <div id="sl-tempo" class="cap-track" data-min="1" data-max="10" data-out="outTempo"><div class="cap-fill"><i class="cap-knob"></i></div></div>
        <button class="orb" onclick="CHAOS.tempo=5;sendCmd('F:5')"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>
      </div>
    </div>
    <div class="sl-wrap">
      <div class="sl-head"><span>TEXT SPEED</span><span id="outTxtSpd" class="mono">6</span></div>
      <div class="sl-row">
        <div id="sl-textspd" class="cap-track" data-min="1" data-max="10" data-out="outTxtSpd"><div class="cap-fill"><i class="cap-knob"></i></div></div>
        <button class="orb" onclick="CHAOS.textSpd=6;sendCmd('W:6')"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>
      </div>
    </div>
  </div>

  <!-- Messages & 6 Custom Slots -->
  <div class="card neu">
    <div class="between"><span class="lbl">MESSAGES &amp; QUICK PHRASES</span><button class="btn sm primary" onclick="sendCmd('M:0')">Stop</button></div>
    <div class="row mt8">
      <input id="msgInp" class="inp" placeholder="Type message for micro:bit...">
      <button class="btn primary" onclick="sendCmd('G:'+(document.getElementById('msgInp').value||'CHAOS'))">Send</button>
    </div>
    <div class="dev-row mt6"><span>Loop Text (Q:1/0)</span><button id="swLoop" class="sw" onclick="CHAOS.loopText=!CHAOS.loopText;sendCmd('Q:'+(CHAOS.loopText?1:0));refreshAllUI()"><i></i></button></div>
    <div class="dev-row"><span>Scroll Text (2:1/0)</span><button id="swScroll" class="sw" onclick="CHAOS.scrollText=!CHAOS.scrollText;sendCmd('2:'+(CHAOS.scrollText?1:0));refreshAllUI()"><i></i></button></div>
    <div class="grid3 mt8">
      <button class="btn sm" onclick="sendCmd('G:SILENT')">Silent</button>
      <button class="btn sm" onclick="sendCmd('A:1')">Heart</button>
      <button class="btn sm" onclick="sendCmd('G:KEEP DISTANCE')">Distance</button>
    </div>
    <div class="mt8" style="display:flex;flex-direction:column;gap:6px">
      ${CHAOS.slots.map((txt,i)=>`<div class="row"><input class="inp" value="${txt}" onchange="CHAOS.slots[${i}]=this.value;saveChaos()"><button class="btn sm primary" onclick="sendCmd('G:'+CHAOS.slots[${i}])">Send</button></div>`).join('')}
    </div>
  </div>

  <!-- Siren & Mobile Alarm Studio -->
  <div class="card neu">
    <div class="between"><span class="lbl">SIREN &amp; MOBILE ALARM STUDIO</span><div class="row"><button class="btn sm primary" onclick="playSirenAudio(CHAOS.sirenTone,3000)">Test 3s</button><button class="btn sm" onclick="sendCmd('X')">Stop</button></div></div>
    <div class="dev-row mt6"><span>Board Siren (P:1-3 / P:0)</span><button id="swBoardSiren" class="sw" onclick="sendCmd(CHAOS.boardSiren?'P:0':'P:1')"><i></i></button></div>
    <div class="grid3 mt6">
      <button class="btn sm bsiren-btn" data-p="1" onclick="sendCmd('P:1')">Police P:1</button>
      <button class="btn sm bsiren-btn" data-p="2" onclick="sendCmd('P:2')">High P:2</button>
      <button class="btn sm bsiren-btn" data-p="3" onclick="sendCmd('P:3')">Rapid P:3</button>
    </div>
    <div class="dev-row mt6"><span>Phone Siren (Mobile Speaker)</span><button id="swPhoneSiren" class="sw" onclick="CHAOS.phoneSiren?stopSirenAudio():playSirenAudio(CHAOS.sirenTone);refreshAllUI()"><i></i></button></div>
    <div class="dev-row"><span>Auto Phone Siren on Theft / Clap</span><button id="swAutoPhoneSiren" class="sw" onclick="CHAOS.autoPhoneSiren=!CHAOS.autoPhoneSiren;saveChaos();refreshAllUI()"><i></i></button></div>
    <div class="grid2 mt8">
      <button class="btn sm" onclick="triggerAlarm('theft')">Test Theft Popup</button>
      <button class="btn sm" onclick="triggerAlarm('clap')">Test Clap Popup</button>
    </div>
    <div class="lbl mt8">NORMAL ALERTS (4)</div>
    <div class="grid2 mt6">
      <button class="btn sm psiren-btn" data-s="wail" onclick="CHAOS.sirenTone='wail';playSirenAudio('wail',2500);refreshAllUI()">Wail Police</button>
      <button class="btn sm psiren-btn" data-s="yelp" onclick="CHAOS.sirenTone='yelp';playSirenAudio('yelp',2500);refreshAllUI()">Yelp Pursuit</button>
      <button class="btn sm psiren-btn" data-s="hilo" onclick="CHAOS.sirenTone='hilo';playSirenAudio('hilo',2500);refreshAllUI()">Hi-Lo Euro</button>
      <button class="btn sm psiren-btn" data-s="cyber" onclick="CHAOS.sirenTone='cyber';playSirenAudio('cyber',2500);refreshAllUI()">Cyber Alert</button>
    </div>
    <div class="lbl mt8">MAX POWER SIRENS (4)</div>
    <div class="grid2 mt6">
      <button class="btn sm psiren-btn" data-s="horn" onclick="CHAOS.sirenTone='horn';playSirenAudio('horn',2500);refreshAllUI()">Dual Air Horn</button>
      <button class="btn sm psiren-btn" data-s="raid" onclick="CHAOS.sirenTone='raid';playSirenAudio('raid',2500);refreshAllUI()">Air Raid</button>
      <button class="btn sm psiren-btn" data-s="klaxon" onclick="CHAOS.sirenTone='klaxon';playSirenAudio('klaxon',2500);refreshAllUI()">Dive Klaxon</button>
      <button class="btn sm psiren-btn" data-s="panic" onclick="CHAOS.sirenTone='panic';playSirenAudio('panic',2500);refreshAllUI()">Panic Breach</button>
    </div>
  </div>
`);
