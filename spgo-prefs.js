/* ==========================================================================================================
   spgo-prefs.js  -  SPGo SHARED MODULE   (repo Go5.SHARED; loaded by spgo-extras.js, never by an app)
   WHAT IT IS : personal settings (SPGo.pref / SPGo.setPref), ghost hints, the session refresh.
   ORDER      : after kit, menu   (the list and the order are in spgo-extras.js)
   TO CHANGE  : this file.
   NOTE       : the names this module lends to other modules and borrows from them are listed right below. Nothing else is shared.
   ========================================================================================================== */
(function () {
  'use strict';
  window.SPGo = window.SPGo || {};
  var KIT = (window.SPGo.__k = window.SPGo.__k || {});     // the private bag where modules lend each other a few names
  // ── borrowed from other modules ──
  function uiLoad() { return KIT.uiLoad.apply(this, arguments); }
  function mkEl() { return KIT.mkEl.apply(this, arguments); }
  function say() { return KIT.say.apply(this, arguments); }
  function appLogoClone() { return KIT.appLogoClone.apply(this, arguments); }
  var ICON_SYNC = KIT.ICON_SYNC;
  function lastUpdated() { return KIT.lastUpdated.apply(this, arguments); }
  function keycapWatch() { return KIT.keycapWatch.apply(this, arguments); }
  function initRail() { return KIT.initRail.apply(this, arguments); }
  // ── lent to other modules ──
  KIT.profileMenu = profileMenu;

  // ── Ghost hint: a see-through instruction floating on the screen (no box). ✕ closes it; "Don't show again" is remembered on this device only (clearing the browser data brings it back). ──
  //   SPGo.ghostHint({ id: 'structure', key: 'ghost.structure', bottom: '260px' })
  window.SPGo.ghostHint = function (o) {
    var lk = 'spgo_ghost_' + o.id;
    try { if (localStorage.getItem(lk) === '1') return; } catch (e) {}
    uiLoad().then(function () {
      var g = mkEl('div', 'sp-ghost'); if (o.bottom) g.style.bottom = o.bottom;
      var card = mkEl('div', 'sp-pop-card light-box sp-info-card'); g.appendChild(card);       // the standard info-box look, but it does not block the screen
      card.appendChild(mkEl('span', 'sp-info-i', '\u2139\uFE0F'));
      var x = mkEl('button', 'sp-pop-x', '\u2715'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); card.appendChild(x);
      var first = true; String(say(o.key)).split('\n').forEach(function (p) { if (!p) return; if (!first) card.appendChild(mkEl('div', 'sp-info-sep')); first = false; card.appendChild(mkEl('div', 'sp-info-text', p)); });
      var row = mkEl('label', 'sp-ghost-dont'), cb = document.createElement('input'); cb.type = 'checkbox'; row.appendChild(cb); row.appendChild(document.createTextNode(' ' + say('ghost.dont'))); card.appendChild(row);
      var lg = appLogoClone('sp-info-logo'); if (lg) { card.appendChild(lg); card.classList.add('has-logo'); }
      x.onclick = function () { if (cb.checked) { try { localStorage.setItem(lk, '1'); } catch (e) {} } if (g.parentNode) g.parentNode.removeChild(g); };
      document.body.appendChild(g);
    });
  };
  // plain pop-up with a ✕ (menus)
  function menuPop(title, build) {
    var pop = mkEl('div', 'sp-pop'), card = mkEl('div', 'sp-pop-card light-box'); pop.appendChild(card);
    pop.style.zIndex = '99998';
    function close() { if (pop.parentNode) pop.parentNode.removeChild(pop); }
    var x = mkEl('button', 'sp-pop-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = close; card.appendChild(x);
    card.appendChild(mkEl('div', 'sp-pop-title', title));
    var row = mkEl('div', 'sp-pop-choices'); card.appendChild(row);
    build(row, close);
    pop.addEventListener('click', function (e) { if (e.target === pop) close(); });
    document.body.appendChild(pop); pop.style.display = 'flex'; return close;
  }
  // ── PERSONAL SETTINGS: SPGo.pref(key) / SPGo.setPref(key, value). Kept on this device AND on the server under the person's e-mail (GAS action prefSet / prefGet, Preferences.gs), so clearing the browser's memory does not lose them: they come back a moment after the next log in. ──
  var PREF_DEFAULTS = { shotFormat: 'png' };
  window.SPGo.pref = function (k) { try { var v = localStorage.getItem('sp_pref_' + k); if (v) return v; } catch (e) {} return PREF_DEFAULTS[k]; };
  function prefEmail() { try { var u = JSON.parse(localStorage.getItem('go_saved_user') || 'null'); return (u && u.email) ? String(u.email).trim().toLowerCase() : ''; } catch (e) { return ''; } }
  function prefGas(params) {
    return new Promise(function (resolve) {
      if (typeof GAS_URL === 'undefined' && !window.GAS_URL) { resolve(null); return; }
      var cb = 'prefCB_' + Date.now() + '_' + Math.floor(Math.random() * 9999), sc = document.createElement('script');
      var t = setTimeout(function () { clean(); resolve(null); }, 15000);
      function clean() { clearTimeout(t); try { delete window[cb]; } catch (e) { window[cb] = undefined; } if (sc.parentNode) sc.parentNode.removeChild(sc); }
      window[cb] = function (d) { clean(); resolve(d); }; sc.onerror = function () { clean(); resolve(null); };
      document.head.appendChild(sc); sc.src = (typeof GAS_URL !== 'undefined' ? GAS_URL : window.GAS_URL) + '?' + params + '&callback=' + cb;
    });
  }
  window.SPGo.setPref = function (k, v) {
    try { localStorage.setItem('sp_pref_' + k, v); } catch (e) {}
    var em = prefEmail(); if (em) prefGas('action=prefSet&email=' + encodeURIComponent(em) + '&key=' + encodeURIComponent(k) + '&value=' + encodeURIComponent(v));
  };
  var prefSynced = '';
  function prefSync() {
    var em = prefEmail(); if (!em || prefSynced === em) return; prefSynced = em;
    Object.keys(PREF_DEFAULTS).forEach(function (k) {
      prefGas('action=prefGet&email=' + encodeURIComponent(em) + '&key=' + encodeURIComponent(k)).then(function (d) {
        if (d && d.value) { try { localStorage.setItem('sp_pref_' + k, d.value); } catch (e) {} }
      });
    });
  }
  setInterval(prefSync, 3000); setTimeout(prefSync, 1500);        // once per login on this device
  // the menu that opens when the profile picture is pressed:  Profile 📝 · Settings ⚙️ · Log out   (built here for every app from the app's own #logout-popup)
  function profileMenu() {
    var lp = document.getElementById('logout-popup'); if (!lp || lp.getAttribute('data-sp-menu')) return;
    var pics = [], out = null;
    Array.prototype.forEach.call(lp.querySelectorAll('button'), function (b) {
      var oc = b.getAttribute('onclick') || '';
      if (/showProfilePicUploader|useDefaultProfilePic/.test(oc)) pics.push({ text: b.textContent.trim(), fn: /showProfilePicUploader/.test(oc) ? 'showProfilePicUploader' : 'useDefaultProfilePic' });
      else if (/doLogout/.test(oc)) out = b;
    });
    if (!pics.length) return;
    lp.setAttribute('data-sp-menu', '1');
    Array.prototype.forEach.call(lp.querySelectorAll('button'), function (b) { if (b !== out) b.parentNode.removeChild(b); });
    function item(key, fn) {
      var b = mkEl('button', 'btn-blue sp-menu-item', say(key)); b.type = 'button';
      b.onclick = function (e) { e.stopPropagation(); lp.style.display = 'none'; fn(); };
      lp.insertBefore(b, out); return b;
    }
    var bp = item('menu.profile', function () {
      menuPop(say('profile.title'), function (row, close) {
        pics.forEach(function (c) { var b = mkEl('button', 'sp-btn', c.text); b.type = 'button'; b.onclick = function () { close(); if (typeof window[c.fn] === 'function') window[c.fn](); }; row.appendChild(b); });
      });
    });
    var bs = item('menu.settings', function () {
      menuPop(say('settings.title'), function (row) {
        var line = mkEl('div', 'sp-set-line');
        var rb = mkEl('button', 'sp-btn sp-set-refresh'); rb.type = 'button'; rb.innerHTML = '<span class="sp-set-ico">' + ICON_SYNC + '</span>'; rb.appendChild(mkEl('span', '', say('settings.refresh')));
        rb.onclick = function () { rb.classList.add('spin'); window.SPGo.refreshTxt(); };
        var ib = mkEl('button', 'sp-set-info', 'ℹ️'); ib.type = 'button'; ib.setAttribute('aria-label', 'About this'); ib.onclick = function () { window.SPGo.infoKey('settings.info'); };
        line.appendChild(rb); line.appendChild(ib); row.appendChild(line);
        var vline = mkEl('div', 'sp-set-line');      // same layout as the line above: a button + an info icon, so both bars are the same width
        var vb = mkEl('button', 'sp-btn sp-set-refresh sp-set-version', say('settings.version')); vb.type = 'button';
        vb.onclick = function () { window.SPGo.info({ title: say('version.title'), text: lastUpdated() || say('version.none') }); };
        var vi = mkEl('button', 'sp-set-info', 'ℹ️'); vi.type = 'button'; vi.setAttribute('aria-label', 'About this'); vi.onclick = function () { window.SPGo.infoKey('version.info'); };
        vline.appendChild(vb); vline.appendChild(vi); row.appendChild(vline);
        var pline = mkEl('div', 'sp-set-line');                   // SAVED PICTURES: same layout as the two lines above (a button + an info icon); the button opens the check list
        var pb = mkEl('button', 'sp-btn sp-set-refresh', say('settings.pic')); pb.type = 'button';
        pb.onclick = function () {
          menuPop(say('settings.pic'), function (prow) {
            [['png', 'PNG', 'settings.pic.png.info'], ['jpg75', 'JPEG 75%', 'settings.pic.jpg.info']].forEach(function (o) {
              var ln = mkEl('div', 'sp-set-line');
              var ob = mkEl('button', 'sp-btn sp-set-refresh sp-set-check'); ob.type = 'button'; ob.setAttribute('data-f', o[0]);
              ob.textContent = (window.SPGo.pref('shotFormat') === o[0] ? '☑  ' : '☐  ') + o[1];
              ob.onclick = function () {
                window.SPGo.setPref('shotFormat', o[0]);
                prow.querySelectorAll('.sp-set-check').forEach(function (x) { x.textContent = (x.getAttribute('data-f') === o[0] ? '☑  ' : '☐  ') + (x.getAttribute('data-f') === 'png' ? 'PNG' : 'JPEG 75%'); });
              };
              var oi = mkEl('button', 'sp-set-info', 'ℹ️'); oi.type = 'button'; oi.setAttribute('aria-label', 'About this'); oi.onclick = function () { window.SPGo.infoKey(o[2]); };
              ln.appendChild(ob); ln.appendChild(oi); prow.appendChild(ln);
            });
          });
        };
        var pi = mkEl('button', 'sp-set-info', 'ℹ️'); pi.type = 'button'; pi.setAttribute('aria-label', 'About this'); pi.onclick = function () { window.SPGo.infoKey('settings.pic.info'); };
        pline.appendChild(pb); pline.appendChild(pi); row.appendChild(pline); prefSynced = ''; prefSync();
      });
    });
    uiLoad().then(function () { bp.textContent = say('menu.profile'); bs.textContent = say('menu.settings'); });
  }

  // ── SESSION REFRESH (every app, one place): an app restores the saved login from the device without asking the server, so a changed ID code / name / tier in the
  //    Contacts sheet would stay stale for up to 30 days. Once per page load, in the background, the server is asked again and the saved login, the page's
  //    variables and the profile corner (ID code + picture) are brought up to date. Nothing happens for a guest, a signed-out page or when the server cannot be reached. ──
  function sessionRefresh() {
    try {
      var s = JSON.parse(localStorage.getItem('go_saved_user') || 'null');
      if (!s || !s.email || typeof gasJsonp !== 'function' || typeof currentUser === 'undefined' || !currentUser || (typeof isGuest !== 'undefined' && isGuest)) return;
      gasJsonp('action=validateEmail&email=' + encodeURIComponent(s.email), function (d) {
        if (!d || !d.valid) return;
        var id = d.idCode || s.email, nm = d.name || id, tier = d.tier || 0;
        var idChanged = id !== currentUser, tierChanged = tier !== currentTier;
        try { localStorage.setItem('go_saved_user', JSON.stringify({ user: id, name: nm, fs: d.fsSubscriber === true, portal: d.hasPortal === true, hasBara: d.hasBara === true, tier: tier, email: s.email, savedAt: Date.now() })); } catch (e) {}
        currentUser = id; currentUserName = nm; currentTier = tier;
        if (typeof currentFsSubscriber !== 'undefined') currentFsSubscriber = d.fsSubscriber === true;
        if (typeof currentHasPortal !== 'undefined') currentHasPortal = d.hasPortal === true;
        if (typeof currentHasBara !== 'undefined') currentHasBara = d.hasBara === true;
        if (idChanged && typeof cachedProfilePicDataUri !== 'undefined') { cachedProfilePicDataUri = null; cachedProfilePicIsPersonal = false; }
        if (idChanged || tierChanged) {
          if (typeof updateProfileCorner === 'function') updateProfileCorner();
          if (tierChanged && typeof applyTierGating === 'function') applyTierGating();
        }
      }, null);
    } catch (e) {}
  }
  window.SPGo.sessionRefresh = sessionRefresh;
  function initAll() { keycapWatch(); initRail(); window.SPGo.header(); window.SPGo.applyLinks(document); setTimeout(sessionRefresh, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll); else initAll();

})();
