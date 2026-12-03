/* ============================================================
   spgo-extras.js — shared by all SPGo apps (lives in Go5.SHARED, next to spgo-core.js/css)
   Self-contained: nothing to add to the pages except the <script> tag. Looks come from spgo-core.css.
   1. Floating "more below" arrow   (automatic on every page that is longer than the screen)
   2. Installed app: back to the splash / login every time the app is reopened
   3. SPGo.splash(): random splash image from a txt file (+ dimmed copy behind inner screens)
   ============================================================ */
(function () {
  'use strict';

  var RESUME_MS = 3000;     // installed app: reopening after more than 3 seconds away restarts the app
  var PAN_THRESHOLD = 0.2;  // splash: the screen must hide more than 20% of the image before it pans
  var PAN_SPEED = 29;       // splash: panning speed in pixels per second

  function isApp() {
    return !!((window.matchMedia && window.matchMedia('(display-mode: fullscreen), (display-mode: standalone), (display-mode: minimal-ui)').matches) || navigator.standalone);
  }

  // ── 1. Floating arrow (look: .sp-more in spgo-core.css) ──
  function initArrow() {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'sp-more'; b.setAttribute('aria-label', 'Scroll down');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 6 5 5 5-5"/><path d="m7 13 5 5 5-5"/></svg>';
    b.addEventListener('click', function () { window.scrollBy({ top: Math.round(window.innerHeight * 0.7), behavior: 'smooth' }); });
    document.body.appendChild(b);
    function update() {
      var left = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      b.style.display = left > 60 ? 'flex' : 'none';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    setInterval(update, 700);
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initArrow); else initArrow();

  // ── 2. Installed app: every reopen starts again from the splash / login ──
  var hiddenAt = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && isApp() && Date.now() - hiddenAt > RESUME_MS) location.reload();
    hiddenAt = 0;
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted && isApp()) location.reload(); });

  // ── 3. Splash pool ──
  // SPGo.splash({ list: 'splashes.txt', fallback: ['https://…'], key: 'gyo_last_splash', splash: 'element-id' })
  //   - list: txt file next to the page, one direct image link per line (# = comment)
  //   - splash: id of the splash background element (class "sp-splash-bg"); it pans if the image is wider / taller than the screen
  //   - every element with class "sp-page-bg" (behind inner screens) gets the same image
  function clean(u) { return String(u).trim().replace(/[^\x21-\x7E]/g, function (c) { return encodeURIComponent(c); }); }

  window.SPGo = window.SPGo || {};
  window.SPGo.splash = function (opt) {
    var url = null, size = null, lastVw = 0, resizeT = null;

    function loadList() {
      return fetch(opt.list, { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.text() : ''; })
        .catch(function () { return ''; })
        .then(function (txt) {
          var list = txt.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return l && l.charAt(0) !== '#'; });
          return list.length ? list : (opt.fallback || []).slice();
        });
    }
    function pickOrder(list) {
      var last = '';
      try { last = localStorage.getItem(opt.key) || ''; } catch (e) {}
      var pool = list.filter(function (u) { return u !== last; });      // not the same image twice in a row
      var arr = (pool.length ? pool : list).slice();
      for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
      return arr;
    }
    function tryImage(order, idx) {
      if (idx >= order.length) return;                                   // none could load: the plain dark background stays
      var u = clean(order[idx]), img = new Image();
      img.onload = function () {
        url = u; size = { w: img.naturalWidth, h: img.naturalHeight };
        try { localStorage.setItem(opt.key, order[idx]); } catch (e) {}
        apply();
      };
      img.onerror = function () { tryImage(order, idx + 1); };
      img.src = u;
    }
    function apply() {
      if (!url || !size) return;
      var bg = document.getElementById(opt.splash);
      var pages = document.querySelectorAll('.sp-page-bg');
      for (var k = 0; k < pages.length; k++) pages[k].style.backgroundImage = 'url("' + url + '")';
      if (!bg) return;
      var vw = window.innerWidth, vh = window.innerHeight;
      var scale = Math.max(vw / size.w, vh / size.h);                    // "cover" fit
      var rw = size.w * scale, rh = size.h * scale;
      var cropX = (rw - vw) / rw, cropY = (rh - vh) / rh;                // share of the image hidden by the screen
      lastVw = vw;
      bg.classList.remove('sp-pan');
      bg.style.backgroundImage = 'url("' + url + '")';
      var from = '50% 50%', to = null, dist = 0;
      if (cropX > PAN_THRESHOLD && cropX >= cropY) { from = '0% 50%'; to = '100% 50%'; dist = rw - vw; }   // wide: left → right
      else if (cropY > PAN_THRESHOLD)              { from = '50% 0%'; to = '50% 100%'; dist = rh - vh; }   // tall: top → down
      bg.style.backgroundPosition = from;
      if (to) {
        bg.style.setProperty('--sp-pos-from', from);
        bg.style.setProperty('--sp-pos-to', to);
        bg.style.setProperty('--sp-pan-dur', Math.max(8, Math.min(90, dist / PAN_SPEED)).toFixed(1) + 's');
        void bg.offsetWidth;                                             // restart the animation
        bg.classList.add('sp-pan');
      }
      bg.classList.add('sp-ready');
    }
    window.addEventListener('resize', function () {                      // rotated / resized (ignore phone address-bar height changes)
      clearTimeout(resizeT);
      resizeT = setTimeout(function () { if (Math.abs(window.innerWidth - lastVw) > 40) apply(); }, 300);
    });
    loadList().then(function (list) { tryImage(pickOrder(list), 0); });
  };
})();
