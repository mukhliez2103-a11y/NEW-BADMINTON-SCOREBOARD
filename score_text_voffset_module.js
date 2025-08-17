// score_text_voffset_module.js — minimal, safe addon
(function(){
  const LS_KEY = 'scoreTextVOffset';
  function read() {
    try { return parseInt(localStorage.getItem(LS_KEY) || '0', 10) || 0; } catch(e){ return 0; }
  }
  function write(val) {
    try { localStorage.setItem(LS_KEY, String(val)); } catch(e){}
    if (window.state) { window.state.scoreTextVOffset = val; }
  }
  function apply(val){
    document.querySelectorAll('.score').forEach(el=>{
      el.style.position = 'relative';
      el.style.top = (val||0) + 'px';
    });
  }
  function injectControl(){
    if (document.getElementById('inpScoreTextVOffset')) return;
    const panel = document.querySelector('aside') || document.querySelector('.panel');
    const target = panel && (panel.querySelector('.content') || panel);
    if (!target) return;
    const val = read();
    const wrap = document.createElement('div');
    wrap.className = 'group';
    wrap.innerHTML = [
      '<label>Score Text</label>',
      '<div class="row">',
      '  <label>Score Text Vertical Offset (px)</label>',
      '  <input id="inpScoreTextVOffset" type="range" min="-500" max="500" value="'+val+'">',
      '  <span id="lblScoreTextVOffset">'+val+'px</span>',
      '</div>'
    ].join('');
    target.appendChild(wrap);
    const inp = wrap.querySelector('#inpScoreTextVOffset');
    const lbl = wrap.querySelector('#lblScoreTextVOffset');
    inp.addEventListener('input', function(){
      const v = parseInt(this.value, 10) || 0;
      lbl.textContent = v + 'px';
      write(v);
      apply(v);
      if (typeof window.saveToLS === 'function') try{ window.saveToLS(); }catch(e){}
    });
  }
  function boot(){
    const v = (window.state && typeof window.state.scoreTextVOffset==='number') ? window.state.scoreTextVOffset : read();
    apply(v);
    injectControl();
    // re-apply after async layout
    setTimeout(()=>apply(v), 150);
  }
  document.addEventListener('DOMContentLoaded', boot);
})(); 
