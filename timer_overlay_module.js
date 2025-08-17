// timer_overlay_module.js — Overlay Timer (text slightly lower & centered)
(function(){
  const IMG = 'BOX TIMER.png';
  const LS = { running:'timer_running', elapsed:'timer_elapsed', lastStart:'timer_laststart' };

  let rafId = null;
  let $time, $center, $play, $pause, $reset;

  function lsGet(k, d){ try{ const v = localStorage.getItem(k); return v===null?d:JSON.parse(v); }catch(e){ return d; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }

  function fmt(ms){
    ms = Math.max(0, ms|0);
    const cs = Math.floor(ms/10)%100, s = Math.floor(ms/1000)%60, m = Math.floor(ms/60000);
    const pad = n => String(n).padStart(2,'0');
    return pad(m)+'.'+pad(s)+'.'+pad(cs);
  }

  function ensureOverlay(){
    let ov = document.querySelector('.timer-overlay');
    if (ov) return ov;

    ov = document.createElement('div');
    ov.className = 'timer-overlay';
    Object.assign(ov.style, {
      position:'fixed', left:'0', top:'0', width:'100vw', height:'100vh',
      pointerEvents:'none', zIndex:'10015'
    });

    $center = document.createElement('div');
    $center.className = 'timer-center';
    Object.assign($center.style, {
      position:'absolute', pointerEvents:'auto', display:'flex',
      flexDirection:'column', alignItems:'center', gap:'10px'
    });

    const box = document.createElement('div');
    box.className = 'timer-box';
    Object.assign(box.style, { position:'relative', width:'380px', aspectRatio:'1400 / 318' });

    const img = document.createElement('img');
    img.src = IMG; img.alt = 'Timer Box';
    Object.assign(img.style, { position:'absolute', inset:'0', width:'100%', height:'100%', objectFit:'contain', pointerEvents:'none' });

    $time = document.createElement('div');
    $time.className = 'timer-readout';
    $time.textContent = '00.00.00';
    Object.assign($time.style, {
      position:'absolute', inset:'0',
      display:'flex', alignItems:'center', justifyContent:'center',
      color:'#fff', fontWeight:'900',
      fontSize:'clamp(16px, 2.2vw, 36px)',
      letterSpacing:'1.2px',
      textShadow:'0 4px 14px rgba(0,0,0,.55)',
      // push text a bit lower to visually center in the blue window
      transform:'translateY(6%)'
    });

    box.appendChild(img); box.appendChild($time);

    const controls = document.createElement('div');
    controls.className = 'timer-controls';
    Object.assign(controls.style, { display:'flex', gap:'14px', alignItems:'center', justifyContent:'center' });

    function btn(txt,bg){
      const b=document.createElement('button'); b.textContent=txt;
      Object.assign(b.style,{ width:'52px',height:'52px',borderRadius:'50%',border:'0',cursor:'pointer',
        color:'#fff',fontWeight:'900',background:bg,boxShadow:'0 6px 16px rgba(0,0,0,.35)',fontSize:'20px'});
      return b;
    }
    $play=btn('▶','#25b04b'); $pause=btn('⏸','#f0a500'); $reset=btn('↺','#d04545');
    controls.appendChild($play); controls.appendChild($pause); controls.appendChild($reset);

    $center.appendChild(box); $center.appendChild(controls); ov.appendChild($center); document.body.appendChild(ov);

    $play.addEventListener('click', start); $pause.addEventListener('click', pause); $reset.addEventListener('click', reset);
    return ov;
  }

  function computePosition(){
    ensureOverlay();
    let cx = innerWidth/2, cy = innerHeight/2;
    const setCenter=document.querySelector('.setb-center');
    if(setCenter){ const r=setCenter.getBoundingClientRect(); cx=r.left+r.width/2; cy=r.bottom+40; }
    else{
      const cards=document.querySelectorAll('.score-card');
      if(cards.length>=2){ const r1=cards[0].getBoundingClientRect(), r2=cards[1].getBoundingClientRect();
        cx=(r1.right+r2.left)/2; cy=Math.min(r1.top,r2.top)+Math.min(r1.height,r2.height)*0.65; }
    }
    const rect=$center.getBoundingClientRect();
    $center.style.left=(cx-(rect.width||380)/2)+'px';
    $center.style.top=cy+'px';
  }

  // Timer core
  function now(){ return performance.now(); }
  function render(){ let e=lsGet(LS.elapsed,0); if(lsGet(LS.running,false)){ e+= now()-lsGet(LS.lastStart,0); } $time.textContent=fmt(e); }
  function tick(){ render(); rafId=requestAnimationFrame(tick); }
  function start(){ if(lsGet(LS.running,false))return; lsSet(LS.running,true); lsSet(LS.lastStart, now()); if(!rafId) rafId=requestAnimationFrame(tick); }
  function pause(){ if(!lsGet(LS.running,false))return; const e=lsGet(LS.elapsed,0)+(now()-lsGet(LS.lastStart,0)); lsSet(LS.elapsed,e); lsSet(LS.running,false); lsSet(LS.lastStart,0); render(); if(rafId){cancelAnimationFrame(rafId); rafId=null;} }
  function reset(){ lsSet(LS.elapsed,0); lsSet(LS.running,false); lsSet(LS.lastStart,0); render(); if(rafId){cancelAnimationFrame(rafId); rafId=null;} }

  function boot(){
    ensureOverlay(); computePosition(); render();
    if(lsGet(LS.running,false) && !rafId) rafId=requestAnimationFrame(tick);
    addEventListener('resize', computePosition);
    setTimeout(()=>{ computePosition(); render(); },200);
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
