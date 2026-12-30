/* ==========================================================================================================
   spgo-nav.js  -  SPGo SHARED MODULE   (repo Go5.SHARED; loaded by spgo-extras.js, never by an app)
   WHAT IT IS : navigation rules: installed app restarts from the splash, and the back-button floor (SPGo.homeGuard).
   ORDER      : after kit   (the list and the order are in spgo-extras.js)
   TO CHANGE  : this file.
   NOTE       : the names this module lends to other modules and borrows from them are listed right below. Nothing else is shared.
   ========================================================================================================== */
(function () {
  'use strict';
  window.SPGo = window.SPGo || {};
  var KIT = (window.SPGo.__k = window.SPGo.__k || {});     // the private bag where modules lend each other a few names
  // ── borrowed from other modules ──
  function isApp() { return KIT.isApp.apply(this, arguments); }
  var RESUME_MS = KIT.RESUME_MS;

  // ── 2. Installed app: every reopen starts again from the splash / login ──
  var hiddenAt = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && isApp() && Date.now() - hiddenAt > RESUME_MS) location.reload();
    hiddenAt = 0;
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted && isApp()) location.reload(); });

  // ── 11. Back-button floor (system for EVERY app) ──
  // Launched INSIDE SPGo (from the launcher Go5, or with ?from= / ?resume=)  -> the back button may leave the app (back to SPGo / the app that opened it).
  // Launched on its own (installed app, bookmark, typed address)           -> the app's own home is the LAST back destination: back never leaves it.
  // In both cases back never returns to a splash / login / verify screen once you are in the app.
  // Use in an app, right after its goTo / popstate code:   SPGo.homeGuard({ home: 'screen-xxx-home' })
  // and the app's own popstate handler must start with:    if (e.state && e.state.spgoGuard) return;
  window.SPGo.launchedInside = function () {
    if (/[?&](from|resume)=/.test(location.search)) return true;
    if (document.referrer) {
      try { var u = new URL(document.referrer); if (u.origin === location.origin && /^\/Go5\/(index\.html)?$/.test(u.pathname)) return true; } catch (e) {}
    }
    return false;
  };
  // This listener is registered when spgo-extras.js loads, i.e. BEFORE the app's own popstate handler, so it sees the screen that was showing before the back press.
  var guardCfg = null;
  window.addEventListener('popstate', function (e) {
    if (!guardCfg) return;
    var sc = e.state && e.state.spgoScreen, active = (document.querySelector('.screen.active') || {}).id;
    var bounce = sc && sc !== guardCfg.home && /-(splash|login|verify)$/.test(sc);      // never go back to splash / login
    if (guardCfg.inside && (bounce || (sc && sc === active))) {                        // inside SPGo: skip entries that change nothing, keep going back (to SPGo)
      e.stopImmediatePropagation(); history.back(); return;
    }
    if (bounce) {                                                                      // on its own: land on home instead
      e.stopImmediatePropagation();
      try { history.replaceState({ spgoScreen: guardCfg.home }, '', guardCfg.cur()); } catch (x) {}
      if (typeof window.goTo === 'function') window.goTo(guardCfg.home, true);
    }
  }, true);
  window.SPGo.homeGuard = function (opts) {
    var cur = function () { return location.pathname + location.search + location.hash; };
    var base = { spgoScreen: opts.home, spgoBase: 1 };
    var inside = window.SPGo.launchedInside();
    guardCfg = { home: opts.home, inside: inside, cur: cur }; KIT.guardCfg = guardCfg;
    if (inside) return false;
    try {
      history.replaceState({ spgoGuard: 1 }, '', cur());
      history.pushState(base, '', cur());
    } catch (e) { return false; }
    window.addEventListener('popstate', function (e) {
      if (e.state && e.state.spgoGuard) { try { history.pushState(base, '', cur()); } catch (x) {} }
    });
    return true;
  };
})();
