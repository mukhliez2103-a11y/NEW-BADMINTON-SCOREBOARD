
// dual_settings_addon.js — minimal, non-destructive
(function(){
  // 1) Find settings root (do not move it). Tag it as .settings-root
  var root = document.querySelector('aside') || document.querySelector('.settings') ||
             document.querySelector('.settings-content') || document.querySelector('.panel');
  if (!root) return;
  root.classList.add('settings-root');

  // 2) Mark brandable groups WITHOUT moving nodes
  function closestGroup(el){
    return el.closest('.group, .row, .setting-group, .setting-item') || el;
  }

  function markBrandableBySelector(sel){
    root.querySelectorAll(sel).forEach(function(el){
      closestGroup(el).classList.add('brandable-group');
    });
  }

  // Known selectors from your project; adjust/add automatically:
  [
    '#teamAName', '#teamBName', '#playerA1', '#playerA2', '#playerB1', '#playerB2',
    '.setting-teamA', '.setting-teamB', '.setting-playerA1', '.setting-playerA2', '.setting-playerB1', '.setting-playerB2',
    '[data-setting="teamAName"]','[data-setting="teamBName"]',
    '[data-setting="playerA1"]','[data-setting="playerA2"]','[data-setting="playerB1"]','[data-setting="playerB2"]',
    '#logoInput', '#logoUpload', '#logoFile', '#logoScale', '#logoSize', '#logoWidth', '#logoHeight',
    '#logoX', '#logoY', '#logoPosX', '#logoPosY',
    '.setting-logo', '.setting-logo-size', '.setting-logo-pos',
    '[data-setting="logo"]', '[data-setting="logoScale"]', '[data-setting="logoX"]', '[data-setting="logoY"]'
  ].forEach(markBrandableBySelector);

  // Heuristic fallback: search by id/name/placeholder/label text contains team|player|logo (case-insensitive)
  function markHeuristic(){
    var inputs = root.querySelectorAll('input, textarea, select, [contenteditable="true"]');
    inputs.forEach(function(el){
      var id = (el.id||'').toLowerCase();
      var nm = (el.name||'').toLowerCase();
      var ph = (el.placeholder||'').toLowerCase();
      var txt = '';
      var lab = el.closest('.group, .row, .setting-group, .setting-item');
      if (lab) {
        var labelEl = lab.querySelector('label, .label, .title, .heading');
        if (labelEl) txt = (labelEl.textContent||'').toLowerCase();
      }
      if (/(team|player|logo)/.test(id+nm+ph+txt)) {
        closestGroup(el).classList.add('brandable-group');
      }
    });
  }
  markHeuristic();

  // 3) Create two FAB buttons bottom-right (only add once)
  if (!document.querySelector('.fab-settings')) {
    var fab = document.createElement('div');
    fab.className = 'fab-settings';
    fab.innerHTML = '\
      <button class="fab-btn" id="fabScore">⚙️ Scoreboard</button>\n\
      <button class="fab-btn" id="fabBrand">🎨 Branding</button>';
    document.body.appendChild(fab);
  }

  // 4) Try to open the existing settings panel using its original toggle if any
  function openOriginalSettings(){
    var toggles = document.querySelectorAll('.settings-toggle, #settingsToggle, [data-action="settings"], button[aria-controls*="settings"]');
    for (var i=0;i<toggles.length;i++){
      try { toggles[i].click(); return; } catch(e){}
    }
    // If no toggle, try to ensure root is visible (best-effort; non-destructive)
    root.style.display = '';
    root.hidden = false;
  }

  function ensureVisible(){
    // Some UIs hide by class .hidden or inline style; we just best-effort unhide the root
    root.classList.remove('hidden');
    root.style.display = root.style.display === 'none' ? '' : root.style.display;
  }

  var scoreBtn = document.getElementById('fabScore');
  var brandBtn = document.getElementById('fabBrand');

  function openScore(){
    document.documentElement.classList.remove('branding-mode');
    openOriginalSettings();
    ensureVisible();
    try { localStorage.setItem('lastSettingsMode','score'); } catch(e){}
  }
  function openBrand(){
    document.documentElement.classList.add('branding-mode');
    openOriginalSettings();
    ensureVisible();
    try { localStorage.setItem('lastSettingsMode','branding'); } catch(e){}
  }

  scoreBtn && scoreBtn.addEventListener('click', openScore);
  brandBtn && brandBtn.addEventListener('click', openBrand);

  // Restore last mode (does not open panel automatically)
  try {
    var last = localStorage.getItem('lastSettingsMode');
    if (last === 'branding') document.documentElement.classList.add('branding-mode');
  } catch(e){}
})();
