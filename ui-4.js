/* CHAOS PROMISE V13.7 — UI 4: Sensors, Aviation Compass, 500ms RF Sonar & Sensitivity */
window.setAllSensors = function(on){
  CHAOS.sLight = CHAOS.sMic = CHAOS.sComp = CHAOS.mpu = !!on;
  sendCmd('Y:'+(on?1:0)); sendCmd('1:'+(on?1:0)); sendCmd('I:'+(on?1:0)); sendCmd('Q:'+(on?1:0));
  refreshAllUI();
};

document.getElementById('view-sensors').innerHTML = `
  <!-- Master Sensor Switch -->
  <div class="card neu">
    <div class="between"><span class="lbl">MASTER SENSOR SWITCH</span><span id="sensCount" class="sub mono">0/4 ON · MANUAL</span></div>
    <div class="grid2 mt8">
      <button class="btn primary" onclick="setAllSensors(true)">All Sensors ON</button>
      <button class="btn" onclick="setAllSensors(false)">All Sensors OFF</button>
      <button class="btn sm" onclick="sendCmd('S')">Instant Read</button>
      <button class="btn sm" onclick="CHAOS.mpu=!CHAOS.mpu;sendCmd('Q:'+(CHAOS.mpu?1:0));refreshAllUI()">3D MPU Toggle</button>
    </div>
  </div>

  <!-- Sensor Controls & 6 Live Tiles -->
  <div class="card neu">
    <div class="between"><span class="lbl">SENSOR CONTROLS</span><button class="btn sm primary" onclick="sendCmd('S')">Read Once</button></div>
    <div class="grid2 mt8">
      <div class="between neu-in" style="border-radius:16px;padding:7px 10px"><b style="font-size:0.8em">Live 2s</b><button id="swLive2s" class="sw" onclick="CHAOS.live2s=!CHAOS.live2s;refreshAllUI()"><i></i></button></div>
      <div class="between neu-in" style="border-radius:16px;padding:7px 10px"><b style="font-size:0.8em">Instant</b><button id="swInstant" class="sw" onclick="CHAOS.instant=!CHAOS.instant;if(CHAOS.instant)sendCmd('S');refreshAllUI()"><i></i></button></div>
    </div>
    <div class="dev-row mt6"><div><b>Light Sensor</b><div class="sub">Y:0/1 · Prevents LED flicker</div></div><button id="swLight" class="sw" onclick="CHAOS.sLight=!CHAOS.sLight;sendCmd('Y:'+(CHAOS.sLight?1:0));refreshAllUI()"><i></i></button></div>
    <div class="dev-row"><div><b>Manual Mic Sensor</b><div class="sub">1:0/1 · V2 mic toggle</div></div><button id="swMic" class="sw" onclick="CHAOS.sMic=!CHAOS.sMic;sendCmd('1:'+(CHAOS.sMic?1:0));refreshAllUI()"><i></i></button></div>
    <div class="dev-row"><div><b>Direction / Compass</b><div class="sub">I:0/1 · Magnetometer</div></div><button id="swComp" class="sw" onclick="CHAOS.sComp=!CHAOS.sComp;sendCmd('I:'+(CHAOS.sComp?1:0));refreshAllUI()"><i></i></button></div>
    <div class="grid2 mt8">
      <div class="neu-in" style="border-radius:16px;padding:9px"><div class="between"><span class="sub">TEMP</span><button class="btn sm" onclick="sendCmd('T:1')">Show</button></div><b id="valTemp">27 °C</b></div>
      <div class="neu-in" style="border-radius:16px;padding:9px"><div class="sub">LIGHT LEVEL</div><b id="valLight">OFF /255</b></div>
      <div class="neu-in" style="border-radius:16px;padding:9px"><div class="sub">SOUND / MIC</div><b id="valMic">OFF /255</b></div>
      <div class="neu-in" style="border-radius:16px;padding:9px"><div class="between"><span class="sub">STEPS</span><button class="btn sm" onclick="CHAOS.steps=0;sendCmd('SR');updateSensorUI()">Reset</button></div><b id="valSteps">0 stp</b></div>
      <div class="neu-in" style="border-radius:16px;padding:9px"><div class="sub">CORE VOLTAGE</div><b id="valVolt">3.12 V</b></div>
      <div class="neu-in" style="border-radius:16px;padding:9px"><div class="sub">CPU LOAD / CLK</div><b id="valCpu">64 MHz</b></div>
    </div>
  </div>

  <!-- Aviation Compass Dial -->
  <div class="card neu" style="text-align:center">
    <div class="between"><span class="lbl">AVIATION COMPASS DIAL</span><span class="sub mono">M:11</span></div>
    <div id="compassRing" class="compass-ring" data-skin="black">
      <span style="position:absolute;top:10px;font-size:0.7em;font-weight:800;color:var(--acc)">N</span>
      <span style="position:absolute;bottom:10px;font-size:0.65em">S</span>
      <span style="position:absolute;left:12px;font-size:0.65em">W</span>
      <span style="position:absolute;right:12px;font-size:0.65em">E</span>
      <div id="compassNeedle" class="dial-needle"></div>
    </div>
    <b id="compassRead" style="font-size:1.15em">0° NORTH</b>
    <div id="compassLvl" class="sub mono mt6">LEVEL · P:0° R:0°</div>
    <div class="grid4 mt8">
      <button class="btn sm" onclick="document.getElementById('compassRing').dataset.skin='black'">Black</button>
      <button class="btn sm" onclick="document.getElementById('compassRing').dataset.skin='white'">White</button>
      <button class="btn sm" onclick="document.getElementById('compassRing').dataset.skin='cyan'">Cyan</button>
      <button class="btn sm" onclick="document.getElementById('compassRing').dataset.skin='yellow'">Yellow</button>
    </div>
    <div class="grid2 mt8">
      <button class="btn sm" onclick="CHAOS.heading=0;sendCmd('R');updateSensorUI()">Re-Zero (R)</button>
      <button class="btn sm primary" onclick="sendCmd('M:11')">Board Compass (M:11)</button>
    </div>
  </div>

  <!-- RF Signal & 500ms Sonar -->
  <div class="card neu">
    <div class="between"><span class="lbl">RF SIGNAL &amp; 500MS SONAR</span><div class="row"><button class="btn sm" onclick="playBeep(1150,70);sendCmd('K')">Test 500ms</button><button class="btn sm primary" onclick="sendCmd('K')">Ping</button></div></div>
    <div class="dev-row mt6"><div><b>500ms Out-of-Range Sonar</b><div class="sub">Beep + red flash + Disarm popup</div></div><button id="swSonar" class="sw" onclick="CHAOS.sonar=!CHAOS.sonar;refreshAllUI()"><i></i></button></div>
    <div class="grid3 mt8" style="text-align:center">
      <div class="neu-in" style="border-radius:14px;padding:8px"><div class="sub">SIGNAL</div><div id="sigBars" class="sig-bars"><i style="height:6px"></i><i style="height:10px"></i><i style="height:14px"></i><i style="height:18px"></i><i style="height:22px"></i></div></div>
      <div class="neu-in" style="border-radius:14px;padding:8px"><div class="sub">PING RTT</div><b id="valRtt">-- ms</b></div>
      <div class="neu-in" style="border-radius:14px;padding:8px"><div class="sub">EST. DIST</div><b id="valDist">-- m</b></div>
    </div>
    <div id="valRssi" class="sub mono mt6">Est RSSI: -- dBm</div>
  </div>

  <!-- Manual Sensitivity -->
  <div class="card neu">
    <div class="between"><span class="lbl">MANUAL SENSITIVITY</span><div class="row"><button class="btn sm primary" onclick="sendCmd('SENS:'+CHAOS.sensStep+','+CHAOS.sensTheft+','+CHAOS.sensClap)">Apply</button><button class="btn sm" onclick="CHAOS.sensStep=1280;CHAOS.sensTheft=220;CHAOS.sensClap=145;refreshAllUI()">Reset</button></div></div>
    <div class="sl-wrap"><div class="sl-head"><span>STEP</span><span id="outStep" class="mono">1280 mg</span></div><div id="sl-step" class="cap-track" data-min="500" data-max="2500" data-out="outStep" data-unit=" mg"><div class="cap-fill"><i class="cap-knob"></i></div></div></div>
    <div class="sl-wrap"><div class="sl-head"><span>THEFT</span><span id="outTheft" class="mono">220 mg</span></div><div id="sl-theft" class="cap-track" data-min="50" data-max="800" data-out="outTheft" data-unit=" mg"><div class="cap-fill"><i class="cap-knob"></i></div></div></div>
    <div class="sl-wrap"><div class="sl-head"><span>CLAP</span><span id="outClap" class="mono">145</span></div><div id="sl-clap" class="cap-track" data-min="30" data-max="255" data-out="outClap"><div class="cap-fill"><i class="cap-knob"></i></div></div></div>
  </div>
`;
