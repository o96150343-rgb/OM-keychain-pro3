/* CHAOS PROMISE V13.7 — UI 6: Raw UART Terminal, Guide, HUB Modal & Neumorphism Popups */
(function(){
  const S = window.CHAOS;
  window.callNative = function(fn, label){
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge[fn] === 'function') window.AndroidBridge[fn]();
      else if (window.CapBle && typeof window.CapBle[fn] === 'function') window.CapBle[fn]();
      logUart('HUB', label || fn); playBeep(860, 45);
    } catch(e){ logUart('ERR', e.message); }
  };
  const hChk = (k, lbl) => `<div class="dev-row"><span>${lbl}</span><button class="sw${S[k]?' on':''}" onclick="CHAOS['${k}']=!CHAOS['${k}'];this.classList.toggle('on',CHAOS['${k}']);saveChaos()"><i></i></button></div>`;

  // Raw UART Terminal + Hardware Guide
  document.getElementById('view-manual').insertAdjacentHTML('beforeend', `
    <div class="card neu">
      <div class="between"><span class="lbl">RAW UART TERMINAL</span><button class="btn sm" onclick="document.getElementById('termLog').innerHTML=''">Clear Log</button></div>
      <div id="termLog" class="term-box mono mt8">[SYS] CHAOS KEYCHAIN PRO V13.7 Ready</div>
      <div class="row mt8"><input id="uartInp" class="inp" placeholder="Enter UART command (S, K, M:0, P:1)..."><button class="btn primary" onclick="const i=document.getElementById('uartInp');sendCmd(i.value);i.value=''">Send</button></div>
      <div class="row mt8" style="flex-wrap:wrap">
        ${[['S','S (Read)'],['K','K (Ping)'],['A:0','A:0 (Cycle)'],['T:1','T:1 (Temp)'],['P:1','P:1 (Siren)'],['P:0','P:0 (Mute)'],['X','X (Disarm)']]
          .map(([c,l])=>`<button class="btn sm" onclick="sendCmd('${c}')">${l}</button>`).join('')}
      </div>
    </div>
    <div class="card neu">
      <div class="lbl">V13.7 HARDWARE &amp; BUTTON GUIDE</div>
      <div class="sub mt8" style="line-height:1.55">
        <b>Button A:</b> Next Icon / Shutter Snap / Mode 1 Flash / Mode 8 Reset<br>
        <b>Button B:</b> 1× Next Mode · 2× DO NOT TOUCH · 3× OM PRAKASH SAHOO · 4× Remote Mode<br>
        <b>Touch Logo:</b> Flash Live Temperature on 5×5 LEDs<br>
        <b>A + B:</b> 2× Disarm/Exit · Hold 5s Unlimited Video (Mic Always ON)
      </div>
    </div>
  `);

  // HUB Modal + Alarm Popup + 4s Boot Splash + 4.5s Cat Exit
  document.getElementById('modalsRoot').innerHTML = `
    <div id="hubModal" class="modal-bg" onclick="if(event.target===this)this.classList.remove('open')">
      <div class="modal-sheet neu">
        <div class="between"><b>CHAOS PROMISE · V13.7</b><button class="btn sm" onclick="document.getElementById('hubModal').classList.remove('open')">Done</button></div>
        <div class="neu-in sub mt8" style="border-radius:14px;padding:8px 10px">Notif: ON · DND: ON · Access: ON</div>
        <div id="hubEngStat" class="neu-in sub mt6" style="border-radius:14px;padding:8px 10px">Native Engine: Disconnected</div>
        <div id="hubModeStat" class="neu-in sub mt6" style="border-radius:14px;padding:8px 10px">Mode: OFF · Vid: FRONT [F] (Mic ON)</div>

        <div class="mt8">
          ${hChk('hubAlerts','Alerts Master Switch')}${hChk('hubCalls','Incoming Calls + Buzzer')}
          ${hChk('hubWa','WhatsApp & SMS Icons')}${hChk('hubMaps','Google Maps Turn Arrows')}
          ${hChk('hubBatt','Phone Battery 100% / 15%')}${hChk('hubPocket','Pocket Remote (Media/Find)')}
          ${hChk('hubFast','Fast 1-Tap Reconnect')}
        </div>

        <div style="display:flex;flex-direction:column;gap:7px" class="mt8">
          <button class="btn primary full" onclick="toggleConnect()">Connect / Disconnect micro:bit</button>
          <button class="btn full" onclick="callNative('grantAllPermissions','Grant All Permissions')">Grant All Permissions (Cam/Mic/BT/GPS)</button>
          <button class="btn full" onclick="callNative('requestOverlay','Allow Popup Over Other Apps')">Allow Popup Over Other Apps</button>
          <button class="btn full" onclick="callNative('requestNotifAccess','Enable Notification Access')">Enable Notification Access</button>
        </div>
        <div class="grid2 mt8">
          <button class="btn sm" onclick="callNative('requestDnd','Allow DND Access')">Allow DND Access</button>
          <button class="btn sm" onclick="callNative('requestAccessibility','Lock & Screenshot Access')">Lock &amp; Screenshot</button>
          <button class="btn sm" onclick="const n=prompt('Owner Name:',CHAOS.owner);if(n){CHAOS.owner=n;saveChaos();applyVisuals()}">Change Name</button>
          <button class="btn sm" onclick="callNative('openAppSettings','Open App Settings')">Open App Settings</button>
          <button class="btn sm" onclick="callNative('openLastSeenMap','Last Seen Map')">Last Seen Map</button>
          <button class="btn sm" onclick="sendCmd('K');playBeep(1000,70)">Test TX Beep</button>
          <button class="btn sm primary" onclick="sendCmd('X');setVideoRec(false)">Stop Alarm / Rec</button>
          <button class="btn sm" onclick="callNative('forgetDevice','Forget micro:bit');toggleConnect()">Forget micro:bit</button>
        </div>
        <div class="grid4 mt8">
          <button class="btn sm rem-btn" data-rem="off" onclick="CHAOS.remMode='off';sendCmd('RM:0');refreshAllUI()">Off</button>
          <button class="btn sm rem-btn" data-rem="media" onclick="CHAOS.remMode='media';sendCmd('RM:1');refreshAllUI()">Media</button>
          <button class="btn sm rem-btn" data-rem="scroll" onclick="CHAOS.remMode='scroll';sendCmd('RM:2');refreshAllUI()">Scroll</button>
          <button class="btn sm rem-btn" data-rem="mouse" onclick="CHAOS.remMode='mouse';sendCmd('RM:3');refreshAllUI()">Mouse</button>
        </div>
        <div class="grid3 mt8">
          <button class="btn sm cam-btn" data-cam="F" onclick="CHAOS.cam='F';refreshAllUI()">Front [F]</button>
          <button class="btn sm cam-btn" data-cam="B" onclick="CHAOS.cam='B';refreshAllUI()">Back [B]</button>
          <button class="btn sm primary" onclick="setVideoRec(!CHAOS.videoRec)">A+B 5s Vid</button>
        </div>
      </div>
    </div>

    <!-- Neumorphism Alarm Popup -->
    <div id="alarmModal" class="modal-bg">
      <div class="modal-sheet neu" style="text-align:center">
        <div class="core-pad neu-in" style="margin:0 auto 10px"><div class="core-inner neu"><i class="core-dot"></i></div></div>
        <b id="alarmTitle" style="font-size:1.15em">SECURITY ALERT</b>
        <div id="alarmSub" class="sub mt6">Micro:bit V2 alert active</div>
        <button class="btn primary full mt10" onclick="sendCmd('X');document.getElementById('alarmModal').classList.remove('open')">DISARM &amp; STOP SIREN</button>
      </div>
    </div>

    <!-- 4s Boot Splash -->
    <div id="splashOverlay" class="overlay-full">
      <div class="core-pad neu"><div class="core-inner neu-in"><i class="core-dot"></i></div></div>
      <b style="font-size:1.3em;letter-spacing:0.12em">CHAOS PROMISE</b>
      <div class="sub">V13.7 · OM PRAKASH SAHOO · 120HZ NEUMORPHISM</div>
    </div>

    <!-- 4.5s Cat Eats Air Mouse Exit -->
    <div id="catOverlay" class="overlay-full" style="background:#0d0f12;color:#b8ff2c">
      <div style="font-size:1.4em;font-weight:800;letter-spacing:0.08em">AIR MOUSE EXITED</div>
      <div class="sub" style="color:#8da36a">Cat caught the cursor · Returning to Normal Mode</div>
    </div>
  `;
})();
