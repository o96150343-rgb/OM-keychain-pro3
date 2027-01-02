/* CHAOS PROMISE V13.7 — UI 3: 99 Icons AI Studio & 25-LED PWM Canvas */
document.getElementById('view-icons').innerHTML = `
  <div class="card neu">
    <div class="between">
      <span class="lbl">99 ICONS · OFFLINE AI STUDIO</span>
      <button class="btn sm primary" onclick="sendCmd('A:0');this.classList.toggle('on',CHAOS.cycle)">Unlock Cycle</button>
    </div>
    <input id="iconSearch" class="inp mt8" placeholder="Search or AI keyword (love, smile, arrow, game...)">
    <div class="grid5 mt8">
      <button class="btn sm cat-btn on" data-cat="All">All</button>
      <button class="btn sm cat-btn" data-cat="Classic">Classic</button>
      <button class="btn sm cat-btn" data-cat="Emojis">Emojis</button>
      <button class="btn sm cat-btn" data-cat="Arrows">Arrows</button>
      <button class="btn sm cat-btn" data-cat="Signs">Signs</button>
    </div>
    <div id="iconGrid" class="icon-grid mt10"></div>
  </div>
`;

window.setLedPreset = function(type){
  const b = CHAOS.brush || 255;
  const map = { heart:1, skull:8, arrow:81, smile:9, chaos:99 };
  if (type === 'clear') CHAOS.customFrame.fill(0);
  else if (type === 'fill') CHAOS.customFrame.fill(b);
  else if (type === 'invert') CHAOS.customFrame = CHAOS.customFrame.map(v=>v ? 0 : b);
  else if (map[type]) {
    const ic = (window.CHAOS_ICONS || []).find(x=>x.id === map[type]);
    if (ic) CHAOS.customFrame = Array.from(window.parseIcon5(ic.f[0])).map(v=>v ? b : 0);
  }
  renderDrawPad();
};

document.getElementById('view-led').innerHTML = `
  <div class="card neu">
    <div class="between"><span class="lbl">25-LED INTERACTIVE PWM CANVAS</span><span class="sub mono">E: FRAME</span></div>
    <div id="drawPad" class="led-well draw-pad mt8"></div>
    <div class="sl-wrap">
      <div class="sl-head"><span>LED BRUSH PWM BRIGHTNESS</span><span id="outBrush" class="mono">255</span></div>
      <div class="sl-row">
        <div id="sl-brush" class="cap-track" data-min="15" data-max="255" data-out="outBrush"><div class="cap-fill"><i class="cap-knob"></i></div></div>
      </div>
    </div>
    <div class="grid4 mt8">
      <button class="btn sm" onclick="setLedPreset('clear')">Clear</button>
      <button class="btn sm" onclick="setLedPreset('fill')">Fill</button>
      <button class="btn sm" onclick="setLedPreset('invert')">Invert</button>
      <button class="btn sm" onclick="setLedPreset('heart')">Heart</button>
      <button class="btn sm" onclick="setLedPreset('skull')">Skull</button>
      <button class="btn sm" onclick="setLedPreset('arrow')">Arrow</button>
      <button class="btn sm" onclick="setLedPreset('smile')">Smile</button>
      <button class="btn sm" onclick="setLedPreset('chaos')">CHAOS</button>
    </div>
    <div id="ledHexOut" class="neu-in mono mt8" style="border-radius:14px;padding:9px 11px;font-size:0.74em;overflow-x:auto">E:0000000000000000000000000</div>
    <button class="btn primary full mt8" onclick="sendCmd(document.getElementById('ledHexOut').textContent);playBeep(880,60)">Send E: Frame to micro:bit</button>
  </div>
`;
