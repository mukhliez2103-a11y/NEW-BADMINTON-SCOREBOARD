
// history_patch_v3.js — v4.0
// Adds: DEFAULT SETTINGS LOADER from scoreboard_settings.json (+ reset trigger)
// Keeps: DURASI MM.SS.CS, correct POIN, Auto STOP+SAVE on target, Export single-dialog
//
// How it works:
// - On first run (per browser), loads scoreboard_settings.json and applies to all inputs whose IDs match keys.
// - Sets localStorage flag "__defaults_applied_v1" so next loads keep user's changes.
// - Force reset any time via URL param ?reset=1 or by calling window.ScoreboardDefaults.reset().
// - If you want to ALWAYS use JSON defaults on every load, set FORCE_ALWAYS_DEFAULTS = true.
//
// Note: This only sets the UI fields and fires input/change events so your existing listeners update the layout.
(function(){
  const FORCE_ALWAYS_DEFAULTS = false; // set true to always apply JSON defaults at startup
  const DEFAULTS_JSON_PATH = 'scoreboard_settings.json';
  const LS_FLAG = '__defaults_applied_v1';

  // ---------- Default loader ----------
  function applyObjectToInputs(obj){
    if(!obj) return;
    Object.keys(obj).forEach((key)=>{
      const el = document.getElementById(key);
      if(!el) return;
      const val = obj[key];
      try{
        if(el.type === 'checkbox' || el.type === 'radio'){
          el.checked = !!val;
        }else{
          el.value = (val==null ? '' : String(val));
        }
        // Notify listeners
        el.dispatchEvent(new Event('input', {bubbles:true}));
        el.dispatchEvent(new Event('change', {bubbles:true}));
      }catch(e){}
    });
  }
  function fetchJSONDefaults(){
    return fetch(DEFAULTS_JSON_PATH, {cache:'no-store'}).then(r=>r.json()).catch(()=>null);
  }
  async function maybeApplyDefaults(force=false){
    if(!force && !FORCE_ALWAYS_DEFAULTS){
      try{
        const flag = localStorage.getItem(LS_FLAG);
        if(flag) return; // already applied once
      }catch(e){}
    }
    const data = await fetchJSONDefaults();
    if(data){
      applyObjectToInputs(data);
      try{ localStorage.setItem(LS_FLAG, '1'); }catch(e){}
    }
  }
  function urlHasReset(){
    try{
      const q = new URLSearchParams(location.search);
      return q.get('reset') === '1';
    }catch(e){ return false; }
  }

  // Expose reset API
  window.ScoreboardDefaults = {
    reset: async function(){
      try{ localStorage.removeItem(LS_FLAG); }catch(e){}
      const data = await fetchJSONDefaults();
      if(data) applyObjectToInputs(data);
    },
    applyOnce: ()=> maybeApplyDefaults(true)
  };

  // Kick on startup (as early as possible)
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', ()=>{ maybeApplyDefaults(urlHasReset()); });
  }else{
    maybeApplyDefaults(urlHasReset());
  }

  // ========== Below: existing v3.9 features (trimmed comments) ==========
  const STORE_KEY = 'scoreboard_match_history_v1';
  const LS = { running:'timer_running', elapsed:'timer_elapsed', lastStart:'timer_laststart' };
  const $ = (s,r=document)=>r.querySelector(s);
  const pad = n => String(n).padStart(2,'0');

  // Guards for export
  (function(){
    const _origExport = window.exportJSON;
    window.exportJSON = function(obj){
      if(typeof _origExport === 'function'){
        return _origExport.apply(this, arguments);
      }
      try{
        const blob = new Blob([JSON.stringify(obj, null, 2)], {type:'application/json'});
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'scoreboard_settings.json';
        document.body.appendChild(a); a.click();
        setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 0);
      }catch(e){}
    };
    const proto = HTMLAnchorElement && HTMLAnchorElement.prototype;
    if(proto && !proto.__hpv3Wrapped_v40){
      const _click = proto.click;
      proto.click = function(){
        const dlName = (this.download||'').toLowerCase();
        const href = this.getAttribute('href')||'';
        const isExport = dlName==='scoreboard_settings.json' || /^blob:/i.test(href);
        if(isExport){
          const now = Date.now();
          if(window.__export_dialog_guard && (now - window.__export_dialog_guard) < 1200){ return; }
          window.__export_dialog_guard = now;
        }
        return _click.apply(this, arguments);
      };
      proto.__hpv3Wrapped_v40 = true;
    }
  })();

  // History helpers
  function read(){ try{ const r=localStorage.getItem(STORE_KEY); return r?JSON.parse(r):[] }catch(e){ return [] } }
  function write(a){ try{ localStorage.setItem(STORE_KEY, JSON.stringify(a)); }catch(e){} }
  function readInt(el){ if(!el) return null; const t=(el.textContent||el.innerText||'').replace(/[^\d\-]/g,'').trim(); if(!t||t==='-'||t==='−')return null; const n=parseInt(t,10); return Number.isFinite(n)?n:null; }
  function getPoints(){
    const L=['#scoreA','#scoreLeft','#leftScore','.score-left']; const R=['#scoreB','#scoreRight','#rightScore','.score-right'];
    let l=null,r=null; for(const s of L){ const v=readInt($(s)); if(v!==null){ l=v; break; } } for(const s of R){ const v=readInt($(s)); if(v!==null){ r=v; break; } }
    if(l===null) l=0; if(r===null) r=0; return `${l}-${r}`;
  }
  function getPlayers(){ const a=($('#playersA')?.textContent||$('#teamA')?.textContent||'TEAM A').trim(); const b=($('#playersB')?.textContent||$('#teamB')?.textContent||'TEAM B').trim(); return `${a} vs ${b}`; }
  function readScore(side){ const sel=side==='a'?['#scoreA','.score.left','.scoreA']:['#scoreB','.score.right','.scoreB']; for(const s of sel){ const v=readInt($(s)); if(v!==null) return v; } return 0; }
  function getTarget(){
    const inp=$('#inpTarget'); if(inp){ const t=parseInt(inp.value,10); if(!isNaN(t)&&t>0) return t; }
    const st=window.state||{}; if(typeof st.target!=='undefined'){ const t=parseInt(st.target,10); if(!isNaN(t)&&t>0) return t; }
    try{ const t=parseInt(localStorage.getItem('targetScore')||'',10); if(!isNaN(t)&&t>0) return t; }catch(e){}
    const slider=$('#targetScore,[data-setting="targetScore"],#target,[name="targetScore"]'); if(slider){ const t=parseInt(slider.value,10); if(!isNaN(t)&&t>0) return t; }
    const label=$('#targetScoreValue,.targetScoreValue,.target-value'); if(label){ const m=String(label.textContent||'').match(/\d+/); if(m){ const t=parseInt(m[0],10); if(!isNaN(t)&&t>0) return t; } }
    return NaN;
  }
  function duration(){
    try{
      const running = JSON.parse(localStorage.getItem(LS.running)||'false');
      const elapsed = +JSON.parse(localStorage.getItem(LS.elapsed)||'0') || 0;
      const last    = +JSON.parse(localStorage.getItem(LS.lastStart)||'0') || 0;
      let e = elapsed; if(running){ e += (performance.now() - last); }
      const mm=Math.floor(e/60000), ss=Math.floor((e%60000)/1000), cs=Math.floor((e%1000)/10);
      return `DURASI : ${pad(mm)}.${pad(ss)}.${pad(cs)}`;
    }catch(err){ return 'DURASI : 00.00.00'; }
  }
  function saveOnce(){ const now=Date.now(); if(window.__hist_last_save && (now-window.__hist_last_save)<300){ return; } window.__hist_last_save=now; const item={ time:duration(), players:getPlayers(), points:getPoints() }; const arr=read(); arr.unshift(item); write(arr); }
  function render(){ const cont=$('#historyContent'); if(!cont) return; const arr=read(); cont.innerHTML = arr.length ? arr.map(it=>`<div class="time">${it.time}</div><div class="players">${it.players}</div><div class="pts">POIN : ${it.points}</div>`).join('') : '<div class="history-empty">Belum ada match yang disimpan.</div>'; }
  function show(){ render(); $('#historyOverlay')?.classList.add('show'); } function hide(){ $('#historyOverlay')?.classList.remove('show'); }

  function interceptClick(el, handler){ if(!el || el.__hpv3_cap) return; el.addEventListener('click', function(e){ e.stopImmediatePropagation(); e.preventDefault(); handler(e); }, true); el.__hpv3_cap=true; }

  function pauseTimerSoft(){
    const btn = document.querySelector('.timer-controls button:nth-of-type(2)') || document.querySelector('.timer-center button:nth-of-type(2)');
    if(btn){ btn.click(); return; }
    try{ const running=JSON.parse(localStorage.getItem(LS.running)||'false'); const elapsed=+JSON.parse(localStorage.getItem(LS.elapsed)||'0')||0; const last=+JSON.parse(localStorage.getItem(LS.lastStart)||'0')||0; let e=elapsed; if(running) e+=(performance.now()-last); localStorage.setItem(LS.elapsed, JSON.stringify(e)); localStorage.setItem(LS.running, JSON.stringify(false)); }catch(e){}
  }
  function autoCheckAndAct(){
    const tgt=getTarget(); if(!isFinite(tgt)) return; const a=readScore('a'), b=readScore('b');
    if(a>=tgt || b>=tgt){ const sig=`${tgt}|${a}|${b}`; if(window.__autoSaveSig===sig) return; window.__autoSaveSig=sig; pauseTimerSoft(); try{ if(typeof window.showWinner==='function'){ window.showWinner(a>=tgt?'a':'b'); } }catch(e){}; saveOnce(); }
  }
  function observeScores(){ const aEl=$('#scoreA')||$('.score.left')||$('.scoreA'); const bEl=$('#scoreB')||$('.score.right')||$('.scoreB'); const mo=new MutationObserver(autoCheckAndAct); const cfg={characterData:true, childList:true, subtree:true}; if(aEl) mo.observe(aEl,cfg); if(bEl) mo.observe(bEl,cfg); }

  function collectFallback(){ const root=document.getElementById('settingsPanel')||document; const out={}; root.querySelectorAll('input, select, textarea').forEach(function(el){ const key=el.id||el.name; if(!key||el.type==='file') return; out[key]=(el.type==='checkbox'||el.type==='radio')?!!el.checked:el.value; }); try{ if(typeof window.__confettiEnabled==='boolean') out.__confetti=window.__confettiEnabled; }catch(e){} return out; }
  function unifiedExport(){ let data; try{ if(typeof window.collectSettings==='function') data=window.collectSettings(); }catch(e){} if(!data) data=collectFallback(); try{ localStorage.setItem('scoreboard_settings_v3', JSON.stringify(data)); }catch(e){} try{ if(window.Android && typeof window.Android.exportJSON==='function'){ window.Android.exportJSON(JSON.stringify(data)); } else { window.exportJSON(data); } }catch(e){} }
  const EXPORT_SELECTORS = '#btnExportSettings,#exportSettingsBtn,#btnExportSave,#exportSaveBtn';
  function patchExportBtn(btn){ if(!btn) return; const clone=btn.cloneNode(true); clone.id=btn.id; btn.replaceWith(clone); clone.__hpv3_export_patched=true; if(!/Export\+Save/i.test(clone.textContent||'')) clone.textContent='Export+Save'; clone.addEventListener('click', function(e){ e.stopImmediatePropagation(); e.preventDefault(); unifiedExport(); }, true); }
  function applyExportPatch(){ document.querySelectorAll(EXPORT_SELECTORS).forEach(btn=>{ if(!btn.__hpv3_export_patched) patchExportBtn(btn); }); }
  window.addEventListener('click', function(e){ const trg = e.target && e.target.closest && e.target.closest(EXPORT_SELECTORS); if(trg){ e.stopImmediatePropagation(); e.preventDefault(); unifiedExport(); } }, true);

  function bind(){
    const saveBtn=$('#btnSaveMatch'); const hisBtn=$('#btnHistoryMatch'); const okBtn=$('#historyClose'); const clrBtn=document.querySelector('.history-clear');
    interceptClick(saveBtn, ()=>{ saveOnce(); alert('Match disimpan ✔'); });
    interceptClick(hisBtn,  ()=>{ show(); });
    interceptClick(okBtn,   ()=>{ hide(); });
    interceptClick(clrBtn,  ()=>{ localStorage.removeItem(STORE_KEY); render(); });
    observeScores(); applyExportPatch();
    const targetInp=$('#inpTarget'); if(targetInp){ targetInp.addEventListener('input', ()=>{ window.__autoSaveSig=undefined; autoCheckAndAct(); }); }
  }
  if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded', bind); } else { bind(); }
  window.addEventListener('load', bind);
  new MutationObserver(()=>bind()).observe(document.documentElement,{childList:true, subtree:true});
})();
