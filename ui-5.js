/* CHAOS PROMISE V13.7 — UI 5: Complete V13.7 Developer Portal */
(function(){
  const S = window.CHAOS;
  const chk = (k, lbl) => `<div class="dev-row"><span>${lbl}</span><button class="sw${S[k]?' on':''}" onclick="CHAOS['${k}']=!CHAOS['${k}'];this.classList.toggle('on',CHAOS['${k}']);saveChaos()"><i></i></button></div>`;
  const fld = (k, lbl, t='text') => `<div><div class="sub">${lbl}</div><input type="${t}" class="inp mt6" value="${S[k]??''}" onchange="CHAOS['${k}']=this.type==='number'?+this.value:this.value;saveChaos();applyVisuals()"></div>`;

  window.applyDevAll = function(){
    S.customCss = document.getElementById('devCss').value;
    S.customJs  = document.getElementById('devJs').value;
    saveChaos(); applyVisuals();
    if (S.customJs.trim()) { try { new Function(S.customJs)(); } catch(e){ logUart('JS ERR', e.message); } }
    if (window.CapBle && window.CapBle.applyConfig) window.CapBle.applyConfig(S);
    logUart('SYS', 'Developer config saved & applied'); playBeep(960, 60);
  };
  window.copyDevJson = function(){
    navigator.clipboard?.writeText(JSON.stringify(S, null, 2));
    logUart('SYS', 'Config JSON copied'); playBeep(820, 50);
  };
  window.resetDevAll = function(){
    localStorage.removeItem('CHAOS_V13_7_CFG'); location.reload();
  };

  document.getElementById('view-manual').insertAdjacentHTML('beforeend', `
    <div class="card neu">
      <div class="between">
        <div><div class="lbl">LIVE OVERRIDE ENGINE · V13.7</div><b>Developer Portal</b></div>
        <button class="btn sm primary" onclick="resetDevAll()">Reset All</button>
      </div>

      <div class="lbl mt10">REMOTE MODES, UNLIMITED VIDEO &amp; CURSORS</div>
      <div class="grid4 mt6">
        <button class="btn sm rem-btn" data-rem="off" onclick="const was=CHAOS.remMode==='mouse';CHAOS.remMode='off';sendCmd('RM:0');refreshAllUI();if(was)playCatExit()">Off</button>
        <button class="btn sm rem-btn" data-rem="media" onclick="CHAOS.remMode='media';sendCmd('RM:1');refreshAllUI()">Media</button>
        <button class="btn sm rem-btn" data-rem="scroll" onclick="CHAOS.remMode='scroll';sendCmd('RM:2');refreshAllUI()">Scroll</button>
        <button class="btn sm rem-btn" data-rem="mouse" onclick="CHAOS.remMode='mouse';sendCmd('RM:3');refreshAllUI()">Air Mouse</button>
      </div>
      <div class="grid3 mt6">
        <button class="btn sm cam-btn" data-cam="F" onclick="CHAOS.cam='F';saveChaos();refreshAllUI()">Front [F]</button>
        <button class="btn sm cam-btn" data-cam="B" onclick="CHAOS.cam='B';saveChaos();refreshAllUI()">Back [B]</button>
        <button class="btn sm primary" onclick="setVideoRec(!CHAOS.videoRec)">Start Video</button>
      </div>
      <div class="grid2 mt8">
        <div><div class="sub">Glowing Cursor (5 Types)</div>
          <select class="inp mt6" onchange="CHAOS.cursorType=this.value;saveChaos()">
            <option value="1">1. Neon Dot</option><option value="2">2. Crosshair</option>
            <option value="3" selected>3. Round (Halo)</option><option value="4">4. Arrow</option><option value="5">5. Pulse Ring</option>
          </select>
        </div>
        <div><div class="sub">Cursor Glow Color</div>
          <input type="color" class="inp mt6" style="height:36px;padding:3px" value="${S.cursorColor}" onchange="CHAOS.cursorColor=this.value;saveChaos()">
        </div>
      </div>
      <div id="cursorPad" class="cursor-pad"><span class="sub">DRAG TO TEST 120HZ CURSOR</span><i id="cursorDot" class="cursor-dot" style="left:50%;top:50%"></i></div>

      <div class="sl-wrap"><div class="sl-head"><span>Air Mouse Speed (1-10)</span><span id="outSpd" class="mono">${S.speed}</span></div><div id="sl-speed" class="cap-track" data-min="1" data-max="10" data-out="outSpd"><div class="cap-fill"><i class="cap-knob"></i></div></div></div>
      <div class="sl-wrap"><div class="sl-head"><span>Smoothness / Stability (1-10)</span><span id="outSm" class="mono">${S.smooth}</span></div><div id="sl-smooth" class="cap-track" data-min="1" data-max="10" data-out="outSm"><div class="cap-fill"><i class="cap-knob"></i></div></div></div>
      <div class="sl-wrap"><div class="sl-head"><span>Remote Latency (ms)</span><span id="outLat" class="mono">${S.latency}ms</span></div><div id="sl-lat" class="cap-track" data-min="0" data-max="400" data-out="outLat" data-unit="ms"><div class="cap-fill"><i class="cap-knob"></i></div></div></div>

      <div class="grid2 mt8">
        <div><div class="sub">Scroll 4×B Pause/Play</div><select class="inp mt6" onchange="CHAOS.scrollPause=this.value;saveChaos()"><option value="center">Center Tap (Reels)</option><option value="media">Media Key</option></select></div>
        ${fld('scrollPx','Scroll Swipe (px)','number')}
        ${fld('saveX','Save Reel Fallback X%','number')}
        ${fld('saveY','Save Reel Fallback Y%','number')}
      </div>

      <div class="between mt10"><span class="lbl">BUTTON STUDIO (1–10 TAPS &amp; HOLDS)</span><button class="btn sm" onclick="CHAOS.tapsA={};CHAOS.tapsB={};saveChaos();location.reload()">Reset Buttons</button></div>
      <div class="grid2 mt6">
        ${fld('multiTap','Multi-Tap Wait (ms)','number')}${fld('abDouble','A+B Double-Tap (ms)','number')}
        ${fld('holdATime','Hold A Time (ms)','number')}${fld('holdBTime','Hold B Time (ms)','number')}
        ${fld('holdABTime','Hold A+B Time (ms)','number')}
        <div><div class="sub">Hold A+B Action</div><select class="inp mt6" onchange="CHAOS.holdABAct=this.value;saveChaos()"><option value="vid">Video: Unlimited</option><option value="disarm">Disarm</option></select></div>
        <div><div class="sub">Hold A Action</div><select class="inp mt6" onchange="CHAOS.holdAAct=this.value;saveChaos()"><option value="vol">Phone: Vol Down</option><option value="cam">Camera Snap</option></select></div>
        <div><div class="sub">Hold B Action</div><select class="inp mt6" onchange="CHAOS.holdBAct=this.value;saveChaos()"><option value="find">Phone: Find Ring</option><option value="siren">Board Siren</option></select></div>
      </div>
      <details class="acc-box neu-in"><summary>▸ Button A Custom Taps (1×A to 10×A)</summary><div id="btnStudioA" class="mt6"></div></details>
      <details class="acc-box neu-in"><summary>▸ Button B Custom Taps (1×B to 10×B)</summary><div id="btnStudioB" class="mt6"></div></details>
      <details class="acc-box neu-in"><summary>▸ 4 Extra Future Modes (UART Commands)</summary>
        <div class="grid2 mt6">${[0,1,2,3].map(i=>`<input class="inp" value="${S.extraModes[i]||''}" placeholder="Extra Mode ${i+1} UART" onchange="CHAOS.extraModes[${i}]=this.value;saveChaos()">`).join('')}</div>
      </details>
      <button class="btn primary full mt8" onclick="saveChaos();sendCmd('SYNC:BTN');playBeep(900,55)">Save Button Studio &amp; Sync micro:bit</button>

      <div class="lbl mt10">DISPLAY &amp; BRANDING</div>
      ${chk('fullScreen','Always Full-Screen (Edge-to-Edge)')}${chk('splashOn','Entry Splash Animation')}
      <div class="grid2 mt6">
        ${fld('splashMs','Splash Duration (ms)','number')}${fld('uiScale','UI Scale (%)','number')}
        ${fld('accentHex','Accent Hex')}${fld('bgHex','Bg Hex Override')}
        ${fld('title','Header Title Override')}${fld('owner','Owner Name')}
      </div>
      <div class="grid2 mt8">
        <button class="btn sm" onclick="const s=document.getElementById('splashOverlay');s.classList.add('open');setTimeout(()=>s.classList.remove('open'),3000)">Test 4s Splash</button>
        <button class="btn sm" onclick="playCatExit()">Test 4.5s Cat Exit</button>
      </div>

      <div class="lbl mt10">BLUETOOTH &amp; TX ENGINE</div>
      <div class="grid2 mt6">
        <div><div class="sub">TX Write Mode</div><select class="inp mt6" onchange="CHAOS.txMode=this.value;saveChaos()"><option value="auto">Auto-Probe (Best)</option><option value="nr">Write No Response</option><option value="wr">Write With Response</option></select></div>
        ${fld('txDelay','TX Delay (ms)','number')}${fld('hbSec','Heartbeat (sec)','number')}${fld('wdSec','Watchdog Timeout (sec)','number')}
      </div>
      ${chk('preScan','BLE Pre-Scan Before Connect')}${chk('nativeRec','Native Auto-Reconnect on Drop')}

      <div class="lbl mt10">BUTTON TRIGGERS &amp; 4×A 3-PIC CAMERA</div>
      ${chk('t2A','2×A Lock Phone Screen')}${chk('t3A','3×A Silent / Sound Toggle')}${chk('t5A','5×A Do Not Disturb Toggle')}
      ${chk('t4Shot','4×A Pic 1: Screenshot')}${chk('t4F','4×A Pic 2: Front Camera [F]')}${chk('t4B','4×A Pic 3: Back Camera [B]')}${chk('tStamp','Date/Time + [F]/[B] Stamp')}

      <div class="lbl mt10">LIVE RAW UART MONITOR &amp; CUSTOM CSS / JS</div>
      <div class="row mt6"><input id="devUartInp" class="inp" placeholder="e.g. P:1, D:0, G:HELLO, S"><button class="btn primary" onclick="sendCmd(document.getElementById('devUartInp').value)">Send</button></div>
      <div id="devUartLog" class="term-box mono mt6">[SYS] Built-in Dashboard Bridge active (V13.7)</div>
      <div class="sub mt8">Custom CSS</div><textarea id="devCss" class="inp mt6">${S.customCss||''}</textarea>
      <div class="sub mt8">Custom JS</div><textarea id="devJs" class="inp mt6">${S.customJs||''}</textarea>
      <button class="btn primary full mt8" onclick="applyDevAll()">Save &amp; Apply All</button>
      <div class="grid2 mt8">
        <button class="btn sm" onclick="copyDevJson()">Copy Config JSON</button>
        <button class="btn sm" onclick="resetDevAll()">Reset All to Default</button>
      </div>
    </div>
  `);
})();
