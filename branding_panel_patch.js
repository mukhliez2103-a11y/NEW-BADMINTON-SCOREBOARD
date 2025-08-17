// branding_panel_patch.js — tag sections to Branding panel (non-destructive)
// Load this AFTER your existing script.js (dual settings block).
(function(){
  if (window.__brandingPanelPatchLoaded) return;
  window.__brandingPanelPatchLoaded = true;

  // Find existing settings root (same logic as before)
  var root = document.querySelector('#settingsPanel') ||
             document.querySelector('aside') ||
             document.querySelector('.settings') ||
             document.querySelector('.settings-content') ||
             document.querySelector('.panel');
  if (!root) return;
  root.classList.add('settings-root');

  // Helper: find the nearest group wrapper for a node
  function groupOf(el){
    if (!el) return null;
    var g = el.closest && el.closest('.group, .row, .setting-group, .setting-item');
    return g || el.parentElement || el;
  }

  // 1) Tag by section header text (supports Indonesian labels)
  var sectionNames = ['Judul', 'Subjudul', 'Team & Player', 'Logo'];
  // Look for common heading elements inside settings groups
  var headings = root.querySelectorAll('h1,h2,h3,h4,h5,.title,.heading,.group-title,label,strong,b');
  headings.forEach(function(h){
    var t = (h.textContent || '').trim().toLowerCase();
    if (!t) return;
    for (var i=0;i<sectionNames.length;i++){
      var key = sectionNames[i].toLowerCase();
      if (t === key || t.indexOf(key) !== -1) {
        var grp = groupOf(h);
        if (grp) grp.classList.add('brandable-group');
        break;
      }
    }
  });

  // 2) Extra: tag inputs we know live inside those sections (if IDs exist)
  var extraSelectors = [
    // Title / Subtitle text, size, color sliders & inputs (examples)
    '#inpTitle', '#inpSubtitle', '#titleSize', '#subtitleSize', '#titleColor', '#subtitleColor',
    // Team & Player text fields & color/position sliders from your UI
    '#inpTeamA', '#inpPlayersA', '#inpTeamB', '#inpPlayersB',
    '#inpTeamColor', '#inpPlayerColor', '#inpTeamTop', '#inpPlayerTop',
    // Logo controls (left/right files & size slider)
    '#inpLogoLeft', '#inpLogoRight', '#inpLogoSize'
  ];

  extraSelectors.forEach(function(sel){
    root.querySelectorAll(sel).forEach(function(el){
      var grp = groupOf(el);
      if (grp) grp.classList.add('brandable-group');
    });
  });
})();
