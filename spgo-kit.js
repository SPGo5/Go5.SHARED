/* ==========================================================================================================
   spgo-kit.js  -  SPGo SHARED MODULE   (repo Go5.SHARED; loaded by spgo-extras.js, never by an app)
   WHAT IT IS : the toolbox the other modules lean on: shared constants, the txt settings reader (header.txt / footer.txt), UI texts (ui.txt), the standard INFO BOX, and the links.txt reader.
   ORDER      : LOAD FIRST. Everything else uses it.   (the list and the order are in spgo-extras.js)
   TO CHANGE  : words -> ui.txt, links.txt; behaviour -> this file.
   NOTE       : the names this module lends to other modules and borrows from them are listed right below. Nothing else is shared.
   ========================================================================================================== */
(function () {
  'use strict';
  window.SPGo = window.SPGo || {};
  var KIT = (window.SPGo.__k = window.SPGo.__k || {});     // the private bag where modules lend each other a few names
  // ── borrowed from other modules ──
  function txtLines() { return KIT.txtLines.apply(this, arguments); }
  // ── lent to other modules ──
  KIT.isApp = isApp;
  KIT.readTxt = readTxt;
  KIT.say = say;
  KIT.mkEl = mkEl;
  KIT.uiLoad = uiLoad;
  KIT.appLogoClone = appLogoClone;


  var RESUME_MS = 3000;     // installed app: reopening after more than 3 seconds away restarts the app
  var PAN_THRESHOLD = 0.2;  // splash: the screen must hide more than 20% of the image before it pans
  var PAN_SPEED = 29;       // splash: panning speed in pixels per second

  // Installed app? NOTE: while a browser tab is in full-screen mode (the full-screen button) the display-mode query also says "fullscreen",
  // so a real full-screen element means "browser tab, not installed app".
  function isApp() {
    if (document.fullscreenElement || document.webkitFullscreenElement) return false;
    return !!((window.matchMedia && window.matchMedia('(display-mode: fullscreen), (display-mode: standalone), (display-mode: minimal-ui)').matches) || navigator.standalone);
  }
  window.SPGo = window.SPGo || {};
  window.SPGo.isApp = isApp;

  // ── 4. Header / footer settings from txt files (Go5.SHARED/header.txt, footer.txt) ──
  // Line types ( | separates the parts, # = comment ):
  //   --css-variable | value          sets a CSS variable on the page   (e.g.  --hdr-name-size | 24px)
  //   google-font | Family+Name:wght@400   loads a Google font
  //   font-face | Family Name | https://link/to/font.ttf   loads a font from a file link
  //   any other word | text           a text, read by the page / footer (e.g.  credit | Developed by ...)
  var CFG = {};
  function readTxt(url) {
    return window.__spTxt(url).then(function (t) { return t == null ? '' : t; });
  }
  function applyConfig(txt) {
    txt.split(/\r?\n/).forEach(function (l) {
      l = l.replace(/^﻿/, '').trim();
      if (!l || l.charAt(0) === '#') return;
      var p = l.split('|').map(function (x) { return x.trim(); });
      var k = p[0], v = p[1] || '';
      if (!k || !v) return;
      if (k.indexOf('--') === 0) { document.documentElement.style.setProperty(k, v); return; }
      if (k === 'google-font') {
        var a = document.createElement('link'); a.rel = 'stylesheet';
        a.href = 'https://fonts.googleapis.com/css2?family=' + v + '&display=swap'; document.head.appendChild(a); return;
      }
      if (k === 'font-face') {
        var st = document.createElement('style');
        st.textContent = "@font-face { font-family: '" + v.replace(/'/g, '') + "'; src: url('" + (p[2] || '').replace(/'/g, '') + "'); font-display: swap; }";
        document.head.appendChild(st); return;
      }
      CFG[k] = v;
    });
  }
  var cfgPromise = null;
  window.SPGo = window.SPGo || {};
  window.SPGo.config = function () {
    if (!cfgPromise) cfgPromise = Promise.all([readTxt('/Go5.SHARED/header.txt'), readTxt('/Go5.SHARED/footer.txt')]).then(function (t) { applyConfig(t[0]); applyConfig(t[1]); });
    return cfgPromise;
  };

  // ── 7b. UI texts (Go5.SHARED/ui.txt), the standard INFO BOX, the profile menu (Profile / Settings) and the app trail at the top ──
  // ui.txt:  name | text   (\n = new paragraph)   --info-bg / --info-color / --info-font = the info box look;  google-font | Inter:wght@400;500;600
  // Missing line / file = the built-in text below.
  var UIDEF = {
    '--info-bg': '#e4e7ee', '--page-dim': '0.78', '--info-color': '#000073', '--info-font': "'Inter', sans-serif", 'google-font': 'Inter:wght@400;500;600',
    'menu.profile': 'Profile 📝', 'menu.settings': 'Settings ⚙️',
    'profile.title': 'Profile 📝',
    'settings.title': 'Settings ⚙️', 'settings.pic': 'Saved pictures', 'settings.pic.info.title': 'Saved pictures', 'settings.pic.info.text': 'The format of the picture saved by the camera button. Your choice is kept on this device and on your account, so it comes back even after you clear the browser.', 'settings.pic.png.info.title': 'PNG', 'settings.pic.png.info.text': 'A perfect copy of the screen. The file is large (about 1.4 MB). This is the standard.', 'settings.pic.jpg.info.title': 'JPEG 75%', 'settings.pic.jpg.info.text': 'Small: about a tenth of the size. It looks almost the same on a phone; on a large screen you may notice a little softness around small text and glows.', 'settings.refresh': 'Reload text files', 'settings.version': 'Version info', 'version.title': 'Version info', 'version.info.title': 'Version info', 'version.info.text': 'Press the button to see when this app was last updated. If you just uploaded a new version, check that the time here has changed.', 'version.none': 'Last Updated: not available',
    'settings.info.title': 'Reload text files',
    'settings.info.text': 'To open pages faster, every app keeps its wording, links and settings (the text files) on your device for 7 days.\nPress this button to fetch the newest versions right now. The page reloads once.',
    'dg.claude.note': 'This translation was done by Claude without review by SPGo. Use at your discretion.',
    'dg.mark.excl': 'The rating is for certain functions only (e.g. burial only). It is not universal.',
    'dg.mark.q': 'The rating is based on stars that are not found in classic DS texts such as 協紀 and 通書. They can be either lost arts or baseless. Use with caution.',
    'star.denote.p': 'Personal', 'star.denote.α': 'Annual', 'star.denote.σ': 'Seasonal', 'star.denote.λ': 'Lunar', 'star.denote.ς': '28 constellation-based', 'star.denote.卦': 'Bagua-based', 'star.denote.υ': 'Uncertain', 'star.denote.β': 'beta/testing',
    'tip.camera': 'Save a picture of this screen', 'tip.fullscreen': 'Full screen on / off', 'tip.reload': 'Reload the text files (after you edit a txt file)', 'tip.more': 'Scroll down to see more', 'tip.splash-prev': 'Play this picture again · press twice: previous picture', 'tip.splash-pp': 'Pause / play the picture show', 'tip.splash-next': 'Next picture', 'tip.calendar': 'Open the monthly calendar', 'tip.refresh-years': 'Check again which years are available', 'tip.cal-prev-year': 'Previous year', 'tip.cal-prev-month': 'Previous month', 'tip.cal-next-month': 'Next month', 'tip.cal-next-year': 'Next year', 'tip.rng': 'Randomness method: click to change', 'tip.zoom-in': 'Zoom in', 'tip.zoom-out': 'Zoom out', 'tip.fit': 'Fit the whole diagram to the screen', 'tip.open-all': 'Open every box', 'tip.close-all': 'Back to the starting view', 'tip.quick-m1': 'Yesterday', 'tip.quick-p1': 'Tomorrow', 'tip.quick-p2': 'The day after tomorrow', 'tip.wake': 'Keep the screen awake on / off', 'ghost.dont': "Don't show this again", 'ghost.structure': 'Scroll up to zoom in, scroll down to zoom out — or use the buttons on the right.\nDrag the diagram to move it.',
    'splash.info.title': 'About this splash screen',
    '--ftr-compact-logo-height': '30px', '--ftr-compact-size': '10px', 'footer.compact.label': 'SPGo', 'footer.home-url': '/Go5/',
    'splash.info.text': '⏮  Press once: play this picture again from the start. Press twice quickly: go to the previous picture.\n⏯  Pause / play the picture show.\n⏭  Go to the next picture.\n🔄  (bottom left) Reload text files: fetches the newest wording, links and settings of the app, instead of the copy kept on your device for 7 days. The page reloads once.\nThe line at the bottom credits the picture on show. Your screen stays awake while the splash screen is on.'
  };
  var UI = null, uiLoading = null;
  function uiLoad() {
    if (!uiLoading) uiLoading = window.__spTxt('/Go5.SHARED/ui.txt').then(function (t) {
      UI = {}; var css = [];
      Object.keys(UIDEF).forEach(function (k) { UI[k] = UIDEF[k]; });
      (t || '').split(/\r?\n/).forEach(function (l) {
        l = l.replace(/^﻿/, '').trim(); if (!l || l.charAt(0) === '#') return;
        var i = l.indexOf('|'); if (i < 0) return;
        var k = l.slice(0, i).trim(), v = l.slice(i + 1).trim().replace(/\\n/g, '\n'); if (k && v) UI[k] = v;
      });
      ['--info-bg', '--info-color', '--info-font', '--page-dim', '--ftr-compact-logo-height', '--ftr-compact-size'].forEach(function (k) { document.documentElement.style.setProperty(k, UI[k]); });
      if (UI['google-font']) { var a = document.createElement('link'); a.rel = 'stylesheet'; a.href = 'https://fonts.googleapis.com/css2?family=' + UI['google-font'] + '&display=swap'; document.head.appendChild(a); }
    });
    return uiLoading;
  }
  function say(k) { return (UI && UI[k] !== undefined) ? UI[k] : (UIDEF[k] !== undefined ? UIDEF[k] : ''); }
  function mkEl(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  window.SPGo = window.SPGo || {};
  window.SPGo.say = say;
  window.SPGo.uiLoad = uiLoad;
  // THE info box (use it for every ℹ️ message): light grey, Inter, navy text; ℹ️ top left, ✕ top right closes it; no other button.
  //   SPGo.info({ title: '…', text: '…\nsecond paragraph' })  → returns a close function
  function appLogoClone(cls) {                    // the app's own logo (same picture + glow as in its header), for the corner of info boxes
    var src = document.querySelector('.brand-logo'); if (!src || !src.getAttribute('src')) return null;
    var im = document.createElement('img'); im.className = 'brand-logo ' + cls; im.alt = ''; im.src = src.getAttribute('src'); im.onerror = function () { this.style.display = 'none'; }; return im;
  }
  window.SPGo.appLogoClone = appLogoClone;
  // ── 13. External links (pictures, scripts) live in ONE txt:  Go5.SHARED/links.txt   (name | link) ──
  // NO picture link is kept in this code: every picture link lives in links.txt (so you always know where to look). A missing or empty link = no picture (the emoji is shown instead). Only scripts / fonts have a built-in safety net below.
  var LINKS_BUILTIN = {
    'html2canvas': 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
    'font-clock': 'https://fonts.googleapis.com/css2?family=Orbitron:wght@700&display=swap'
  };
  var linksP = null;
  window.SPGo.links = function () {            // Promise -> { name: link }   (builtin, overridden by links.txt)
    if (!linksP) linksP = window.__spTxt('/Go5.SHARED/links.txt').then(function (t) { return t == null ? '' : t; })
      .then(function (t) {
        var m = {}; Object.keys(LINKS_BUILTIN).forEach(function (k) { m[k] = LINKS_BUILTIN[k]; });
        txtLines(t).forEach(function (p) { if (p[0] && p.length > 1) m[p[0]] = p[1]; });
        return m;
      });
    return linksP;
  };
  window.SPGo.link = function (name, fallback) {   // Promise -> the link for this name
    return SPGo.links().then(function (m) { return (name in m) ? m[name] : (fallback || ''); });
  };
  // every element with data-link="name" gets its picture from links.txt (img -> src); NO link (empty / missing) -> the emoji of data-alt-emoji (🔗 for a link out); a link that does not load -> the broken-picture mark stays (on purpose, so it can be checked)
  window.SPGo.applyLinks = function (root) {
    var els = (root || document).querySelectorAll('[data-link]');
    if (!els.length) return;
    SPGo.links().then(function (m) {
      Array.prototype.forEach.call(els, function (el) {
        var u = m[el.getAttribute('data-link')];
        if (el.tagName === 'IMG') {
          if (u) el.src = u;                                   // a link that fails to load is NOT hidden: the browser's broken-picture mark stays so you can see it and check the link
          else el.replaceWith(document.createTextNode(el.getAttribute('data-alt-emoji') || '\uD83D\uDCC5'));
        } else if (u) el.style.backgroundImage = 'url("' + u + '")';
      });
    });
  };

  // ── the Sorry dog in front of every "🔒 For current DST users only" note:  <img class="sp-lock-dog" data-link="logo-sorrydog" data-alt-emoji="🐶" alt="">  (picture = links.txt  logo-sorrydog) ──
  (function () {
    var st = document.createElement('style');
    st.textContent = '.sp-lock-dog { height: 32px; width: auto; vertical-align: middle; margin-right: 8px; }';
    document.head.appendChild(st);
  })();

  // ── lent to other modules (values) ──
  KIT.LINKS_BUILTIN = LINKS_BUILTIN;
  KIT.RESUME_MS = RESUME_MS;
  KIT.PAN_THRESHOLD = PAN_THRESHOLD;
  KIT.PAN_SPEED = PAN_SPEED;
  KIT.CFG = CFG;
})();
