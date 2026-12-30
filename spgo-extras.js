/* ==========================================================================================================
   spgo-extras.js  -  SPGo SHARED LOADER   (repo Go5.SHARED)
   Every app and the launcher load THIS ONE FILE, as before. It loads the small modules below, in this order,
   from the same folder. To change something, open only the module that owns it (spgo-<name>.js, the top
   comment of each module says what it owns). Adding a module = one new name in the list below.
   ========================================================================================================== */
(function () {
  var MODULES = ['txt', 'kit', 'small', 'nav', 'splash', 'footer', 'datepicker', 'menu', 'prefs', 'terms', 'text',
                 'screenshot', 'header', 'random', 'imgcache', 'pillars'];
  var cs = document.currentScript, src = cs && cs.src ? cs.src : '';
  var base = src.replace(/[^\/]*(\?.*)?$/, '');
  var q = (src.match(/\?.*$/) || [''])[0];
  function url(n) { return base + 'spgo-' + n + '.js' + q; }
  if (document.readyState === 'loading') {
    // still parsing: write the tags in place so they run in order, before the app's own script, exactly like one file
    for (var i = 0; i < MODULES.length; i++) document.write('<script src="' + url(MODULES[i]) + '"><\/script>');
  } else {
    var k = 0;
    (function next() {
      if (k >= MODULES.length) return;
      var s = document.createElement('script'); s.src = url(MODULES[k++]); s.onload = next; s.onerror = next;
      document.head.appendChild(s);
    })();
  }
})();
