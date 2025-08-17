// set_box_overlay_module.js — Overlay SET box + Settings control (Set Vertical Offset)
(function(){
  const IMG = 'BOX SET.png';
  const STATES = ['-','1st','2nd','3rd'];
  const LS_STATE = 'setBoxStateIndex';
  const LS_VOFF = 'setBoxVOffset';
  const LS_GAP = 'setBoxGapPx';

  // --- persistence helpers ---
  const readIdx = () => {
    try { const v = parseInt(localStorage.getItem(LS_STATE) || '0', 10); return isNaN(v)?0:(v%4+4)%4; } catch(e){ return 0; }
  };
  const writeIdx = (i) => { try { localStorage.setItem(LS_STATE, String((i%4+4)%4)); } catch(e){} };
  const readVOff = () => { try { return parseInt(localStorage.getItem(LS_VOFF) || '0', 10) || 0; } catch(e){ return 0; } };
  const readGap = () => { try { const v = parseInt(localStorage.getItem(LS_GAP) || '4', 10); return isNaN(v)?4:v; } catch(e){ return 4; } };
  const writeVOff = (v) => { try { localStorage.setItem(LS_VOFF, String(parseInt(v||0,10))); } catch(e){} };
  const writeGap = (v) => { try { localStorage.setItem(LS_GAP, String(Math.max(0, parseInt(v||0,10)))); } catch(e){} };

  function ensureOverlay(){
    let ov = document.querySelector('.setb-overlay');
    if (ov) return ov;

    ov = document.createElement('div');
    ov.className = 'setb-overlay';
    Object.assign(ov.style, {
      position: 'fixed',
      left: '0', top: '0', width: '100vw', height: '100vh',
      pointerEvents: 'none',
      zIndex: '10020'
    });

    const center = document.createElement('div');
    center.className = 'setb-center';
    Object.assign(center.style, {
      position: 'absolute',
      pointerEvents: 'auto',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: readGap() + 'px',
      transform: 'translateY(0px)'
    });

    const label = document.createElement('div');
    label.textContent = 'SET';
    Object.assign(label.style, {
      color: '#fff', fontWeight: '900', textTransform: 'uppercase',
      letterSpacing: '1.6px', textShadow: '0 3px 12px rgba(0,0,0,.55)',
      fontSize: 'clamp(22px, 2vw, 34px)'
    });

    const btn = document.createElement('button');
    btn.className = 'setb-box';
    btn.setAttribute('aria-label','Toggle set');
    Object.assign(btn.style, {
      position: 'relative', width: '200px', aspectRatio: '6.5 / 4.6',
      border: '0', padding: '0', background: 'transparent', cursor: 'pointer'
    });

    const img = document.createElement('img');
    img.src = IMG; img.alt = 'SET box';
    Object.assign(img.style, {
      position: 'absolute', inset: '0', width: '100%', height: '100%',
      objectFit: 'contain', pointerEvents: 'none'
    });

    const stateEl = document.createElement('span');
    stateEl.id = 'setbState';
    Object.assign(stateEl.style, {
      position: 'absolute', inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontWeight: '900', fontSize: 'clamp(22px, 2.6vw, 54px)',
      textShadow: '0 4px 14px rgba(0,0,0,.55)'
    });

    btn.appendChild(img); btn.appendChild(stateEl);
    center.appendChild(label); center.appendChild(btn);
    ov.appendChild(center); document.body.appendChild(ov);

    // click cycle
    btn.addEventListener('click', function(){
      const next = (readIdx() + 1) % 4;
      writeIdx(next);
      stateEl.textContent = STATES[next];
    });

    return ov;
  }

  function computePosition(){
    const ov = ensureOverlay();
    const center = ov.querySelector('.setb-center');
    if(center) center.style.gap = readGap() + 'px';

    let cx = window.innerWidth/2, cy = window.innerHeight/2;

    // Prefer below .svb-center if exists
    const serveCenter = document.querySelector('.svb-center');
    if (serveCenter){
      const r = serveCenter.getBoundingClientRect();
      cx = r.left + r.width/2;
      cy = r.bottom + 70;
    } else {
      // fallback: midway between two .score-card
      const cards = document.querySelectorAll('.score-card');
      if (cards.length >= 2){
        const r1 = cards[0].getBoundingClientRect();
        const r2 = cards[1].getBoundingClientRect();
        cx = (r1.right + r2.left)/2;
        cy = Math.min(r1.top, r2.top) + Math.min(r1.height, r2.height)*0.48;
      }
    }

    const box = center.getBoundingClientRect();
    center.style.left = (cx - (box.width || 200)/2) + 'px';
    center.style.top  = cy + 'px';

    // apply current value + vertical offset
    const stateEl = center.querySelector('#setbState');
    stateEl.textContent = STATES[readIdx()];
    center.style.transform = `translateY(${readVOff()}px)`;
  }

  // ----- Settings injection -----
  function injectSettings(){
    if (document.getElementById('inpSetVOff')) return;
    const panel = document.querySelector('aside') || document.querySelector('.panel');
    if(!panel) return;
    const target = panel.querySelector('.content') || panel;

    const group = document.createElement('div');
    group.className = 'group';
    group.innerHTML = `
      <label>Set Box</label>
      <div class="row">
        <label>Set Vertical Offset (px)</label>
        <input id="inpSetVOff" type="range" min="-500" max="500" value="${readVOff()}">
        <span id="lblSetVOff">${readVOff()}px</span>
      </div>
      <div class="row">
        <label>Set Gap (px)</label>
        <input id="inpSetGap" type="range" min="0" max="40" value="${readGap()}">
        <span id="lblSetGap">${readGap()}px</span>
      </div>
    `;
    target.appendChild(group);

    const inp = group.querySelector('#inpSetVOff');
    const lbl = group.querySelector('#lblSetVOff');
    inp.addEventListener('input', ()=>{
      writeVOff(inp.value);
      lbl.textContent = `${inp.value}px`;
      const center = document.querySelector('.setb-center');
      if(center) center.style.transform = `translateY(${parseInt(inp.value,10)||0}px)`;
      if(typeof window.saveToLS==='function'){ try{ window.saveToLS(); }catch(e){} }
    });
    const inpGap = group.querySelector('#inpSetGap');
    const lblGap = group.querySelector('#lblSetGap');
    inpGap.addEventListener('input', ()=>{
      writeGap(inpGap.value);
      lblGap.textContent = `${inpGap.value}px`;
      const center = document.querySelector('.setb-center');
      if(center) center.style.gap = `${parseInt(inpGap.value,10)||0}px`;
      if(typeof window.saveToLS==='function'){ try{ window.saveToLS(); }catch(e){} }
    });
  }

  function boot(){
    ensureOverlay();
    computePosition();
    injectSettings();
    window.addEventListener('resize', computePosition);
    setTimeout(()=>{ computePosition(); injectSettings(); }, 200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
