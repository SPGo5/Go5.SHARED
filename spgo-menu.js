/* ==========================================================================================================
   spgo-menu.js  -  SPGo SHARED MODULE   (repo Go5.SHARED; loaded by spgo-extras.js, never by an app)
   WHAT IT IS : the RIGHT-HAND MENU: exit, profile, camera, reload, full-screen; the app trail at the top; tooltips on icon-only buttons.
   ORDER      : after kit, nav, datepicker   (the list and the order are in spgo-extras.js)
   TO CHANGE  : looks -> spgo-core.css; behaviour -> this file.
   PHONE MENU : on a phone (touch screen) or a window up to 480 px wide, <html> gets the class sp-compact: ONLY the profile picture shows top right (the exit slot);
                the ID / tier, Screenshot and Exit move INTO the menu that opens when the picture is pressed. On a computer with a mouse nothing changes. Looks: spgo-core.css (html.sp-compact).
                Where there is no profile picture (login page) the red ✕ Exit stays in its place.
   USED BY    : every app (spgo-extras.js).   IF DELETED: no right-hand menu, no exit button, no tooltips, no app trail.
   NOTE       : the names this module lends to other modules and borrows from them are listed right below. Nothing else is shared.
   ========================================================================================================== */
(function () {
  'use strict';
  window.SPGo = window.SPGo || {};
  var KIT = (window.SPGo.__k = window.SPGo.__k || {});     // the private bag where modules lend each other a few names
  // ── borrowed from other modules ──
  function isApp() { return KIT.isApp.apply(this, arguments); }
  function profileMenu() { return KIT.profileMenu.apply(this, arguments); }
  function mkEl() { return KIT.mkEl.apply(this, arguments); }
  function uiLoad() { return KIT.uiLoad.apply(this, arguments); }
  function say() { return KIT.say.apply(this, arguments); }
  function clean() { return KIT.clean.apply(this, arguments); }
  // ── lent to other modules ──
  KIT.initRail = initRail;
  KIT.trailRender = trailRender;

  // ── 7. Right-hand menu: ✕ exit (red), profile, 📷 screenshot — equal gaps — and the full-screen toggle (browser only) ──
  var GAP = 12;   // = --space-in-block
  function doExit() {
    try { if (document.fullscreenElement) document.exitFullscreen(); else if (document.webkitFullscreenElement) document.webkitExitFullscreen(); } catch (e) {}
    try { window.close(); } catch (e) {}                                   // installed app: closes the window -> phone home screen
    setTimeout(function () {
      if (/Android/i.test(navigator.userAgent)) {                           // Android browser: ask the phone to show its home screen
        try { location.href = 'intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.HOME;end'; } catch (e) {}
      }
      setTimeout(function () { if (document.visibilityState === 'visible') location.replace('about:blank'); }, 1200);   // last resort: a web page cannot close a browser
    }, 300);
  }
  var ICON_CAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/></svg>';
  var ICON_FS_ON  = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>';
  var ICON_FS_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>';
  var exitB, camB, fsB;
  function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  // AUTOMATIC full screen when an app is entered: PHONES / TABLETS ONLY (never on a computer's browser; there the full-screen button is the only way). ONE rule for every app: SPGo.fsAuto().
  window.SPGo.fsAuto = function () {
    if (!/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent || '')) return;
    if (!fsOK() || fsOn()) return;
    var e = document.documentElement;
    try { var p = (e.requestFullscreen || e.webkitRequestFullscreen).call(e); if (p && p.catch) p.catch(function () {}); } catch (x) {}
  };
  function fsOK() { return !isApp() && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled); }
  function fsToggle() {
    var d = document, e = d.documentElement;
    try { var p = fsOn() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (e.requestFullscreen || e.webkitRequestFullscreen).call(e); if (p && p.catch) p.catch(function () {}); } catch (x) {}
  }
  function fsIcon() { if (!fsB) return; fsB.style.display = fsOK() ? 'flex' : 'none'; fsB.innerHTML = fsOn() ? ICON_FS_ON : ICON_FS_OFF; }
  // exit sits above the profile picture, the camera below it; all three are centred on the same line
  function splashShown() { var e = document.querySelector('.sp-splash-bg'); return !!(e && e.getClientRects().length); }
  function edgePx() { var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--space-edge')); return v > 0 ? v : 20; }   // the ONE edge value, set in spgo-core.css
  function placeRf() {
    if (!rfB) return;
    rfB.style.display = splashShown() ? 'flex' : 'none';
    rfB.style.bottom = (fsB && fsB.style.display !== 'none' && getComputedStyle(fsB).display !== 'none') ? 'calc(var(--space-edge) + 38px + 8px + env(safe-area-inset-bottom, 0px))' : 'calc(var(--space-edge) + env(safe-area-inset-bottom, 0px))';
  }
  function isCompact() { return (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || window.innerWidth <= 480; }
  function placeRail() {
    placeRf();
    var cmp = isCompact(); document.documentElement.classList.toggle('sp-compact', cmp);
    var E = edgePx(), pc = document.getElementById('profile-corner'), vis = pc && getComputedStyle(pc).display !== 'none';
    if (pc) { var pi = pc.querySelector('img'); pc.classList.toggle('sp-guest', !!(pi && getComputedStyle(pi).display === 'none')); }
    exitB.style.display = (cmp && vis) ? 'none' : '';                                 // phone: the profile picture takes the exit slot; the menu has Exit
    if (cmp) { camB.style.display = 'none'; return; }
    exitB.style.top = E + 'px'; exitB.style.right = E + 'px'; camB.style.right = E + 'px';                 // exit and camera: distance from the edge = --space-edge
    if (!vis && document.body && document.body.hasAttribute('data-rail-solo')) {    // page without a profile (public page, e.g. Structure): exit on top, camera right below it
      camB.style.top = (E + 34 + GAP) + 'px'; camB.style.display = 'flex'; return;
    }
    if (!vis) { camB.style.display = 'none'; return; }
    var r = pc.getBoundingClientRect();                                           // the profile box has a fixed width (50px) so the picture, its label and the buttons share one centre line
    camB.style.top = Math.round(r.bottom + GAP) + 'px'; camB.style.display = 'flex';
  }
  var rfB = null, ICON_SYNC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 10.5a8 8 0 0 1 13.6-3.6L20 8.8"/><path d="M20 4.5v4.3h-4.3"/><path d="M19.5 13.5a8 8 0 0 1-13.6 3.6L4 15.2"/><path d="M4 19.5v-4.3h4.3"/></svg>';
  function initRail() {
    exitB = document.createElement('button'); exitB.type = 'button'; exitB.className = 'sp-exit'; exitB.setAttribute('aria-label', 'Exit the app');
    exitB.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg>';
    camB = document.createElement('button'); camB.type = 'button'; camB.className = 'sp-cam'; camB.setAttribute('aria-label', 'Save screenshot'); camB.innerHTML = ICON_CAM;
    fsB = document.createElement('button'); fsB.type = 'button'; fsB.className = 'sp-fs'; fsB.setAttribute('aria-label', 'Full screen');
    rfB = document.createElement('button'); rfB.type = 'button'; rfB.className = 'sp-rf'; rfB.setAttribute('aria-label', 'Reload the text files'); rfB.innerHTML = ICON_SYNC; rfB.style.display = 'none';
    rfB.addEventListener('click', function () { rfB.classList.add('spin'); window.SPGo.refreshTxt(); });
    var pop = document.createElement('div'); pop.className = 'sp-pop'; pop.style.zIndex = '99999';
    pop.innerHTML = '<div class="sp-pop-card light-box" style="max-width:320px"><div class="sp-exit-text">Close the app?</div>' +
      '<div class="sp-exit-btns"><button type="button" class="btn-light" data-act="no">Stay</button><button type="button" class="btn-light" data-act="yes">Exit</button></div></div>';
    pop.addEventListener('click', function (e) {
      var a = e.target.closest('button');
      if (e.target === pop || (a && a.getAttribute('data-act') === 'no')) pop.style.display = 'none';
      else if (a && a.getAttribute('data-act') === 'yes') doExit();
    });
    exitB.addEventListener('click', function () { pop.style.display = 'flex'; });
    camB.addEventListener('click', function () { window.SPGo.screenshot(); });
    fsB.addEventListener('click', fsToggle);
    document.body.appendChild(exitB); document.body.appendChild(camB); document.body.appendChild(fsB); document.body.appendChild(rfB); document.body.appendChild(pop);
    document.addEventListener('fullscreenchange', fsIcon); document.addEventListener('webkitfullscreenchange', fsIcon);
    fsIcon(); placeRail(); setInterval(placeRail, 400); window.addEventListener('resize', placeRail);
    profileMenu(); compactItems(); document.addEventListener('click', function (e) { var lp = document.getElementById('logout-popup'); if (lp && e.target.closest && e.target.closest('#profile-corner')) fillId(lp); }, true);
  }
  // the phone menu: ID line on top, Screenshot and Exit before Log out (they show only under html.sp-compact; see spgo-core.css)
  function fillId(lp) { var c = document.getElementById('profile-corner-code'), l = lp.querySelector('.sp-menu-id'); if (c && l) l.innerHTML = c.innerHTML; }
  function compactItems() {
    var lp = document.getElementById('logout-popup'); if (!lp || !lp.getAttribute('data-sp-menu') || lp.getAttribute('data-sp-compact')) return;
    lp.setAttribute('data-sp-compact', '1');
    var btns = lp.querySelectorAll('button'), out = btns[btns.length - 1];
    var id = mkEl('div', 'sp-menu-id sp-compact-only'); lp.insertBefore(id, lp.firstChild);
    function item(cls, key, fn) { var b = mkEl('button', cls + ' sp-compact-only', say(key)); b.type = 'button'; b.onclick = function (e) { e.stopPropagation(); lp.style.display = 'none'; setTimeout(fn, 60); }; lp.insertBefore(b, out); uiLoad().then(function () { b.textContent = say(key); }); }
    item('btn-blue sp-menu-item', 'menu.screenshot', function () { window.SPGo.screenshot(); });
    item('sp-menu-exit', 'menu.exit', function () { exitB.click(); });
  }


  // ── Tooltips: hover (mouse) over an icon-only button = a small label saying what it does. Texts: ui.txt  tip.<key>.  An app's own button: data-tip="<key>". ──
  var TIPMAP = [['.sp-cam', 'camera'], ['.sp-fs', 'fullscreen'], ['.sp-rf', 'reload'], ['.sp-more', 'more'], ['[data-act="prev"]', 'splash-prev'], ['[data-act="pp"]', 'splash-pp'], ['[data-act="next"]', 'splash-next'],
    ['.sp-dp-icon', 'calendar'], ['.sp-dp-refresh', 'refresh-years'], ['.sp-cal-nav[data-mv="-12"]', 'cal-prev-year'], ['.sp-cal-nav[data-mv="-1"]', 'cal-prev-month'], ['.sp-cal-nav[data-mv="1"]', 'cal-next-month'], ['.sp-cal-nav[data-mv="12"]', 'cal-next-year'],
    ['.sp-rng-cur', 'rng'], ['.sp-wake', 'wake']];
  function tipKey(el) {
    var d = el.closest ? el.closest('[data-tip]') : null; if (d) return { el: d, key: d.getAttribute('data-tip') };
    for (var i = 0; i < TIPMAP.length; i++) { var m = el.closest(TIPMAP[i][0]); if (m) return { el: m, key: TIPMAP[i][1] }; }
    return null;
  }
  var tipBox = null, tipTimer = null;
  function tipHide() { clearTimeout(tipTimer); if (tipBox && tipBox.parentNode) tipBox.parentNode.removeChild(tipBox); tipBox = null; }
  function tipShow(el, text) {
    tipHide(); tipBox = mkEl('div', 'sp-tip', text); document.body.appendChild(tipBox);
    var r = el.getBoundingClientRect(), w = tipBox.offsetWidth, h = tipBox.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    var x = r.left + r.width / 2 - w / 2, y = r.bottom + 8;
    if (r.left + r.width / 2 > vw * 0.7) { x = r.left - w - 8; y = r.top + r.height / 2 - h / 2; }       // buttons near the right edge: the label goes to their left
    else if (y + h > vh - 6) y = r.top - h - 8;
    tipBox.style.left = Math.max(6, Math.min(x, vw - w - 6)) + 'px'; tipBox.style.top = Math.max(6, y) + 'px';
  }
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('mouseover', function (e) {
      var k = e.target.closest ? tipKey(e.target) : null; if (!k) return;
      clearTimeout(tipTimer); tipTimer = setTimeout(function () { uiLoad().then(function () { var tx = say('tip.' + k.key); if (tx && k.el.matches(':hover')) tipShow(k.el, tx); }); }, 350);
    });
    document.addEventListener('mouseout', function (e) { if (e.target.closest && tipKey(e.target)) tipHide(); });
    document.addEventListener('mousedown', tipHide); document.addEventListener('wheel', tipHide, { passive: true });
  }
  // ── app trail: top centre  [ SPGo › Kosame › Jikan ]  — the apps you came through (small, tap = go back there) and the app you are in (larger) ──
  var TRAILKEY = 'spgo_trail';
  function repoNow() { return location.pathname.split('/').filter(Boolean)[0] || ''; }
  function trailBuild() {
    var R = repoNow(); if (!R) return [];
    var t = []; try { t = JSON.parse(sessionStorage.getItem(TRAILKEY) || '[]'); } catch (e) {}
    if (!Array.isArray(t)) t = [];
    var q = new URLSearchParams(location.search), par = '', f = (q.get('from') || '').toLowerCase();
    if (f) { par = (t.filter(function (r) { return r.toLowerCase().indexOf(f) >= 0 && r !== R; })[0]) || ('Go5.DSS' + f.charAt(0).toUpperCase() + f.slice(1)); }
    else { try { var u = new URL(document.referrer); if (u.origin === location.origin) par = u.pathname.split('/').filter(Boolean)[0] || ''; } catch (e) {} }
    var i = t.indexOf(R);
    if (i >= 0) t = t.slice(0, i + 1);                                     // coming back to an app already on the trail: everything after it goes
    else if (R === 'Go5') t = [R];                                         // the launcher is always the first
    else if (par && par !== R) { var k = t.indexOf(par); t = (k >= 0 ? t.slice(0, k + 1) : [par]).concat([R]); }
    else t = [R];
    try { sessionStorage.setItem(TRAILKEY, JSON.stringify(t)); } catch (e) {}
    return t;
  }
  function trailLogo(repo) {
    return window.__spTxt('/' + repo + '/Header_App.txt').then(function (t) { return t === null ? window.__spTxt('/' + repo + '/app-header.txt') : t; }).then(function (t) {
      var logo = ''; (t || '').split(/\r?\n/).forEach(function (l) { l = l.trim(); if (!l || l.charAt(0) === '#') return; var p = l.split('|'); if (p[0].trim() === 'logo') logo = p.slice(1).join('|').trim(); });
      return logo;
    });
  }
  function trailRender(box, cur) {
    var t = trailBuild(), parents = t.slice(0, -1);
    Array.prototype.slice.call(box.querySelectorAll('.sp-trail-p, .sp-trail-sep')).forEach(function (n) { n.parentNode.removeChild(n); });
    if (!parents.length) return;
    Promise.all(parents.map(trailLogo)).then(function (logos) {
      var frag = document.createDocumentFragment();
      parents.forEach(function (repo, i) {
        if (!logos[i]) return;
        var im = mkEl('img', 'sp-trail-p'); im.alt = repo; im.src = clean(logos[i]); im.setAttribute('role', 'button');
        im.onclick = function () { location.href = '/' + repo + '/' + (repo === 'Go5.DSSKosame' ? '?resume=1' : ''); };
        frag.appendChild(im); frag.appendChild(mkEl('span', 'sp-trail-sep', '›'));
      });
      box.insertBefore(frag, cur);
    });
  }

  // ── lent to other modules (values) ──
  KIT.ICON_SYNC = ICON_SYNC;
})();
