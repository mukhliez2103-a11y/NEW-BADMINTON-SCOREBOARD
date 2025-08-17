const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

const titleEl = $("#titleText");
const subtitleEl = $("#subtitleText");
const teamAEl = $("#teamA");
const playersAEl = $("#playersA");
const teamBEl = $("#teamB");
const playersBEl = $("#playersB");
const scoreAEl = $("#scoreA");
const scoreBEl = $("#scoreB");
const logoLeft = $("#logoLeft");
const logoRight = $("#logoRight");

// === Winner Overlay ===
const winnerOverlay = document.getElementById('winnerOverlay');
const winnerTextEl = document.getElementById('winnerText');
let winnerShown = false;
function showWinner(side){
  if (winnerShown) return;
  const name = (side==='a') ? (playersAEl.textContent || state.names.playersA) : (playersBEl.textContent || state.names.playersB);
  if (winnerTextEl) winnerTextEl.textContent = name;
  if (winnerOverlay){ winnerOverlay.classList.remove('hidden'); winnerOverlay.setAttribute('aria-hidden','false'); }
  winnerShown = true;
}
if (winnerOverlay){
  winnerOverlay.addEventListener('click', () => { winnerOverlay.classList.add('hidden'); winnerOverlay.setAttribute('aria-hidden','true'); });
}

// reset flag when reset or swap
const __origReset = document.getElementById('btnReset')?.onclick;
document.getElementById('btnReset').onclick = () => {
  winnerShown = false;
  if (typeof __origReset === 'function') __origReset();
};
const __origSwap = document.getElementById('btnSwap')?.onclick;
document.getElementById('btnSwap').onclick = () => {
  winnerShown = false;
  if (typeof __origSwap === 'function') __origSwap();
};

const panel = $("#settingsPanel");
$("#btnSettings").onclick = () => panel.classList.remove("hidden");
$("#closePanel").onclick = () => panel.classList.add("hidden");

const inpTitle = $("#inpTitle");
const inpSubtitle = $("#inpSubtitle");
const inpTitleSize = $("#inpTitleSize");
const lblTitleSize = $("#lblTitleSize");
const inpSubSize = $("#inpSubSize");
const lblSubSize = $("#lblSubSize");
const inpTitleColor = $("#inpTitleColor");
const inpSubColor = $("#inpSubColor");

const inpTeamA = $("#inpTeamA");
const inpPlayersA = $("#inpPlayersA");
const inpTeamB = $("#inpTeamB");
const inpPlayersB = $("#inpPlayersB");

const inpLogoLeft = $("#inpLogoLeft");
const inpLogoRight = $("#inpLogoRight");
const inpLogoSize = $("#inpLogoSize");
const lblLogoSize = $("#lblLogoSize");

const inpTarget = $("#inpTarget");

let state = {
  a:0, b:0,
  title: inpTitle.value, subtitle: inpSubtitle.value,
  colors:{title: inpTitleColor.value, subtitle: inpSubColor.value},
  sizes:{title:+inpTitleSize.value, subtitle:+inpSubSize.value},
  names:{
    teamA: inpTeamA.value, playersA: inpPlayersA.value,
    teamB: inpTeamB.value, playersB: inpPlayersB.value
  },
  logos:{left:null,right:null,size:+inpLogoSize.value},
  target:+inpTarget.value || 30,
  boxWidth:600,
  boxGap:80,
  voffset:0,
  teamColor:'#ffffff', playerColor:'#ffffff', teamTop:4.3, playerTop:11.2
};

function render(){
  titleEl.textContent = state.title;
  subtitleEl.textContent = state.subtitle;
  titleEl.style.fontSize = state.sizes.title + "px";
  subtitleEl.style.fontSize = state.sizes.subtitle + "px";
  titleEl.style.color = state.colors.title;
  subtitleEl.style.color = state.colors.subtitle;
  lblTitleSize.textContent = state.sizes.title + "px";
  lblSubSize.textContent = state.sizes.subtitle + "px";

  teamAEl.textContent = state.names.teamA;
  playersAEl.textContent = state.names.playersA;
  teamBEl.textContent = state.names.teamB;
  playersBEl.textContent = state.names.playersB;

  scoreAEl.textContent = state.a;
  scoreBEl.textContent = state.b;

  logoLeft.style.width = logoRight.style.width = state.logos.size + "px";
  logoLeft.style.height = logoRight.style.height = state.logos.size + "px";
  lblLogoSize.textContent = state.logos.size + "px";

  if(state.logos.left) logoLeft.src = state.logos.left;
  if(state.logos.right) logoRight.src = state.logos.right;
}
render();

function addScore(side, delta){
  const tgt = Number.isFinite(parseFloat(state?.target)) ? parseInt(state.target,10) : Infinity;
  if (delta > 0 && isFinite(tgt)){
    if (side === "a" && state.a >= tgt){ try{ flash(scoreAEl); }catch(e){} return; }
    if (side === "b" && state.b >= tgt){ try{ flash(scoreBEl); }catch(e){} return; }
  }
  if(side==="a"){
    state.a = Math.max(0, state.a + delta);
    if(state.a >= tgt && isFinite(tgt)) { try{ flash(scoreAEl); }catch(e){} showWinner('a'); }
  }else{
    state.b = Math.max(0, state.b + delta);
    if(state.b >= tgt && isFinite(tgt)) { try{ flash(scoreBEl); }catch(e){} showWinner('b'); }
  }
  render(); saveToLS();
}
function flash(el){ el.animate([{transform:"translate(-50%,-50%) scale(1)"},{transform:"translate(-50%,-50%) scale(1.1)"},{transform:"translate(-50%,-50%) scale(1)"}],{duration:450}); }

scoreAEl.addEventListener("click", e => addScore("a", e.altKey ? -1 : 1));
scoreBEl.addEventListener("click", e => addScore("b", e.altKey ? -1 : 1));

$("#btnReset").onclick = () => {state.a=0;state.b=0;render();saveToLS();}
$("#btnSwap").onclick = () => {
  [state.a,state.b] = [state.b,state.a];
  [state.names.teamA,state.names.teamB] = [state.names.teamB,state.names.teamA];
  [state.names.playersA,state.names.playersB] = [state.names.playersB,state.names.playersA];
  render(); saveToLS();
}

[inpTitle, inpSubtitle].forEach(inp => inp.addEventListener("input",()=>{
  state.title = inpTitle.value; state.subtitle = inpSubtitle.value; render();
}));
[inpTitleSize, inpSubSize].forEach(inp => inp.addEventListener("input",()=>{
  state.sizes.title = +inpTitleSize.value; state.sizes.subtitle = +inpSubSize.value; render();
}));
[inpTitleColor, inpSubColor].forEach(inp => inp.addEventListener("input",()=>{
  state.colors.title = inpTitleColor.value; state.colors.subtitle = inpSubColor.value; render();
}));
[inpTeamA, inpPlayersA, inpTeamB, inpPlayersB].forEach(inp => inp.addEventListener("input",()=>{
  state.names.teamA = inpTeamA.value;
  state.names.playersA = inpPlayersA.value;
  state.names.teamB = inpTeamB.value;
  state.names.playersB = inpPlayersB.value;
  render();
}));
inpTarget.addEventListener("input",()=>{ state.target = +inpTarget.value || 30; });

inpLogoSize.addEventListener("input",()=>{ state.logos.size = +inpLogoSize.value; render(); });

function handleLogo(input, key){
  const f = input.files?.[0]; if(!f) return;
  const reader = new FileReader();
  reader.onload = e => { state.logos[key] = e.target.result; render(); saveToLS(); };
  reader.readAsDataURL(f);
}
inpLogoLeft.addEventListener("change",()=>handleLogo(inpLogoLeft,"left"));
inpLogoRight.addEventListener("change",()=>handleLogo(inpLogoRight,"right"));

// Save / load
function saveToLS(){
  localStorage.setItem("cijerukScoreboard_v2", JSON.stringify(state));
}
function loadFromLS(){
  try{
    const s = JSON.parse(localStorage.getItem("cijerukScoreboard_v2"));
    if(s){ state = Object.assign(state, s); }
  }catch{}
}

// Color and position controls for team/player labels
const inpTeamColor = document.getElementById("inpTeamColor");
const inpPlayerColor = document.getElementById("inpPlayerColor");
const inpTeamTop = document.getElementById("inpTeamTop");
const inpPlayerTop = document.getElementById("inpPlayerTop");
const lblTeamTop = document.getElementById("lblTeamTop");
const lblPlayerTop = document.getElementById("lblPlayerTop");

inpTeamColor.addEventListener("input", () => {
  document.querySelectorAll(".label.team").forEach(el => el.style.color = inpTeamColor.value);
  state.teamColor = inpTeamColor.value; saveToLS();
});
inpPlayerColor.addEventListener("input", () => {
  document.querySelectorAll(".label.players").forEach(el => el.style.color = inpPlayerColor.value);
  state.playerColor = inpPlayerColor.value; saveToLS();
});
inpTeamTop.addEventListener("input", () => {
  document.querySelectorAll(".label.team").forEach(el => el.style.top = inpTeamTop.value + "%");
  lblTeamTop.textContent = inpTeamTop.value + "%";
  state.teamTop = parseFloat(inpTeamTop.value); saveToLS();
});
inpPlayerTop.addEventListener("input", () => {
  document.querySelectorAll(".label.players").forEach(el => el.style.top = inpPlayerTop.value + "%");
  lblPlayerTop.textContent = inpPlayerTop.value + "%";
  state.playerTop = parseFloat(inpPlayerTop.value); saveToLS();
});


// Box size & gap controls
const inpBoxWidth = document.getElementById("inpBoxWidth");
const inpBoxGap = document.getElementById("inpBoxGap");
const lblBoxWidth = document.getElementById("lblBoxWidth");
const lblBoxGap = document.getElementById("lblBoxGap");

inpBoxWidth.addEventListener("input", () => {
  document.querySelectorAll(".score-card").forEach(el => el.style.width = inpBoxWidth.value + "px");
  lblBoxWidth.textContent = inpBoxWidth.value + "px";
  state.boxWidth = parseInt(inpBoxWidth.value);
  saveToLS();
});
inpBoxGap.addEventListener("input", () => {
  document.querySelector('.board').style.setProperty('--gap', inpBoxGap.value + 'px');
  lblBoxGap.textContent = inpBoxGap.value + "px";
  state.boxGap = parseInt(inpBoxGap.value);
  saveToLS();
});


// Vertical offset control
const inpVerticalOffset = document.getElementById("inpVerticalOffset");
const lblVerticalOffset = document.getElementById("lblVerticalOffset");
if (inpVerticalOffset) {
  inpVerticalOffset.addEventListener("input", () => {
    document.querySelector(".board").style.setProperty("--voffset", inpVerticalOffset.value + "px");
    lblVerticalOffset.textContent = inpVerticalOffset.value + "px";
    state.voffset = parseInt(inpVerticalOffset.value, 10);
    saveToLS();
  });
}

loadFromLS();
  if(typeof state.voffset === 'number'){ document.querySelector('.board').style.setProperty('--voffset', state.voffset + 'px'); if(inpVerticalOffset){ inpVerticalOffset.value = state.voffset; lblVerticalOffset.textContent = state.voffset + 'px'; } }
  if(state.boxWidth){document.querySelectorAll('.score-card').forEach(el=>el.style.width = state.boxWidth + 'px'); inpBoxWidth.value=state.boxWidth; lblBoxWidth.textContent=state.boxWidth+'px';}
  if(state.boxGap){document.querySelector('.board').style.setProperty('--gap', state.boxGap + 'px'); inpBoxGap.value=state.boxGap; lblBoxGap.textContent=state.boxGap+'px';}
  // Apply saved custom label colors/positions if exist
  if(state.teamColor) document.querySelectorAll('.label.team').forEach(el => el.style.color = state.teamColor);
  if(state.playerColor) document.querySelectorAll('.label.players').forEach(el => el.style.color = state.playerColor);
  if(state.teamTop) document.querySelectorAll('.label.team').forEach(el => el.style.top = state.teamTop + '%');
  if(state.playerTop) document.querySelectorAll('.label.players').forEach(el => el.style.top = state.playerTop + '%');
render();

$("#btnSave").onclick = ()=>{ saveToLS(); alert("Tersimpan di browser."); };
$("#btnClear").onclick = ()=>{ localStorage.removeItem("cijerukScoreboard_v2"); alert("Data tersimpan dihapus."); };

// Minus buttons
document.querySelectorAll('.minus').forEach(btn => {
  btn.addEventListener('click', () => {
    const side = btn.getAttribute('data-side');
    if(side === 'a'){ state.a = Math.max(0, state.a - 1); flash(scoreAEl); }
    else { state.b = Math.max(0, state.b - 1); flash(scoreBEl); }
    render(); saveToLS();
  });
});


// === svb: Serve Overlay Addon (non-destructive) ===
(function(){
  const SERVE_IMG = 'SERVE BOX.png';
  const STATES = ['1st','2nd','-'];
  const st = window.state || (window.state = {});
  if(typeof st.svbWidth!=='number') st.svbWidth = 130;
  if(typeof st.svbGap!=='number') st.svbGap = 60;
  if(typeof st.svbVOffset!=='number') st.svbVOffset = 0;
  if(typeof st.svbA!=='number') st.svbA = 2;
  if(typeof st.svbB!=='number') st.svbB = 2;

  function ensureOverlay(){
    if(document.querySelector('.svb-overlay')) return document.querySelector('.svb-overlay');
    const ov = document.createElement('div');
    ov.className = 'svb-overlay';
    const center = document.createElement('div');
    center.className = 'svb-center';
    center.style.setProperty('--svb-width', st.svbWidth+'px');
    center.style.setProperty('--svb-gap', st.svbGap+'px');
    center.style.setProperty('--svb-voffset', st.svbVOffset+'px');
    center.innerHTML = `
      <div class="svb-col">
        <div class="svb-label">SERVE</div>
        <button class="svb-box" data-side="a" aria-label="Toggle serve A">
          <img class="svb-bg" src="${SERVE_IMG}" alt="Serve box">
          <span class="svb-state" id="svbA">${STATES[st.svbA%3]}</span>
        </button>
      </div>
      <div class="svb-col">
        <div class="svb-label">SERVE</div>
        <button class="svb-box" data-side="b" aria-label="Toggle serve B">
          <img class="svb-bg" src="${SERVE_IMG}" alt="Serve box">
          <span class="svb-state" id="svbB">${STATES[st.svbB%3]}</span>
        </button>
      </div>`;
    ov.appendChild(center);
    document.body.appendChild(ov);
    // toggle
    return ov;
  }

  function positionOverlay(){
    const ov = ensureOverlay();
    const center = ov.querySelector('.svb-center');
    const cards = document.querySelectorAll('.score-card');
    if(cards.length<2) return;

    // Compute middle spot between inner edges of left & right score areas
    const r1 = cards[0].getBoundingClientRect();
    const r2 = cards[1].getBoundingClientRect();
    const gapCenterX = (r1.right + r2.left)/2;
    const gapTop = Math.min(r1.top, r2.top) + Math.min(r1.height, r2.height)*0.10; // ~under labels
    // Place center so that its center aligns with gapCenterX
    const centerRect = center.getBoundingClientRect();
    const centerHalfW = centerRect.width/2 || (st.svbWidth + st.svbGap/2);
    const x = gapCenterX - centerHalfW + window.scrollX;
    const y = gapTop + window.scrollY;
    // Apply
    ov.style.left = '0px'; ov.style.top = '0px'; // absolute origin at page
    center.style.position = 'absolute';
    center.style.left = x + 'px';
    center.style.top  = y + 'px';
  }

  // Inject controls into existing settings panel (without removing anything)
  function injectControls(){
    if(document.getElementById('inpServeWidth')) return; // already injected
    const panel = document.querySelector('aside') || document.querySelector('.panel');
    if(!panel) return;
    const target = panel.querySelector('.content') || panel;
    const wrap = document.createElement('div');
    wrap.className = 'group';
    wrap.innerHTML = `
      <label>Serve Box</label>
      <div class="row"><label>Serve Width (px)</label><input id="inpServeWidth" type="range" min="60" max="260" value="${st.svbWidth}"><span id="lblServeWidth">${st.svbWidth}px</span></div>
      <div class="row"><label>Serve Gap (px)</label><input id="inpServeGap" type="range" min="10" max="180" value="${st.svbGap}"><span id="lblServeGap">${st.svbGap}px</span></div>
      <div class="row"><label>Serve Vertical Offset (px)</label><input id="inpServeVOffset" type="range" min="-200" max="200" value="${st.svbVOffset}"><span id="lblServeVOffset">${st.svbVOffset}px</span></div>
    `;
    target.appendChild(wrap);

    const w = wrap.querySelector('#inpServeWidth');
    const g = wrap.querySelector('#inpServeGap');
    const v = wrap.querySelector('#inpServeVOffset');
    const lw = wrap.querySelector('#lblServeWidth');
    const lg = wrap.querySelector('#lblServeGap');
    const lv = wrap.querySelector('#lblServeVOffset');
    const center = document.querySelector('.svb-center');

    function apply(){
      if(center){
        center.style.setProperty('--svb-width', st.svbWidth+'px');
        center.style.setProperty('--svb-gap', st.svbGap+'px');
        center.style.setProperty('--svb-voffset', st.svbVOffset+'px');
      }
      lw.textContent = st.svbWidth+'px';
      lg.textContent = st.svbGap+'px';
      lv.textContent = st.svbVOffset+'px';
      w.value = st.svbWidth; g.value = st.svbGap; v.value = st.svbVOffset;
      positionOverlay();
      if(typeof saveToLS==='function') saveToLS();
    }
    w.addEventListener('input', ()=>{ st.svbWidth = parseInt(w.value,10); apply(); });
    g.addEventListener('input', ()=>{ st.svbGap = parseInt(g.value,10); apply(); });
    v.addEventListener('input', ()=>{ st.svbVOffset = parseInt(v.value,10); apply(); });
    apply();
  }

  // Rerun on resize
  window.addEventListener('resize', ()=>{ positionOverlay(); });

  document.addEventListener('DOMContentLoaded', ()=>{ /* FORCE_DEFAULT_DASH */ try{ if(window.state){ state.svbA = 2; state.svbB = 2; } }catch(e){} 
    ensureOverlay();
    positionOverlay();
    injectControls();
    // try position again after images load
    setTimeout(positionOverlay, 200);
  });
})();


/* svb: enforce mutual exclusivity for serve boxes */
(function(){
  const STATES = ['1st','2nd','-'];
  function updateServeSpans(){
    const a = document.getElementById('svbA'); const b = document.getElementById('svbB');
    if(a) a.textContent = STATES[(window.state?.svbA ?? 2)%3];
    if(b) b.textContent = STATES[(window.state?.svbB ?? 2)%3];
  }
  document.addEventListener('DOMContentLoaded', ()=>{ /* FORCE_DEFAULT_DASH */ try{ if(window.state){ state.svbA = 2; state.svbB = 2; } }catch(e){} 
    document.querySelectorAll('.svb-box').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const st = window.state || (window.state = {});
        st.svbA = st.svbA ?? 2; st.svbB = st.svbB ?? 2;
        const side = btn.getAttribute('data-side');
        if(side==='a'){
          st.svbA = (st.svbA+1)%3;
          if(st.svbA !== 2){ st.svbB = 2; }
        }else{
          st.svbB = (st.svbB+1)%3;
          if(st.svbB !== 2){ st.svbA = 2; }
        }
        updateServeSpans();
        if(typeof saveToLS==='function') saveToLS();
      });
    });
  });
})();
// ==== Target Score Cap (non-intrusive) =============================
// Prevent score from increasing when it has reached the target score.
// This wrapper does NOT change any existing settings or listeners.
// It only intercepts addScore(side, delta) calls.
(function(){
  if (window.__targetCapWrapped) return; // avoid double wrap
  window.__targetCapWrapped = true;

  const origAddScore = window.addScore || (typeof addScore === 'function' ? addScore : null);
  if (!origAddScore) return;

  function getTarget(){
    // Prefer state.target if available
    const t = (window.state && typeof window.state.target !== 'undefined') ? parseInt(window.state.target, 10) : NaN;
    if (!isNaN(t)) return t;

    // Fallbacks (try to read from UI/LS if your app stores it there)
    try {
      const ls = parseInt(localStorage.getItem('targetScore') || '', 10);
      if (!isNaN(ls)) return ls;
    } catch(e) {}

    const slider = document.querySelector('#targetScore, [data-setting="targetScore"]');
    if (slider) {
      const v = parseInt(slider.value, 10);
      if (!isNaN(v)) return v;
    }

    const label = document.querySelector('#targetScoreValue, .targetScoreValue');
    if (label) {
      const m = String(label.textContent || '').match(/\d+/);
      if (m) return parseInt(m[0], 10);
    }
    return Infinity;
  }

  window.addScore = function(side, delta){
    try {
      const target = getTarget();
      if (delta > 0 && isFinite(target)) {
        const cur = (side === 'a')
          ? (window.state && typeof window.state.a !== 'undefined' ? parseInt(window.state.a,10) || 0 : 0)
          : (window.state && typeof window.state.b !== 'undefined' ? parseInt(window.state.b,10) || 0 : 0);
        if (cur >= target) {
          // Optionally flash or indicate target reached; keep silent by default
          return;
        }
      }
    } catch(e) { /* fail open */ }

    return origAddScore.apply(this, arguments);
  };
})();
// ==================================================================


// ==== Target Score Hard Block (capture-phase) =====================
// Prevent any click-based increments when current score >= target,
// even if some handlers increment directly without calling addScore().
(function(){
  if (window.__targetCapClickBlock) return;
  window.__targetCapClickBlock = true;

  function getTarget(){
    const st = window.state || {};
    if (typeof st.target !== 'undefined') {
      const t = parseInt(st.target, 10);
      if (!isNaN(t)) return t;
    }
    try {
      const ls = parseInt(localStorage.getItem('targetScore') || '', 10);
      if (!isNaN(ls)) return ls;
    } catch(e){}
    const slider = document.querySelector('#targetScore, [data-setting="targetScore"]');
    if (slider) {
      const v = parseInt(slider.value, 10);
      if (!isNaN(v)) return v;
    }
    const label = document.querySelector('#targetScoreValue, .targetScoreValue');
    if (label) {
      const m = String(label.textContent || '').match(/\d+/);
      if (m) return parseInt(m[0], 10);
    }
    return Infinity;
  }

  function atTarget(side){
    const st = window.state || {};
    const cur = side === 'a' ? parseInt(st.a || 0, 10) : parseInt(st.b || 0, 10);
    const tgt = getTarget();
    return isFinite(tgt) && cur >= tgt;
  }

  // Capture-phase blocker
  document.addEventListener('click', function(e){
    const selA = ['#scoreA', '#btnPlusL', '.score[data-side="a"]', '.score.left', '.scoreA', '.score-left'];
    const selB = ['#scoreB', '#btnPlusR', '.score[data-side="b"]', '.score.right', '.scoreB', '.score-right'];
    const node = e.target;

    // Helper to test match/closest
    function matchesClosest(target, selectors){
      for (const s of selectors){
        const hit = target.closest ? target.closest(s) : null;
        if (hit) return true;
      }
      return false;
    }

    if (matchesClosest(node, selA)) {
      if (atTarget('a')) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    }
    if (matchesClosest(node, selB)) {
      if (atTarget('b')) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    }
  }, true); // << capture phase
})();
// =================================================================


// ==== Target Score Ultra-Guard (multi-event + robust target/source) ==================
(function(){
  if (window.__targetUltraGuard) return;
  window.__targetUltraGuard = true;

  function num(x){ const n = parseInt(x, 10); return isNaN(n) ? 0 : n; }

  function getTarget(){
    const st = window.state || {};
    // Try multiple property names commonly used
    let t = st.target ?? st.targetScore ?? st.maxScore;
    t = num(t);
    if (t > 0) return t;

    // LocalStorage fallbacks
    try {
      const keys = ['targetScore','target','maxScore'];
      for (const k of keys){
        const v = num(localStorage.getItem(k));
        if (v > 0) return v;
      }
    } catch(e){}

    // UI fallbacks
    const slider = document.querySelector('#targetScore, [data-setting="targetScore"], #target, [name="targetScore"]');
    if (slider) {
      const v = num(slider.value);
      if (v > 0) return v;
    }
    const label = document.querySelector('#targetScoreValue, .targetScoreValue, .target-value');
    if (label) {
      const m = String(label.textContent || '').match(/\d+/);
      if (m){ const v = num(m[0]); if (v > 0) return v; }
    }
    return Infinity;
  }

  function readScore(side){
    const st = window.state || {};
    // Prefer state
    let v = side === 'a' ? st.a : st.b;
    v = num(v);
    if (v > 0) return v;

    // DOM fallback
    const id = side === 'a' ? '#scoreA' : '#scoreB';
    const el = document.querySelector(id);
    if (el){ return num(el.textContent); }

    // Other common DOM selectors
    const alt = document.querySelector(side==='a' ? '.score.left, .scoreA' : '.score.right, .scoreB');
    if (alt){ return num(alt.textContent); }

    return 0;
  }

  function atOrAboveTarget(side){
    const tgt = getTarget();
    const cur = readScore(side);
    return isFinite(tgt) && cur >= tgt;
  }

  function isMinusButton(el){
    // Do not block -1 buttons
    if (!el) return false;
    if (el.matches && el.matches('.btn-minus, [data-minus], .minus')) return true;
    if ((el.textContent || '').trim() === '-1') return true;
    return false;
  }

  const plusSelectorsA = [
    '#scoreA', '.score[data-side="a"]', '.score.left', '.scoreA', '.score-card[data-side="left"] .score',
    '#btnPlusL', '.score-wrap[data-side="a"]', '.score-wrap.left'
  ];
  const plusSelectorsB = [
    '#scoreB', '.score[data-side="b"]', '.score.right', '.scoreB', '.score-card[data-side="right"] .score',
    '#btnPlusR', '.score-wrap[data-side="b"]', '.score-wrap.right'
  ];

  function matchesAny(target, selectors){
    for (const s of selectors){
      try {
        if (target.closest && target.closest(s)) return true;
      } catch(e){}
    }
    return false;
  }

  function guardEvent(e){
    const t = e.target;
    if (isMinusButton(t)) return; // allow minus

    if (matchesAny(t, plusSelectorsA)){
      if (atOrAboveTarget('a')){ e.stopImmediatePropagation(); e.preventDefault(); return; }
    }
    if (matchesAny(t, plusSelectorsB)){
      if (atOrAboveTarget('b')){ e.stopImmediatePropagation(); e.preventDefault(); return; }
    }
  }

  // Bind multiple pointer/click events in capture phase
  const evts = ['click','pointerdown','pointerup','mousedown','mouseup','touchstart','touchend'];
  evts.forEach(evt => document.addEventListener(evt, guardEvent, true));

  // Also, visually disable plus areas when locked
  function updateLockStyles(){
    const lockA = atOrAboveTarget('a');
    const lockB = atOrAboveTarget('b');
    const selA = plusSelectorsA.map(s=>document.querySelector(s)).find(Boolean);
    const selB = plusSelectorsB.map(s=>document.querySelector(s)).find(Boolean);
    [ [selA,lockA], [selB,lockB] ].forEach(([el,locked])=>{
      if (!el) return;
      if (locked){
        el.classList.add('disabled'); el.style.pointerEvents = 'none';
      } else {
        el.classList.remove('disabled'); el.style.pointerEvents = '';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', updateLockStyles);
  // If your settings slider emits 'input' events:
  const slider = document.querySelector('#targetScore, [data-setting="targetScore"], #target, [name="targetScore"]');
  if (slider){ slider.addEventListener('input', updateLockStyles); }

  // Try to hook into your render/save cycles if present
  const hooks = ['render','saveToLS','updateUI'];
  hooks.forEach(fn => {
    const f = window[fn];
    if (typeof f === 'function'){
      window[fn] = function(){ const r = f.apply(this, arguments); try{ updateLockStyles(); }catch(e){} return r; };
    }
  });
})();
// =====================================================================================



/* ========= Dual Settings (FINAL, non-destructive & robust) ========= */
(function(){
  if (window.__dualSettingsAddonLoaded) return; // cegah ganda
  window.__dualSettingsAddonLoaded = true;

  // 1) Temukan root panel settings (jangan dipindah)
  var root = document.querySelector('#settingsPanel') ||
             document.querySelector('aside') ||
             document.querySelector('.settings') ||
             document.querySelector('.settings-content') ||
             document.querySelector('.panel');

  // Heuristik: jika belum ketemu, pakai elemen dengan input terbanyak
  if (!root) {
    var candidates = Array.from(document.body.querySelectorAll('body *')).map(function(el){
      return {el: el, n: el.querySelectorAll('input,select,textarea,[contenteditable="true"]').length};
    }).sort(function(a,b){ return b.n - a.n; });
    if (candidates[0] && candidates[0].n >= 4) root = candidates[0].el;
  }
  if (!root) return;
  root.classList.add('settings-root');

  // 2) Tandai grup "Branding" (Nama/Logo) TANPA memindahkan node
  function groupOf(el){
    var g = el.closest && el.closest('.group, .row, .setting-group, .setting-item');
    return g || el.parentElement || el;
  }

  // Selector spesifik proyek + fallback
  var brandingSelectors = [
    // Nama tim & pemain (versi yang pernah kamu kirim)
    '#inpTeamA', '#inpPlayersA', '#inpTeamB', '#inpPlayersB',
    // (opsional) kontrol warna/posisi text nama/pemain jika ada
    '#inpTeamColor', '#inpPlayerColor', '#inpTeamTop', '#inpPlayerTop',
    // Logo & posisinya
    '#inpLogoLeft', '#inpLogoRight', '#inpLogoSize',
    // Fallback umum
    '[data-setting="teamAName"]','[data-setting="teamBName"]',
    '[data-setting="playerA1"]','[data-setting="playerA2"]',
    '[data-setting="playerB1"]','[data-setting="playerB2"]',
    '[data-setting="logo"]','[data-setting="logoScale"]',
    '[data-setting="logoX"]','[data-setting="logoY"]',
    '#teamAName','#teamBName','#playerA1','#playerA2','#playerB1','#playerB2',
    '.setting-teamA','.setting-teamB','.setting-playerA1','.setting-playerA2','.setting-playerB1','.setting-playerB2',
    '.setting-logo','.setting-logo-size','.setting-logo-pos'
  ];

  brandingSelectors.forEach(function(sel){
    try {
      root.querySelectorAll(sel).forEach(function(el){ groupOf(el).classList.add('brandable-group'); });
    } catch(e){}
  });

  // Heuristik tambahan berdasarkan label/id/name/placeholder
  Array.from(root.querySelectorAll('input, select, textarea, [contenteditable="true"]')).forEach(function(el){
    try {
      var id=(el.id||'').toLowerCase(), nm=(el.name||'').toLowerCase(), ph=(el.placeholder||'').toLowerCase();
      var lab = el.closest('.group, .row, .setting-group, .setting-item');
      var txt = lab ? ((lab.querySelector('label,.label,.title,.heading')||{}).textContent||'') : '';
      txt = (txt||'').toLowerCase();
      if (/(team|player|logo)/.test(id+nm+ph+txt)) groupOf(el).classList.add('brandable-group');
    } catch(e){}
  });

  // 3) Tambah 2 tombol di pojok kanan bawah (sekali saja)
  if (!document.querySelector('.fab-settings')) {
    var fab = document.createElement('div');
    fab.className = 'fab-settings';
    fab.innerHTML = ''
      + '<button class="fab-btn" id="fabScore">⚙️ Scoreboard</button>'
      + '<button class="fab-btn" id="fabBrand">🎨 Branding</button>';
    document.body.appendChild(fab);
  }

  // 4) Gunakan tombol panel asli jika ada
  var btnOpen  = document.getElementById('btnSettings') ||
                 document.querySelector('.settings-toggle') ||
                 document.getElementById('settingsToggle') ||
                 document.querySelector('[data-action="settings"]');
  var btnClose = document.getElementById('closePanel') ||
                 document.querySelector('[data-action="close-settings"]');

  function openPanel(){
    try { btnOpen && btnOpen.click(); } catch(e){}
    // pastikan terlihat
    try { root.classList.remove('hidden'); } catch(e){}
    try { if (getComputedStyle(root).display === 'none') root.style.display = ''; } catch(e){}
  }

  // 5) Toggle mode tanpa mengubah panel yang ada
  var scoreBtn = document.getElementById('fabScore');
  var brandBtn = document.getElementById('fabBrand');

  scoreBtn && scoreBtn.addEventListener('click', function(){
    document.documentElement.classList.remove('branding-mode');
    openPanel();
    try { localStorage.setItem('lastSettingsMode','score'); } catch(e){}
  });

  brandBtn && brandBtn.addEventListener('click', function(){
    document.documentElement.classList.add('branding-mode');
    openPanel();
    try { localStorage.setItem('lastSettingsMode','branding'); } catch(e){}
  });

  // 6) Pulihkan mode terakhir (tidak auto-buka panel)
  try {
    var last = localStorage.getItem('lastSettingsMode');
    if (last === 'branding') document.documentElement.classList.add('branding-mode');
  } catch(e){}
})();



/* === Brand sections tagging and scoreboard/branding mode toggle === */
(function(){
  // ensure settings root
  var root = document.querySelector('#settingsPanel') ||
             document.querySelector('aside') ||
             document.querySelector('.settings') ||
             document.querySelector('.settings-content') ||
             document.querySelector('.panel');
  if (!root) return;
  root.classList.add('settings-root');

  function groupOf(el){ return (el && el.closest && el.closest('.group, .row, .setting-group, .setting-item')) || (el && el.parentElement) || el; }

  // Tag by heading text
  var sectionNames = ['Judul','Subjudul','Team & Player','Logo'];
  root.querySelectorAll('h1,h2,h3,h4,h5,.title,.heading,.group-title,label,strong,b').forEach(function(h){
    var t = (h.textContent||'').trim().toLowerCase();
    if (!t) return;
    sectionNames.forEach(function(name){
      var key = name.toLowerCase();
      if (t === key || t.indexOf(key) !== -1){
        var g = groupOf(h);
        if (g) g.classList.add('brandable-group');
      }
    });
  });

  // Extra selectors (IDs) for title/subtitle/team/player/logo
  [
    '#inpTitle', '#inpSubtitle', '#titleSize', '#subtitleSize', '#titleColor', '#subtitleColor',
    '#inpTeamA', '#inpPlayersA', '#inpTeamB', '#inpPlayersB',
    '#inpTeamColor', '#inpPlayerColor', '#inpTeamTop', '#inpPlayerTop',
    '#inpLogoLeft', '#inpLogoRight', '#inpLogoSize'
  ].forEach(function(sel){
    root.querySelectorAll(sel).forEach(function(el){
      var g = groupOf(el);
      if (g) g.classList.add('brandable-group');
    });
  });

  // Hook buttons if present to toggle scoreboard-mode / branding-mode
  var scoreBtn = document.getElementById('fabScore');
  var brandBtn = document.getElementById('fabBrand');
  if (scoreBtn && !scoreBtn.__brandToggleBound){
    scoreBtn.addEventListener('click', function(){
      document.documentElement.classList.add('scoreboard-mode');
      document.documentElement.classList.remove('branding-mode');
      try{ localStorage.setItem('lastSettingsMode','score'); }catch(e){}
    });
    scoreBtn.__brandToggleBound = true;
  }
  if (brandBtn && !brandBtn.__brandToggleBound){
    brandBtn.addEventListener('click', function(){
      document.documentElement.classList.add('branding-mode');
      document.documentElement.classList.remove('scoreboard-mode');
      try{ localStorage.setItem('lastSettingsMode','branding'); }catch(e){}
    });
    brandBtn.__brandToggleBound = true;
  }

  // restore mode
  try{
    var last = localStorage.getItem('lastSettingsMode');
    if (last === 'branding'){
      document.documentElement.classList.add('branding-mode');
      document.documentElement.classList.remove('scoreboard-mode');
    } else {
      document.documentElement.classList.add('scoreboard-mode');
      document.documentElement.classList.remove('branding-mode');
    }
  }catch(e){}
})();


/* === MOVE SAVE BUTTONS TO BOTTOM & HIDE FAB WHEN SETTINGS OPEN (robust) === */
(function(){
  if (window.__saveButtonsMoverApplied) return;
  window.__saveButtonsMoverApplied = true;

  function moveSaveButtonsToBottom(){
    var panel = document.getElementById('settingsPanel');
    if (!panel) return;
    // Find existing save group (contains both labels)
    var saveGroup = panel.querySelector('.group.save-buttons');
    if (!saveGroup){
      var groups = panel.querySelectorAll('.group');
      for (var i=0;i<groups.length;i++){
        var t = (groups[i].textContent||'').toLowerCase();
        if (t.includes('simpan ke browser') && t.includes('hapus simpanan')){
          saveGroup = groups[i];
          break;
        }
      }
    }
    if (!saveGroup) return;
    // Prefer deepest content container
    var container = panel.querySelector('.settings-scroll, .settings-content, .panel-content, .panel-body');
    if (!container) container = panel;
    // Append as last child
    if (saveGroup.parentNode !== container || container.lastElementChild !== saveGroup){
      container.appendChild(saveGroup);
    }
  }

  function applyFABVisibility(){
    var panel = document.getElementById('settingsPanel');
    if (!panel) return;
    function isVisible(el){
      var cs = getComputedStyle(el);
      // account for display/visibility/opacity
      return el.offsetParent !== null && cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0';
    }
    function update(){
      document.documentElement.classList.toggle('settings-open', isVisible(panel));
      // also keep save buttons at bottom in case DOM changes while open
      moveSaveButtonsToBottom();
    }
    var mo = new MutationObserver(update);
    mo.observe(panel, {attributes:true, attributeFilter:['style','class']});
    window.addEventListener('resize', update);
    document.addEventListener('keydown', function(e){ if(e.key==='Escape') setTimeout(update, 60); });
    // initial
    setTimeout(update, 100);
  }

  // Initial move
  setTimeout(moveSaveButtonsToBottom, 60);
  // Also re-run after images/fonts load
  window.addEventListener('load', function(){
    moveSaveButtonsToBottom();
    applyFABVisibility();
  });
  // Run FAB visibility observer now too (in case load already fired)
  applyFABVisibility();
})();


/* === Auto-hide FAB while settings panel is open (robust) === */
(function(){
  if (window.__fabAutoHideApplied) return;
  window.__fabAutoHideApplied = true;
  var root  = document.documentElement;
  var panel = document.getElementById('settingsPanel') ||
              document.querySelector('aside.settings, .settings-panel, #panelSettings, aside');

  function _visible(el){
    if (!el) return false;
    if (el.tagName === 'DIALOG' && 'open' in el && el.open) return true;
    var cs = getComputedStyle(el);
    var r  = el.getBoundingClientRect();
    var byKls = /(open|show|active|visible|is-open|is-active|opened)/i.test(el.className);
    return ((r.width>0 && r.height>0) && cs.display!=='none' && cs.visibility!=='hidden' && cs.opacity!=='0') || byKls;
  }
  function update(){
    root.classList.toggle('settings-open', _visible(panel));
  }

  if (panel){
    new MutationObserver(update).observe(panel, {attributes:true, attributeFilter:['class','style']});
    if (panel.tagName === 'DIALOG'){
      ['close','cancel'].forEach(function(ev){ panel.addEventListener(ev, update); });
    }
  }
  window.addEventListener('resize', update);
  setInterval(update, 350); // light fallback in case of animated drawers
  setTimeout(update, 120);

  // Hide immediately when FAB buttons are clicked (open path)
  var scoreBtn = document.getElementById('fabScore');
  var brandBtn = document.getElementById('fabBrand');
  [scoreBtn, brandBtn].forEach(function(btn){
    if (!btn) return;
    btn.addEventListener('click', function(){
      root.classList.add('settings-open');
      setTimeout(update, 420);
    });
  });

  // Remove when close button used
  var closeBtn = document.querySelector('#closePanel, .settings-close, [data-action="close-settings"]');
  if (closeBtn){
    closeBtn.addEventListener('click', function(){
      root.classList.remove('settings-open');
      setTimeout(update, 220);
    });
  }
})();

/* ==== Hide FAB only during interaction inside the Settings panel ==== */
(function(){
  if (window.__fabInteractHideApplied) return;
  window.__fabInteractHideApplied = true;

  var root  = document.documentElement;
  var panel = document.getElementById('settingsPanel') ||
              document.querySelector('aside.settings, .settings-panel, #panelSettings, aside');

  if (!panel) return;

  function startHide(){ root.classList.add('settings-interact'); }
  function stopHide(){ root.classList.remove('settings-interact'); }

  panel.addEventListener('pointerdown', startHide, {passive:true});
  panel.addEventListener('pointerenter', startHide, {passive:true});
  panel.addEventListener('focusin', startHide);

  panel.addEventListener('pointerleave', stopHide, {passive:true});
  window.addEventListener('pointerup', stopHide, {passive:true});
  panel.addEventListener('focusout', function(){
    setTimeout(function(){
      if (!panel.contains(document.activeElement)) stopHide();
    }, 0);
  });

  // If panel gets hidden via class/style changes, ensure FAB reappears
  var mo = new MutationObserver(function(){
    var cs = getComputedStyle(panel);
    var hidden = cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0';
    if (hidden) stopHide();
  });
  mo.observe(panel, {attributes:true, attributeFilter:['class','style']});
})();


/* ===== Persistent Settings: Save/Load to localStorage ===== */
(function(){
  var STORAGE_KEY = 'scoreboard_settings_v3';

  function scopeEl(){
    return document.getElementById('settingsPanel') || document;
  }

  function collectSettings(){
    var root = scopeEl();
    var out = {};
    var controls = root.querySelectorAll('input, select, textarea');
    controls.forEach(function(el){
      if (!el.id && !el.name) return;
      if (el.type === 'file') return; // skip files
      var key = el.id || el.name;
      var val;
      if (el.type === 'checkbox' || el.type === 'radio'){
        val = el.checked;
      }else{
        val = el.value;
      }
      out[key] = val;
    });
    return out;
  }

  function applySettings(data){
    if (!data) return;
    var root = scopeEl();
    Object.keys(data).forEach(function(key){
      var val = data[key];
      var el = root.querySelector('#'+CSS.escape(key)+', [name="'+key+'"]');
      if (!el) return;
      if (el.type === 'checkbox' || el.type === 'radio'){
        el.checked = !!val;
      }else{
        el.value = val;
      }
      // trigger events so existing listeners update UI
      ['input','change'].forEach(function(ev){
        try{
          el.dispatchEvent(new Event(ev, {bubbles:true}));
        }catch(e){}
      });
    });
  }

  function saveNow(){
    try{
      var data = collectSettings();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      showToast('Pengaturan disimpan ✔');
    }catch(e){
      console.error('Save settings failed', e);
      showToast('Gagal menyimpan', true);
    }
  }

  function clearNow(){
    try{
      localStorage.removeItem(STORAGE_KEY);
      showToast('Simpanan dihapus');
    }catch(e){
      console.error('Clear settings failed', e);
    }
  }

  function showToast(msg, isErr){
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);padding:10px 14px;border-radius:10px;background:'+(isErr?'#c0392b':'#2ecc71')+';color:#fff;font-weight:700;z-index:99999;box-shadow:0 6px 20px rgba(0,0,0,.25)';
    document.body.appendChild(t);
    setTimeout(function(){ t.remove(); }, 1500);
  }

  function bind(){
    // buttons by id
    var saveBtn = document.getElementById('btnSave') || Array.from(document.querySelectorAll('button')).find(b => /Simpan ke browser/i.test(b.textContent));
    var clrBtn  = document.getElementById('btnClear') || Array.from(document.querySelectorAll('button')).find(b => /Hapus simpanan/i.test(b.textContent));
    if (saveBtn && !saveBtn.__bindSave){
      saveBtn.addEventListener('click', function(e){
        e.preventDefault();
        saveNow();
      });
      saveBtn.__bindSave = true;
    }
    if (clrBtn && !clrBtn.__bindClr){
      clrBtn.addEventListener('click', function(e){
        e.preventDefault();
        clearNow();
      });
      clrBtn.__bindClr = true;
    }
  }

  document.addEventListener('DOMContentLoaded', function(){
    // Load previously saved settings and apply
    try{
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw){
        var data = JSON.parse(raw);
        applySettings(data);
      }
    }catch(e){ console.warn('No saved settings or failed to parse', e); }
    bind();
  });

  // Also bind after load (if buttons injected later)
  window.addEventListener('load', bind);
})();


/* === Winner Close Button: robust runtime ensure with observer === */
(function(){
  if (window.__winnerCloseRuntimePatched2) return;
  window.__winnerCloseRuntimePatched2 = true;

  function ensure(){
    var overlay = document.getElementById('winnerOverlay');
    if (!overlay) return;
    var box = overlay.querySelector('.winner-box') || overlay;
    var btn = overlay.querySelector('#winnerCloseBtn');
    if (!btn){
      btn = document.createElement('button');
      btn.id = 'winnerCloseBtn';
      btn.className = 'winner-close';
      btn.type = 'button';
      btn.textContent = 'OK';
      box.appendChild(btn);
    }
    // Only button can close (block backdrop click)
    overlay.addEventListener('click', function(e){
      if (e.target === overlay) { e.stopPropagation(); e.preventDefault(); }
    }, true);
    btn.onclick = function(){
      overlay.classList.add('hidden');
      overlay.setAttribute('aria-hidden','true');
    };
  }

  // initial and on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensure);
  } else {
    ensure();
  }
  window.addEventListener('load', ensure);

  // Watch for winner overlay content changes / show
  var ov = document.getElementById('winnerOverlay');
  if (ov){
    new MutationObserver(function(){ ensure(); }).observe(ov, {childList:true, subtree:true, attributes:true});
  }
})();


/* === Winner Text ensure & populate === */
(function(){
  if (window.__winnerTextRuntimePatched) return;
  window.__winnerTextRuntimePatched = true;

  function getPlayers(side){
    var el = document.getElementById(side==='a' ? 'playersA' : 'playersB');
    if (el) {
      var t = (el.textContent||'').trim();
      if (t) return t;
    }
    return side==='a' ? 'PLAYER 1 - PLAYER 2' : 'PLAYER 3 - PLAYER 4';
  }

  function ensureWinnerText(){
    var overlay = document.getElementById('winnerOverlay');
    if (!overlay) return;
    var box = overlay.querySelector('.winner-box') || overlay;
    var txt = overlay.querySelector('#winnerText');
    if (!txt){
      txt = document.createElement('div');
      txt.id = 'winnerText';
      txt.className = 'winner-text';
      box.appendChild(txt);
    }
    // If empty, try to fill with latest side winner (fallback B if not detectable)
    if (!txt.textContent || !txt.textContent.trim()){
      // Try to detect from a data attr set by showWinner (if exists)
      var side = overlay.getAttribute('data-winner-side');
      if (side === 'a' || side === 'b'){
        txt.textContent = getPlayers(side === 'a' ? 'a' : 'b');
      } else {
        // fallback: fill with both or default B
        txt.textContent = getPlayers('b');
      }
    }
  }

  // Hook showWinner if exists to record side
  try{
    var _origShow = window.showWinner;
    if (typeof _origShow === 'function'){
      window.showWinner = function(side){
        var ov = document.getElementById('winnerOverlay');
        if (ov) ov.setAttribute('data-winner-side', side || '');
        _origShow.apply(this, arguments);
        // ensure text after original behavior
        setTimeout(ensureWinnerText, 0);
      };
    }
  }catch(e){}

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', ensureWinnerText);
  } else {
    ensureWinnerText();
  }
  window.addEventListener('load', ensureWinnerText);

  var ov = document.getElementById('winnerOverlay');
  if (ov){
    new MutationObserver(function(){ ensureWinnerText(); }).observe(ov, {childList:true, subtree:true, attributes:true});
  }
})();


/* === Confetti effect when Winner popup appears (no external library) === */
(function(){
  if (window.__confettiPatched) return;
  window.__confettiPatched = true;

  var confettiCanvas = null, ctx = null, rafId = null, resizeRef = null, particles = [];

  function startConfetti(duration){
    stopConfetti();
    duration = (typeof duration === 'number') ? duration : 3000;

    confettiCanvas = document.createElement('canvas');
    confettiCanvas.className = 'confetti-canvas';
    document.body.appendChild(confettiCanvas);

    ctx = confettiCanvas.getContext('2d');
    function resize(){
      var dpr = window.devicePixelRatio || 1;
      confettiCanvas.width  = Math.floor(window.innerWidth  * dpr);
      confettiCanvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeRef = resize;
    window.addEventListener('resize', resizeRef);
    resize();

    var colors = ['#fce94f','#ff6f91','#6bcbef','#c0ff72','#ffb86c','#ffc0cb','#a29bfe','#ffd166'];
    var COUNT = Math.min(180, Math.max(90, Math.floor(window.innerWidth/8)));
    particles = new Array(COUNT).fill(0).map(function(){
      return {
        x: Math.random()*window.innerWidth,
        y: -20 - Math.random()*window.innerHeight*0.3,
        vx: (Math.random()-0.5)*3,
        vy: 2 + Math.random()*3.5,
        size: 4 + Math.random()*5,
        color: colors[(Math.random()*colors.length)|0],
        rot: Math.random()*Math.PI*2,
        vr: (Math.random()-0.5)*0.3
      };
    });

    var end = performance.now() + duration;
    function frame(t){
      if (!ctx) return;
      ctx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);
      for (var i=0;i<particles.length;i++){
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > window.innerHeight + 12){
          p.y = -12;
          p.x = Math.random()*window.innerWidth;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
        ctx.restore();
      }
      if (t < end) {
        rafId = requestAnimationFrame(frame);
      } else {
        stopConfetti();
      }
    }
    rafId = requestAnimationFrame(frame);
  }

  function stopConfetti(){
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (confettiCanvas && confettiCanvas.parentNode){
      if (resizeRef) window.removeEventListener('resize', resizeRef);
      confettiCanvas.parentNode.removeChild(confettiCanvas);
    }
    confettiCanvas = null; ctx = null; particles = [];
  }

  function overlayVisible(ov){
    if (!ov) return false;
    if (ov.classList && ov.classList.contains('hidden')) return false;
    var cs = getComputedStyle(ov);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0';
  }

  // Hook showWinner if exists to start confetti
  try{
    var prevShowWinner = window.showWinner;
    if (typeof prevShowWinner === 'function'){
      window.showWinner = function(){
        var r = prevShowWinner.apply(this, arguments);
        var ov = document.getElementById('winnerOverlay');
        setTimeout(function(){
          if (overlayVisible(ov)) startConfetti(3200);
        }, 0);
        return r;
      };
    } else {
      // Observe overlay visibility changes
      var ov = document.getElementById('winnerOverlay');
      if (ov){
        new MutationObserver(function(){
          if (overlayVisible(ov)) startConfetti(3200);
        }).observe(ov, {attributes:true, attributeFilter:['class','style']});
      }
    }
  }catch(e){}

  // Stop confetti when pressing the winner close button
  document.addEventListener('click', function(e){
    if (e.target && e.target.id === 'winnerCloseBtn'){
      stopConfetti();
    }
  }, true);

  window.addEventListener('beforeunload', stopConfetti);
})();


/* ==== Confetti Toggle in Settings (runtime, safe) ==== */
(function(){
  try{
    // 1) Create UI element inside #settingsPanel without touching HTML source
    function addConfettiToggle(){
      var panel = document.getElementById('settingsPanel');
      if (!panel) return;
      if (panel.querySelector('#confettiEnabled')) return; // already injected
      
      var container = panel.querySelector('.settings-scroll, .settings-content, .panel-content, .panel-body') || panel;
      var group = document.createElement('div');
      group.className = 'group confetti-setting';
      group.innerHTML = '<input type="checkbox" id="confettiEnabled" />' +
                        '<label for="confettiEnabled">Confetti saat Winner muncul</label>';
      // append near bottom but before save buttons if any
      var saveButtons = container.querySelector('.save-buttons');
      if (saveButtons && saveButtons.parentNode === container){
        container.insertBefore(group, saveButtons);
      } else {
        container.appendChild(group);
      }
    }

    // 2) Persistence helpers (localStorage, minimal, key-scoped)
    var CF_KEY = 'scoreboard_confetti_enabled';
    function readEnabled(){
      var v = localStorage.getItem(CF_KEY);
      if (v === null) return '1'; // default ON
      return v;
    }
    function writeEnabled(v){
      try{ localStorage.setItem(CF_KEY, v ? '1' : '0'); }catch(e){}
    }

    // 3) Init UI state + bind change
    function bindToggle(){
      var cb = document.getElementById('confettiEnabled');
      if (!cb) return;
      cb.checked = readEnabled() !== '0';
      window.__confettiEnabled = cb.checked;
      if (!cb.__bound){
        cb.addEventListener('change', function(){
          window.__confettiEnabled = !!cb.checked;
          writeEnabled(window.__confettiEnabled);
        });
        cb.__bound = true;
      }
    }

    // 4) Hook the confetti launcher so it respects the toggle
    // Expect a launcher like window.__launchConfetti(durationMs)
    // Wrap a guard without breaking existing calls
    if (!window.__confettiGuardApplied){
      window.__confettiGuardApplied = true;
      var origLaunch = window.__launchConfetti;
      window.__launchConfetti = function(dur){
        var enabled = (typeof window.__confettiEnabled === 'boolean') ? window.__confettiEnabled : (readEnabled() !== '0');
        if (!enabled) return; // do nothing if off
        if (typeof origLaunch === 'function') return origLaunch.apply(this, arguments);
      };
    }

    function init(){
      addConfettiToggle();
      bindToggle();
    }

    if (document.readyState === 'loading'){
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
    window.addEventListener('load', init);

    // Also observe panel for dynamic rebuild
    var panel = document.getElementById('settingsPanel');
    if (panel){
      new MutationObserver(function(){ init(); })
        .observe(panel, {childList:true, subtree:true});
    }
  }catch(e){ console.warn('Confetti toggle patch failed', e); }
})();


/* ==== Cross-device Settings (Export / Import JSON) ==== */
(function(){
  try{
    var STORAGE_KEY = 'scoreboard_settings_v3'; // reuse existing

    function scopeEl(){
      return document.getElementById('settingsPanel') || document;
    }

    // Collect & apply re-use (if existing collect/apply exist, we fallback to our own)
    function collectSettings(){
      var root = scopeEl();
      var out = {};
      root.querySelectorAll('input, select, textarea').forEach(function(el){
        var key = el.id || el.name;
        if (!key) return;
        if (el.type === 'file') return;
        out[key] = (el.type === 'checkbox' || el.type === 'radio') ? !!el.checked : el.value;
      });
      // Also include some runtime state keys if exist
      try{
        var extra = window.__scoreboardExtraState && typeof window.__scoreboardExtraState === 'function'
          ? window.__scoreboardExtraState() : null;
        if (extra) out.__extra = extra;
      }catch(e){}
      return out;
    }
    function applySettings(data){
      if (!data) return;
      var root = scopeEl();
      Object.keys(data).forEach(function(key){
        if (key === '__extra') return;
        var el = root.querySelector('#'+CSS.escape(key)+', [name="'+key+'"]');
        if (!el) return;
        if (el.type === 'checkbox' || el.type === 'radio'){
          el.checked = !!data[key];
        } else {
          el.value = data[key];
        }
        ['input','change'].forEach(function(ev){
          try{ el.dispatchEvent(new Event(ev, {bubbles:true})); }catch(e){}
        });
      });
      // Optional: apply extra runtime if provided
      if (data.__extra && typeof window.__applyScoreboardExtraState === 'function'){
        try{ window.__applyScoreboardExtraState(data.__extra); }catch(e){}
      }
    }

    function addButtons(){
      var panel = document.getElementById('settingsPanel');
      if (!panel) return;
      if (panel.querySelector('#btnExportSettings')) return; // already injected

      var container = panel.querySelector('.settings-scroll, .settings-content, .panel-content, .panel-body') || panel;
      var group = document.createElement('div');
      group.className = 'group xdevice-setting';
      group.innerHTML = ''
        + '<button id="btnExportSettings" type="button">Export Settings (JSON)</button>'
        + '<button id="btnImportSettings" type="button">Import Settings</button>'
        + '<input id="settingsImportFile" type="file" accept="application/json" />';

      // Put this near save-buttons (below or above)
      var saveButtons = container.querySelector('.save-buttons');
      if (saveButtons && saveButtons.parentNode === container){
        container.insertBefore(group, saveButtons.nextSibling);
      } else {
        container.appendChild(group);
      }
    }

    function bind(){
      var btnExport = document.getElementById('btnExportSettings');
      var btnImport = document.getElementById('btnImportSettings');
      var fileInput = document.getElementById('settingsImportFile');
      if (btnExport && !btnExport.__bound){
        btnExport.addEventListener('click', function(){
          var data = collectSettings();
          // include confetti toggle from our earlier patch
          try{
            data.__confetti = (typeof window.__confettiEnabled === 'boolean') ? window.__confettiEnabled : null;
          }catch(e){}
          var blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = 'scoreboard_settings.json';
          document.body.appendChild(a);
          a.click();
          setTimeout(function(){ URL.revokeObjectURL(url); a.remove(); }, 0);
        });
        btnExport.__bound = true;
      }
      if (btnImport && !btnImport.__bound){
        btnImport.addEventListener('click', function(){
          document.getElementById('settingsImportFile').click();
        });
        btnImport.__bound = true;
      }
      if (fileInput && !fileInput.__bound){
        fileInput.addEventListener('change', function(){
          var file = fileInput.files && fileInput.files[0];
          if (!file) return;
          var reader = new FileReader();
          reader.onload = function(){
            try{
              var data = JSON.parse(reader.result);
              // restore confetti toggle too
              if (data && Object.prototype.hasOwnProperty.call(data, '__confetti')){
                localStorage.setItem('scoreboard_confetti_enabled', data.__confetti ? '1':'0');
                window.__confettiEnabled = !!data.__confetti;
              }
              applySettings(data);
              // persist to localStorage as well for this device
              try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }catch(e){}
              // toast
              var t = document.createElement('div');
              t.textContent = 'Settings imported ✔';
              t.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);padding:10px 14px;border-radius:10px;background:#2ecc71;color:#fff;font-weight:700;z-index:99999;box-shadow:0 6px 20px rgba(0,0,0,.25)';
              document.body.appendChild(t);
              setTimeout(function(){ t.remove(); }, 1500);
            }catch(e){
              alert('Import gagal: ' + e.message);
            } finally {
              fileInput.value = '';
            }
          };
          reader.readAsText(file);
        });
        fileInput.__bound = true;
      }
    }

    function init(){ addButtons(); bind(); }

    if (document.readyState === 'loading'){
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
    window.addEventListener('load', init);

    var panel = document.getElementById('settingsPanel');
    if (panel){
      new MutationObserver(function(){ init(); })
        .observe(panel, {childList:true, subtree:true});
    }
  }catch(e){ console.warn('xdevice export/import patch failed', e); }
})();


/* === Export+Save (replace Export Settings JSON) === */
(function(){
  try{
    var STORAGE_KEY = 'scoreboard_settings_v3';

    function scopeEl(){
      return document.getElementById('settingsPanel') || document;
    }
    function collectSettingsFallback(){
      var root = scopeEl();
      var out = {};
      root.querySelectorAll('input, select, textarea').forEach(function(el){
        var key = el.id || el.name;
        if (!key || el.type === 'file') return;
        out[key] = (el.type === 'checkbox' || el.type === 'radio') ? !!el.checked : el.value;
      });
      try{
        if (typeof window.__confettiEnabled === 'boolean') out.__confetti = window.__confettiEnabled;
      }catch(e){}
      return out;
    }

    function getCollector(){
      // Try to reuse existing collector if present
      if (typeof window.collectSettings === 'function') return window.collectSettings;
      // search in closures is not feasible; use fallback
      return collectSettingsFallback;
    }

    function saveToLocal(data){
      try{
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      }catch(e){ console.warn('localStorage save failed', e); }
    }
    function exportJSON(data){
      var blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'scoreboard_settings.json';
      document.body.appendChild(a);
      a.click();
      setTimeout(function(){ URL.revokeObjectURL(url); a.remove(); }, 0);
    }

    function toast(msg){
      var t = document.createElement('div');
      t.textContent = msg;
      t.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);padding:10px 14px;border-radius:10px;background:#2ecc71;color:#fff;font-weight:700;z-index:99999;box-shadow:0 6px 20px rgba(0,0,0,.25)';
      document.body.appendChild(t);
      setTimeout(function(){ t.remove(); }, 1400);
    }

    function bind(){
      var btn = document.getElementById('btnExportSettings') || document.querySelector('#btnExportSettings');
      if (!btn) return;
      // Update label
      if (!/Export\+Save/i.test(btn.textContent)) btn.textContent = 'Export+Save';
      if (btn.__exportSaveBound) return;
      btn.addEventListener('click', function(e){
        e.preventDefault();
        var collector = getCollector();
        var data = collector ? collector() : collectSettingsFallback();
        // include confetti state explicitly if we can read it
        try{
          data.__confetti = (typeof window.__confettiEnabled === 'boolean') ? window.__confettiEnabled : data.__confetti;
        }catch(e){}
        // 1) Save to localStorage
        saveToLocal(data);
        // 2) Export JSON
        exportJSON(data);
        toast('Settings disimpan & diekspor ✔');
      });
      btn.__exportSaveBound = true;
    }

    if (document.readyState === 'loading'){
      document.addEventListener('DOMContentLoaded', bind);
    } else {
      bind();
    }
    window.addEventListener('load', bind);
    var panel = document.getElementById('settingsPanel');
    if (panel){
      new MutationObserver(function(){ bind(); }).observe(panel, {childList:true, subtree:true});
    }
  }catch(e){ console.warn('Export+Save patch failed', e); }
})();


/* === Add-on: Save Match + History + Export+Save + Confetti === */
(function(){
  const STORE_KEY='scoreboard_match_history_v1';
  function $id(i){return document.getElementById(i)}
  function readH(){try{const r=localStorage.getItem(STORE_KEY);return r?JSON.parse(r):[]}catch(e){return []}}
  function writeH(a){try{localStorage.setItem(STORE_KEY,JSON.stringify(a))}catch(e){}}
  function nowClock(){
    const t=document.querySelector('#timerText, .timer-text, .timerDisplay'); 
    if(t && t.textContent.trim()) return t.textContent.trim();
    const d=new Date(),p=n=>String(n).padStart(2,'0');return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
  }
  function getPlayers(){
    const tA=(document.getElementById('teamAName')?.value||document.querySelector('#teamAName')?.textContent||'TEAM A').toString().trim();
    const tB=(document.getElementById('teamBName')?.value||document.querySelector('#teamBName')?.textContent||'TEAM B').toString().trim();
    const pA=(document.getElementById('playersA')?.value||document.querySelector('#playersA')?.textContent||'PLAYER 1 - PLAYER 2').toString().trim();
    const pB=(document.getElementById('playersB')?.value||document.querySelector('#playersB')?.textContent||'PLAYER 3 - PLAYER 4').toString().trim();
    return `${pA||tA} vs ${pB||tB}`;
  }
  function getPoints(){
    const l=(document.getElementById('scoreLeft')?.textContent||document.querySelector('.score-left')?.textContent||'0').toString().trim();
    const r=(document.getElementById('scoreRight')?.textContent||document.querySelector('.score-right')?.textContent||'0').toString().trim();
    return `${l}-${r}`;
  }
  function toast(msg){const t=document.createElement('div');t.textContent=msg;t.style.cssText='position:fixed;left:50%;bottom:22px;transform:translateX(-50%);padding:10px 14px;border-radius:10px;background:#2ecc71;color:#fff;font-weight:700;z-index:14000;box-shadow:0 6px 20px rgba(0,0,0,.25)';document.body.appendChild(t);setTimeout(()=>t.remove(),1400)}

  // Save match
  function saveMatch(){const it={time:nowClock(),players:getPlayers(),points:getPoints()};const arr=readH();arr.unshift(it);writeH(arr);toast('Match disimpan ✔')}
  // Render history
  function renderHistory(){
    const c=$id('historyContent');if(!c) return;const arr=readH();
    if(!arr.length){c.innerHTML='<div class="history-empty">Belum ada match yang disimpan.</div>';return}
    c.innerHTML=arr.map(it=>`<div class="time">${it.time}</div><div class="line">${it.players}</div><div class="pts">POIN : ${it.points}</div>`).join('')
  }
  function showHistory(){renderHistory();const o=$id('historyOverlay');o.classList.add('show');o.setAttribute('aria-hidden','false')}
  function hideHistory(){const o=$id('historyOverlay');o.classList.remove('show');o.setAttribute('aria-hidden','true')}
  function clearHistory(){ if(confirm('Hapus semua match history?')){ localStorage.removeItem(STORE_KEY); renderHistory(); toast('History dihapus') } }

  // Confetti
  let confettiOn = (localStorage.getItem('confetti_enabled') ?? 'true') !== 'false';
  const confettiToggle = document.getElementById('confettiToggle');
  if(confettiToggle){ confettiOn = !!confettiToggle.checked; confettiToggle.addEventListener('change',()=>{confettiOn=!!confettiToggle.checked; localStorage.setItem('confetti_enabled', String(confettiOn))}); }
  const canvas=$id('confettiCanvas'); const ctx= canvas ? canvas.getContext('2d') : null;
  function resize(){ if(!canvas) return; canvas.width=window.innerWidth; canvas.height=window.innerHeight }
  if(canvas){ resize(); window.addEventListener('resize',resize) }
  function launchConfetti(duration=2500){
    if(!confettiOn || !canvas || !ctx) return;
    canvas.classList.add('show');
    const colors=['#ffd166','#06d6a0','#118ab2','#ef476f','#ffffff'];
    const N=180, P=[];
    for(let i=0;i<N;i++){
      P.push({x:Math.random()*canvas.width,y:-20-Math.random()*canvas.height/2,vy:2+Math.random()*4, vx:(Math.random()-.5)*2, sz:4+Math.random()*6, rot:Math.random()*Math.PI, clr:colors[i%colors.length]});
    }
    const t0=performance.now();
    function step(t){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      P.forEach(p=>{
        p.y+=p.vy; p.x+=p.vx; p.rot+=0.05;
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot);
        ctx.fillStyle=p.clr; ctx.fillRect(-p.sz/2,-p.sz/2,p.sz,p.sz);
        ctx.restore();
      });
      if(t-t0<duration){ requestAnimationFrame(step); } else { ctx.clearRect(0,0,canvas.width,canvas.height); canvas.classList.remove('show'); }
    }
    requestAnimationFrame(step);
  }
  const winOv = document.getElementById('winnerOverlay');
  if(winOv){
    new MutationObserver(()=>{
      const vis = winOv.classList.contains('show') || winOv.style.display==='block';
      if(vis) launchConfetti();
    }).observe(winOv, {attributes:true, attributeFilter:['class','style']});
  }

  // Export+Save hook — tanpa ubah UI
  function bindExportSave(){
    const bind = (btn)=>{
      if(!btn || btn.__exp) return;
      btn.addEventListener('click', ()=>{
        const data={};
        // kumpulkan nilai input/slider dsb. (hanya untuk export json)
        document.querySelectorAll('input,select,textarea').forEach(el=>{
          const key = el.name || el.id; if(!key) return;
          if(el.type==='checkbox') data[key]=!!el.checked;
          else data[key]=el.value;
        });
        try{ localStorage.setItem('scoreboard_settings_v3', JSON.stringify(data)); }catch(e){}
        const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
        const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='scoreboard_settings.json'; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},0);
      });
      btn.__exp=true;
    };
    const ids=['#exportSaveBtn','#exportSettingsBtn','#btnExportSave','#btnExportSettings'];
    let found=false;
    ids.forEach(sel=>{const b=document.querySelector(sel); if(b){bind(b); found=true}});
    if(!found){
      document.querySelectorAll('button').forEach(b=>{
        const t=(b.textContent||'').toLowerCase();
        if(t.includes('export+save') || t.includes('export settings')) bind(b);
      });
    }
  }

  function bindBase(){
    const s=$id('btnSaveMatch'), h=$id('btnHistoryMatch'), ok=$id('historyClose'), cl=$id('historyClear'), ov=$id('historyOverlay');
    if(s && !s.__b){s.addEventListener('click',saveMatch);s.__b=true}
    if(h && !h.__b){h.addEventListener('click',showHistory);h.__b=true}
    if(ok && !ok.__b){ok.addEventListener('click',hideHistory);ok.__b=true}
    if(cl && !cl.__b){cl.addEventListener('click',clearHistory);cl.__b=true}
    if(ov && !ov.__cap){ov.addEventListener('click',(e)=>{ if(e.target===ov){ /* jangan tutup */ }},true); ov.__cap=true}
    bindExportSave();
  }
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',bindBase)} else {bindBase()}
  window.addEventListener('load',bindBase);
  new MutationObserver(bindBase).observe(document.documentElement,{childList:true,subtree:true});
})();

// override getPoints with robust version

  function getNumberFrom(el){
    if(!el) return null;
    const t=(el.textContent||el.innerText||'').trim();
    const m=t.match(/-?\d+/);
    return m? m[0] : null;
  }
  function pick(selList){
    for(const s of selList){
      const el=document.querySelector(s);
      if(el){ const v=getNumberFrom(el); if(v!==null) return v; }
    }
    return null;
  }
  function getPoints(){
    const leftSel  = ['#scoreLeft','#leftScore','#scoreA','#scoreL','.score-left','.left-score','[data-role="score-left"]','.scoreBox.left .score','.box-left .score'];
    const rightSel = ['#scoreRight','#rightScore','#scoreB','#scoreR','.score-right','.right-score','[data-role="score-right"]','.scoreBox.right .score','.box-right .score'];
    let l = pick(leftSel);
    let r = pick(rightSel);
    if(l===null){ l='0'; }
    if(r===null){ r='0'; }
    return `${l}-${r}`;
  }
