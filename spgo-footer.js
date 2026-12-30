/* ==========================================================================================================
   spgo-footer.js  -  SPGo SHARED MODULE   (repo Go5.SHARED; loaded by spgo-extras.js, never by an app)
   WHAT IT IS : SPGo.footer(): the shared footer (visits, credit, Last Updated).
   ORDER      : after kit, nav   (the list and the order are in spgo-extras.js)
   TO CHANGE  : texts -> footer.txt; behaviour -> this file.
   NOTE       : the names this module lends to other modules and borrows from them are listed right below. Nothing else is shared.
   ========================================================================================================== */
(function () {
  'use strict';
  window.SPGo = window.SPGo || {};
  var KIT = (window.SPGo.__k = window.SPGo.__k || {});     // the private bag where modules lend each other a few names
  // ── borrowed from other modules ──
  function readTxt() { return KIT.readTxt.apply(this, arguments); }
  function clean() { return KIT.clean.apply(this, arguments); }
  var CFG = KIT.CFG;
  function say() { return KIT.say.apply(this, arguments); }
  // ── lent to other modules ──
  KIT.lastUpdated = lastUpdated;

  // ── 5. Footer: every  <div class="sp-footer" data-stat="visits_kami">  is filled in ──
  var countP = null;
  // data-count="read": the page already counts its own visit, the footer only reads the number. Otherwise the footer counts the visit.
  function visitCount(stat, mode) {
    if (!countP) countP = new Promise(function (res) {
      if (!stat || typeof window.gasJsonp !== 'function') { res(null); return; }
      if (mode === 'read') {
        window.gasJsonp('action=stats&stat=' + encodeURIComponent(stat), function (d) { res(d && d.value !== undefined ? d.value : null); }, function () { res(null); }, 15000);
      } else {
        window.gasJsonp('action=ping&stat=' + encodeURIComponent(stat), function (d) { res(d && d.count !== undefined ? d.count : null); }, function () { res(null); }, 15000);
      }
    });
    return countP;
  }
  function lastUpdated() {
    var d = new Date(document.lastModified);
    if (isNaN(d)) return '';
    var m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()];
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    return 'Last Updated: ' + m + ' ' + d.getDate() + ', ' + d.getFullYear() + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  }
  // FULL footer (visits · divider · logo · credit · copyright · last updated) = HOME pages only. COMPACT footer (logo + "SPGo") = every working page.
  // The logo (both) opens SPGo (the launcher). Splash screens have NO footer (the credit line of the picture sits there instead).
  window.SPGo.footer = function () {
    var foots = document.querySelectorAll('.sp-footer');
    if (!foots.length) return Promise.resolve();
    return Promise.all([window.SPGo.config(), readTxt('/Go5.SHARED/footer-logos.txt'), window.SPGo.uiLoad()]).then(function (r) {
      var pool = r[1].split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return l && l.charAt(0) !== '#'; });
      var logo = pool.length ? clean(pool[Math.floor(Math.random() * pool.length)]) : '';     // one random logo per page load
      var label = CFG['visits-label'] || 'Visits';
      var credit = CFG.credit || 'Developed by Claude · Conceived & directed by SPGo';
      var copy = CFG.copy || '© 2026 · SPGo · All rights reserved';
      var upd = lastUpdated(), homeUrl = say('footer.home-url') || '/Go5/', counted = false;
      for (var i = 0; i < foots.length; i++) {
        var f = foots[i], stat = f.getAttribute('data-stat') || '', sc = f.closest ? f.closest('.screen') : null;
        f.innerHTML = '';
        if (sc && /-splash$/.test(sc.id)) { f.style.display = 'none'; continue; }                       // never on a splash screen
        // ONE RULE: the first (home) screen has the full footer, every other screen the short one (logo + SPGo). data-footer="full" / "compact" overrides it.
        var fa = f.getAttribute('data-footer'), full;
        if (fa === 'full' || fa === 'compact') full = fa === 'full';
        else {
          var homeId = KIT.guardCfg && KIT.guardCfg.home ? KIT.guardCfg.home : '';
          if (!homeId) { var first = Array.prototype.filter.call(document.querySelectorAll('.screen'), function (x) { return !/-(splash|login|verify)$/.test(x.id) && x.querySelector('.sp-footer'); })[0]; homeId = first ? first.id : ''; }
          full = !!(sc && sc.id === homeId);
        }
        f.classList.toggle('sp-footer--full', full); f.classList.toggle('sp-footer--compact', !full);
        var add = function (cls, txt) { var d = document.createElement('div'); d.className = cls; d.textContent = txt; f.appendChild(d); return d; };
        var logoEl = function (cls) { if (!logo) return; var im = document.createElement('img'); im.className = cls; im.alt = 'SPGo'; im.src = logo; im.setAttribute('role', 'link'); im.onerror = function () { this.style.display = 'none'; }; im.onclick = function () { location.href = homeUrl; }; f.appendChild(im); };
        if (!full) {
          logoEl('sp-footer-logo sp-footer-logo--compact'); add('sp-footer-compact-label', say('footer.compact.label') || 'SPGo');
          if (stat && !counted) { counted = true; visitCount(stat, f.getAttribute('data-count') || ''); }       // the visit is counted even if the page shows no number
          continue;
        }
        var cnt = add('sp-footer-count', stat ? label + ': —' : '');
        if (!stat) cnt.style.display = 'none';
        add('sp-footer-divider', '');
        logoEl('sp-footer-logo');
        add('sp-footer-credit', credit);
        add('sp-footer-copy', copy);
        if (upd) add('sp-footer-updated', upd);
        counted = true;
        (function (el, s, mode) { visitCount(s, mode).then(function (n) { if (n !== null) el.textContent = label + ': ' + Number(n).toLocaleString(); }); })(cnt, stat, f.getAttribute('data-count') || '');
      }
    });
  };


})();
