/* ==========================================================================================================
   spgo-extras.js  -  SPGo SHARED SCRIPT          (lives in repo: Go5.SHARED   -   ONE copy for ALL apps)
   WHAT IT IS : the shared toolbox every SPGo app loads: splash + page backgrounds, header, footer, settings box,
                date picker, hour buttons, randomness row (quantum / pulse / secure), info pop-ups, screenshot capture,
                the .txt reader (kept 7 days on the device) and the picture cache (kept 7 days on the device).
   LOADED BY  : each app's index.html with one <script> line. Never paste a copy of it into an app.
   WORKS WITH : spgo-core.js (login, GAS_URL, gasJsonp - yours), spgo-core.css (the looks),
                and the .txt files in Go5.SHARED (ui.txt, randomness.txt, links.txt, hours.txt ...) which hold the words.
   TO CHANGE  : words and colours  -> the .txt files.   Looks -> spgo-core.css.   Behaviour -> this file.
                After any change press the round refresh button (bottom-left) in the app to read the new files.
   NOTE       : this note is only a comment. It does nothing and can be left as it is.
   ========================================================================================================== */
/* TXT CACHE: every .txt file (Shared and per-app) is kept on the device after the first read and NOT asked for again (7 days at most).
   The round refresh button (bottom-left) forgets them all and reloads the page, so edited txt files are read fresh. */
(function () {
  if (!window.fetch || window.__spFetchCached) return; window.__spFetchCached = 1;
  var of = window.fetch.bind(window), P = 'spgo_txt:', TTL = 7 * 24 * 3600 * 1000;
  window.fetch = function (input, init) {
    var u = ''; try { u = new URL(typeof input === 'string' ? input : (input && input.url) || '', location.href).href; } catch (e) {}
    var get = !init || !init.method || String(init.method).toUpperCase() === 'GET';
    if (!u || !get || !/\.txt(\?|#|$)/i.test(u) || !(u.indexOf(location.origin) === 0 || u.indexOf('https://spgo5.github.io/') === 0)) return of(input, init);
    try {
      var c = JSON.parse(localStorage.getItem(P + u) || 'null');
      if (c && Date.now() - c.t < TTL) return Promise.resolve(new Response(c.ok ? c.b : '', { status: c.ok ? 200 : 404 }));
    } catch (e) {}
    return of(input, init).then(function (r) {
      if (r.ok || r.status === 404) { var cl = r.clone(); cl.text().then(function (t) { try { localStorage.setItem(P + u, JSON.stringify({ t: Date.now(), ok: r.ok, b: r.ok ? t : '' })); } catch (e) {} }).catch(function () {}); }
      return r;
    });
  };
  window.SPGo = window.SPGo || {};
  window.SPGo.refreshTxt = function () { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(P) === 0) localStorage.removeItem(k); }); } catch (e) {} location.reload(); };
})();
/* one request per txt file per page load (every part of the system asks through this): text, or null when it cannot be read */
window.__spTxt = window.__spTxt || (function () { var m = {}; return function (u) { return m[u] || (m[u] = fetch(u, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : null; }).catch(function () { return null; })); }; })();
/* ============================================================
   spgo-extras.js — shared by all SPGo apps (lives in Go5.SHARED, next to spgo-core.js/css)
   Self-contained: nothing to add to the pages except the <script> tag. Looks come from spgo-core.css.
   1. Floating "more below" arrow   (automatic on every page that is longer than the screen)
   2. Installed app: back to the splash / login every time the app is reopened
   3. SPGo.splash(): random splash image from a txt file (+ dimmed copy behind inner screens)
   4. SPGo.config(): header.txt / footer.txt -> CSS variables, fonts, footer texts   5. SPGo.footer(): shared footer   6. SPGo.datePicker(): [📅] [D] [M] [Y]   7. Right-hand menu: exit / profile / screenshot, full-screen button   8. SPGo.screenshot()   9. SPGo.header()
   ============================================================ */
(function () {
  'use strict';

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
  // BACKGROUND RULE (one rule for every app that has a splash): every screen EXCEPT splash / login / verify / loading shows the splash picture, dimmed, behind its content.
  // The layers are added here automatically, so no screen can be forgotten.
  function pageBgs() {
    if (!document.querySelector('.screen[id$="-splash"]')) return;
    Array.prototype.forEach.call(document.querySelectorAll('.screen'), function (sc) {
      if (/-(splash|login|verify|loading)$/.test(sc.id) || sc.querySelector(':scope > .sp-page-bg')) return;
      var a = document.createElement('div'); a.className = 'sp-page-bg'; var b = document.createElement('div'); b.className = 'sp-page-bg-dim';
      sc.insertBefore(b, sc.firstChild); sc.insertBefore(a, sc.firstChild); sc.classList.add('sp-has-bg');
      var cur = document.querySelector('.sp-page-bg[style*="background-image"]'); if (cur) a.style.backgroundImage = cur.style.backgroundImage;
    });
  }
  window.SPGo.pageBgs = pageBgs;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pageBgs); else pageBgs();
  window.SPGo.splash = function (opt) {
    pageBgs();
    // List of pictures (txt) → one picture at a time: BLOOM (like a star forming from a speck of dust, slow, dim → bright) → PAN once (or HOLD) → DIM OUT → next picture.
    // A small player at the bottom right: ⏮ (once = replay this picture from the start, twice quickly = the previous picture), ⏯ pause / play, ⏭ next.
    var list = [], order = [], pos = -1, cur = null, token = 0, paused = false, anims = [], lastVw = 0, resizeT = null, ctl = null, credits = {}, creditEl = null;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var BLOOM_MS = 6000, DIM_MS = 2600, HOLD_MS = 9000, TURN = -160;   // TURN: degrees the dust swirls while it blooms (negative = anticlockwise)
    var bg = function () { return document.getElementById(opt.splash); };

    function loadList() {
      var urls = [].concat(opt.list);                                      // one link, or several: the first file that has pictures wins (e.g. a shared list, then the app's own)
      var tryUrl = function (i) {
        if (i >= urls.length) return Promise.resolve('');
        return fetch(urls[i], { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; })
          .then(function (t) { return /^[^#\s]/m.test(t) ? t : tryUrl(i + 1); });
      };
      return tryUrl(0)
        .then(function (txt) {
          // one picture per line:  image link | credit text (optional; shown centre-bottom while that picture is on)
          var l = txt.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(function (x) { return x && x.charAt(0) !== '#'; }).map(function (x) {
            var k = x.indexOf('|'); if (k < 0) return x;
            var link = x.slice(0, k).trim(), info = x.slice(k + 1).trim(); if (info) credits[link] = info; return link;
          }).filter(Boolean);
          return l.length ? l : (opt.fallback || []).slice();
        });
    }
    function shuffle(arr, avoid) {                                       // random order, never the same picture twice in a row
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
      if (a.length > 1 && a[0] === avoid) { var k = 1 + Math.floor(Math.random() * (a.length - 1)); var tt = a[0]; a[0] = a[k]; a[k] = tt; }
      return a;
    }
    function loadImg(raw) {
      return new Promise(function (res) {
        var u = clean(raw), img = new Image();
        var done = function () { res({ raw: raw, u: u, w: img.naturalWidth, h: img.naturalHeight }); };
        img.onload = function () { if (img.decode) img.decode().then(done, done); else done(); };      // fully downloaded AND decoded before the picture is shown, so it never appears half-sharpened
        img.onerror = function () { res(null); };
        img.src = u;
      });
    }
    // pictures that fail to load are skipped (the order list keeps growing with fresh shuffles, so the show never stops)
    function pictureAt(i, dir, tries) {
      tries = tries || 0;
      if (tries > list.length + 1) return Promise.resolve(null);
      while (i >= order.length) order = order.concat(shuffle(list, order.length ? order[order.length - 1] : ''));
      if (i < 0) return Promise.resolve(null);
      return loadImg(order[i]).then(function (img) { return img || pictureAt(i + dir, dir, tries + 1); }).then(function (img) { if (img) img.at = img.at; return img; });
    }
    function cancelAnims() { anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); anims = []; }
    function track(an) { anims.push(an); if (paused) try { an.pause(); } catch (e) {} return an; }
    // runs one animation; resolves true when it ended by itself, false when stopped (new token). A watchdog guarantees it can never hang.
    function phase(el, frames, ms, t, easing) {
      return new Promise(function (res) {
        if (!el.animate) { setTimeout(function () { res(t === token); }, Math.min(ms, 1500)); return; }
        var an = track(el.animate(frames, { duration: ms, easing: easing || 'linear', fill: 'both' }));
        anims = anims.filter(function (a) { if (a === an) return true; try { a.cancel(); } catch (e) {} return false; });   // only the newest animation stays: an old one left on would keep a filter / mask on the full-screen picture and make the pan jolt
        var done = false;
        function fin(v) { if (!done) { done = true; res(v); } }
        an.finished.then(function () { fin(t === token); }, function () { fin(false); });
        var started = Date.now();
        (function dog() { if (done) return; if (t !== token) return fin(false); if (!paused && Date.now() - started > ms + 4000 && an.playState === 'running') return fin(t === token); setTimeout(dog, 1000); })();
      });
    }
    function whenVisible(t) {                                            // only animate while the splash screen is on show
      return new Promise(function (res) {
        (function chk() { if (t !== token) return res(false); var el = bg(); if (el && el.getClientRects().length) return res(true); setTimeout(chk, 700); })();
      });
    }
    function setImage(img) {
      cur = img;
      try { localStorage.setItem(opt.key, img.raw); } catch (e) {}
      var el = bg();
      var pages = document.querySelectorAll('.sp-page-bg');
      for (var k = 0; k < pages.length; k++) if (!pages[k].style.backgroundImage) pages[k].style.backgroundImage = 'url("' + img.u + '")';
      el.style.backgroundImage = 'url("' + img.u + '")';
    }
    function panInfo() {
      var vw = window.innerWidth, vh = window.innerHeight;
      var scale = Math.max(vw / cur.w, vh / cur.h), rw = cur.w * scale, rh = cur.h * scale;
      var cropX = (rw - vw) / rw, cropY = (rh - vh) / rh;
      lastVw = vw;
      if (cropX > PAN_THRESHOLD && cropX >= cropY) return { from: '0% 50%', to: '100% 50%', dist: rw - vw };
      if (cropY > PAN_THRESHOLD)                   return { from: '50% 0%', to: '50% 100%', dist: rh - vh };
      return null;
    }
    // show picture number "pos" of the order list and run its life; at the end go to pos+1
    function show(i, skipBloom) {
      var t = ++token;
      var hb = bg();
      if (hb && !skipBloom) { hb.style.transition = 'none'; hb.style.opacity = '0'; }       // hidden BEFORE the old animation is removed: no flash of the old picture between two pictures
      cancelAnims();
      if (hb) { hb.style.maskImage = hb.style.webkitMaskImage = ''; }
      pictureAt(i, i >= pos ? 1 : -1).then(function (img) {
        if (t !== token) return;
        var el = bg(); if (!el) return;
        if (!img) { el.classList.add('sp-ready'); return; }
        pos = i; setImage(img); updateCtl(); showCredit(img.raw);
        try { if (order[i + 1] === undefined && list.length) order = order.concat(shuffle(list, order[i] || '')); var nx = new Image(); nx.src = clean(order[i + 1]); } catch (e) {}      // the next picture downloads while this one plays
        el.classList.remove('sp-pan');
        var pan = panInfo();
        el.style.backgroundPosition = pan ? pan.from : '50% 50%';
        el.classList.add('sp-ready');
        if (reduce) { el.style.opacity = ''; return; }
        el.style.opacity = '0';                                          // hidden until the bloom starts (no flash)
        var nextP = null;
        whenVisible(t).then(function (ok) {
          if (!ok) return;
          // 1. BLOOM: a speck at the centre that swirls open slowly, from very dim to full brightness
          // The picture is NEVER rotated or scaled (that showed its straight edges). It is revealed through a soft round mask that grows from the centre
          // (the mask's own edge is feathered, so no hard line ever shows) while it brightens from dim to full.
          if (!skipBloom) { el.style.maskImage = el.style.webkitMaskImage = 'radial-gradient(circle closest-side, #000 50%, rgba(0,0,0,0) 100%)'; el.style.maskRepeat = el.style.webkitMaskRepeat = 'no-repeat'; el.style.maskPosition = el.style.webkitMaskPosition = '50% 50%'; el.style.maskSize = el.style.webkitMaskSize = '0% 0%'; }
          var bloom = skipBloom ? Promise.resolve(true) : phase(el, [
            { opacity: 0, filter: 'brightness(0.3)', maskSize: '0% 0%', webkitMaskSize: '0% 0%' },
            { opacity: 0.6, filter: 'brightness(0.55)', maskSize: '110% 110%', webkitMaskSize: '110% 110%', offset: 0.55 },
            { opacity: 1, filter: 'brightness(1)', maskSize: '270% 270%', webkitMaskSize: '270% 270%' }
          ], BLOOM_MS, t, 'cubic-bezier(.3,.1,.2,1)');
          return bloom.then(function (go) {
            if (!go) return false;
            cancelAnims(); el.style.maskImage = el.style.webkitMaskImage = ''; el.style.maskSize = el.style.webkitMaskSize = '';   // fully shown: back to the plain picture
            el.style.opacity = '1';
            pictureAt(pos + 1, 1).then(function (n) { nextP = n; });      // warm up the next picture
            // 2. PAN once, or HOLD
            if (pan) {
              var ms = Math.max(8, Math.min(90, pan.dist / PAN_SPEED)) * 1000;
              return phase(el, [{ opacity: 1, backgroundPosition: pan.from }, { opacity: 1, backgroundPosition: pan.to }], ms, t, 'linear');
            }
            return phase(el, [{ opacity: 1 }, { opacity: 1 }], HOLD_MS, t, 'linear');
          }).then(function (go2) {
            if (!go2) return false;
            // 3. DIM OUT completely
            return phase(el, [{ opacity: 1, filter: 'brightness(1)', backgroundPosition: pan ? pan.to : '50% 50%' }, { opacity: 0, filter: 'brightness(0.25)', backgroundPosition: pan ? pan.to : '50% 50%' }], DIM_MS, t, 'ease-in');
          });
        }).then(function (go3) { if (go3 && t === token) show(pos + 1, false); });
      });
    }

    function showCredit(raw) {                                             // credit line, centre-bottom; empty when the txt line has no info
      if (!creditEl) { var sc = bg() && bg().parentNode; if (!sc) return; creditEl = document.createElement('div'); creditEl.className = 'sp-splash-credit sp-hint'; sc.appendChild(creditEl); }
      creditEl.textContent = credits[raw] || ''; creditEl.style.display = credits[raw] ? '' : 'none';
    }
    // ── the player ──
    var lastPrevTap = 0;
    function updateCtl() {
      if (!ctl) return;
      ctl.querySelector('[data-act="pp"]').innerHTML = paused ? IC_PLAY : IC_PAUSE;
      ctl.querySelector('[data-act="pp"]').setAttribute('aria-label', paused ? 'Play' : 'Pause');
    }
    function act(a) {
      if (a === 'info') { window.SPGo.infoKey('splash.info'); return; }
      if (a === 'pp') { paused = !paused; anims.forEach(function (x) { try { paused ? x.pause() : x.play(); } catch (e) {} }); updateCtl(); return; }
      var wasPaused = paused; paused = false;
      if (a === 'next') show(pos + 1, false);
      else if (a === 'prev') {
        var now = Date.now();
        if (now - lastPrevTap < 650 && pos > 0) { lastPrevTap = 0; show(pos - 1, false); }          // twice = the previous picture
        else { lastPrevTap = now; show(pos, false); }                                                 // once = this picture again from the start
      }
      updateCtl();
    }
    // plain white signs (no circle, no background)
    var IC_INFO = '\u2139\uFE0F';
    var IC_PREV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14"/><path d="M19 5 9 12l10 7z"/></svg>', IC_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14"/><path d="M5 5l10 7-10 7z"/></svg>',
        IC_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14"/><path d="M16 5v14"/></svg>', IC_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5l13 7.5-13 7.5z"/></svg>';
    function buildCtl() {
      var screen = bg() && bg().parentNode; if (!screen || ctl) return;
      ctl = document.createElement('div'); ctl.className = 'sp-splash-ctl';
      ctl.innerHTML = '<div class="sp-splash-btns"><button type="button" class="sp-splash-btn" data-act="prev" aria-label="Replay or previous splash">' + IC_PREV + '</button><button type="button" class="sp-splash-btn" data-act="pp" aria-label="Pause">' + IC_PAUSE + '</button><button type="button" class="sp-splash-btn" data-act="next" aria-label="Next splash">' + IC_NEXT + '</button></div>';
      ctl.addEventListener('click', function (e) { e.stopPropagation(); var b = e.target.closest && e.target.closest('[data-act]'); if (b) act(b.getAttribute('data-act')); });
      screen.appendChild(ctl);
      var ib = document.createElement('button'); ib.type = 'button'; ib.className = 'sp-splash-btn sp-splash-btn--info sp-splash-info'; ib.setAttribute('aria-label', 'About this splash screen'); ib.textContent = IC_INFO;
      ib.addEventListener('click', function (e) { e.stopPropagation(); act('info'); }); screen.appendChild(ib);
    }
    // keep the phone awake while the splash is on show (Screen Wake Lock; where the browser has none, nothing happens)
    var wake = null, wakeBusy = false;
    function wakeSync() {
      var el = bg(), on = !!(el && el.getClientRects().length && document.visibilityState === 'visible');
      if (on && !wake && !wakeBusy && navigator.wakeLock && navigator.wakeLock.request) {
        wakeBusy = true;
        navigator.wakeLock.request('screen').then(function (l) { wakeBusy = false; wake = l; window.__spWake = true; l.addEventListener('release', function () { if (wake === l) { wake = null; window.__spWake = false; } }); }, function () { wakeBusy = false; });
      } else if (!on && wake) { try { wake.release(); } catch (e) {} wake = null; window.__spWake = false; }
    }
    setInterval(wakeSync, 2000); document.addEventListener('visibilitychange', wakeSync); wakeSync();
    window.addEventListener('resize', function () {                      // rotated / resized (ignore phone address-bar height changes)
      clearTimeout(resizeT);
      resizeT = setTimeout(function () { if (cur && Math.abs(window.innerWidth - lastVw) > 40) show(pos, true); }, 300);
    });
    loadList().then(function (l) {
      list = l; if (!list.length) { var solid = bg(); if (solid) solid.classList.add('sp-ready'); return; }   // no picture: solid colour background (#00004a)
      var last = ''; try { last = localStorage.getItem(opt.key) || ''; } catch (e) {}
      order = shuffle(list, last); buildCtl(); show(0, false);
    });
  };

  // ── 3b. No navy band above the on-screen keyboard ──
  // When the keyboard opens, some phone browsers show a strip of the page's own background where the fixed picture layer does not reach.
  // Fix: the same picture + dimming is also painted on the whole page canvas (html/body) whenever the active screen uses the picture background,
  // so the strip (if the browser makes one) shows the picture, not bright navy.
  (function () {
    var last = '';
    function sync() {
      var de = document.documentElement, b = document.body;
      if (!b) return;
      var act = document.querySelector('.screen.active.sp-has-bg'), bgEl = act && act.querySelector('.sp-page-bg'), dimEl = act && act.querySelector('.sp-page-bg-dim');
      var img = bgEl ? bgEl.style.backgroundImage : '';
      var key = act ? (img + '|' + act.id) : '';
      if (key === last) return;
      last = key;
      if (!act || !img) { de.style.background = ''; b.style.background = ''; return; }
      var dim = dimEl ? getComputedStyle(dimEl).backgroundColor : 'rgba(0,0,40,0.78)';
      de.style.background = 'linear-gradient(' + dim + ',' + dim + '), ' + img + ' center / cover no-repeat fixed #00004a';
      b.style.background = 'transparent';
    }
    function start() {
      sync();
      new MutationObserver(sync).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();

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
          var homeId = guardCfg && guardCfg.home ? guardCfg.home : '';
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


  // ── 6. Date picker: [📅] [Day] [Month] [Year] buttons — each opens a grid of buttons (no drop-downs) + monthly calendar pop-up. Look: .sp-dp / .sp-cal in spgo-core.css ──
  // var dp = SPGo.datePicker({ mount: element, label: 'Or pick another date:', onPick: function (y, m, d) {…},
  //                            selected: function () { return {y, m, d} or null }, weekStart: 1,
  //                            yearOnly: true   -> only the Year button: choose a year and onLookup(y) runs AT ONCE (no 🔍 icon; used by Fuki). A picker with Y/M/D keeps its 🔍.
//                            onLookup: function (y, m, d) {…}   -> a 🔍 icon button at the end of the row (the ONLY look-up control; dp.busy(true/false) greys it while searching),
  //                            years: { mode: 'current' | 'center', center: 1984, min: 1900, max: 2099,
  //                                     available: function (force) { return Promise → [years that exist] }, cacheKey: 'x', note: 'n.a.y' } })
  //   onPick   = a day chosen in the calendar.     dp.get() = {y,m,d}.     dp.set(y,m,d)     dp.close()
  //   years.mode 'current' (default): the Year grid starts with this year (top left, lime) and goes back to years.min; scroll for more.
  //   years.mode 'center': years.min … years.max, opened with years.center in the middle of the 5x5 window (used by 2Hs: 1984, 1900–2099).
  //   years.available (optional): years not in the returned list are disabled with the note under them. The answer is saved (localStorage, cacheKey) and only
  //   asked again when the ⟳ button above the year grid is pressed ("Checking for available years. Please wait…").
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var ARROWS = {
    yy_l: '<path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/>', m_l: '<path d="m15 18-6-6 6-6"/>',
    m_r: '<path d="m9 18 6-6-6-6"/>', yy_r: '<path d="m6 17 5-5-5-5"/><path d="m13 17 5-5-5-5"/>'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ARROWS[k] + '</svg>'; }
  var SYNC_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 10.5a8 8 0 0 1 13.6-3.6L20 8.8"/><path d="M20 4.5v4.3h-4.3"/><path d="M19.5 13.5a8 8 0 0 1-13.6 3.6L4 15.2"/><path d="M4 19.5v-4.3h4.3"/></svg>';
  // The years that have data (one tab per year in the spreadsheet, via the backend action kosameYears). Use:  years: SPGo.yearsOpt()
  window.SPGo.yearsOpt = function (kind) {
    // kind: 'kosame' (default, spreadsheet KOSAME_SHEET_ID) · 'hours' (Jikan, HOURS_SHEET_ID) · 'kami' (no backend: from 2022 to next year)
    if (kind === 'kami') return { mode: 'current', min: 2022, max: new Date().getFullYear() + 1, note: 'n.a.y' };
    var act = kind === 'hours' ? 'hoursYears' : 'kosameYears', key = kind === 'hours' ? 'hours' : 'kosame';
    return { mode: 'current', min: 1900, cacheKey: key, note: 'n.a.y', available: function () { return new Promise(function (ok, no) { window.gasJsonp('action=' + act, function (d) { if (d && d.years) ok(d.years); else no(); }, no, 20000); }); } };
  };
  // Chinese Metaphysics: the day begins at 23:00 of the previous date. cmToday() = the CM date right now (a real Date at local midnight).
  window.SPGo.cmToday = function () { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate() + (n.getHours() >= 23 ? 1 : 0)); };
  window.SPGo.datePicker = function (opt) {
    var weekStart = opt.weekStart === undefined ? 1 : opt.weekStart;
    var YO = opt.years || {};
    var now = SPGo.cmToday(), thisYear = now.getFullYear();
    var yMode = YO.mode || 'current', yMin = YO.min || 1900, yMax = YO.max || thisYear, yCenter = YO.center || thisYear, yNote = YO.note || 'n.a.y';
    var root = document.createElement('div'); root.className = 'sp-dp';
    root.innerHTML = (opt.label ? '<label class="sp-dp-label"></label>' : '') +
      '<div class="sp-dp-row"><button class="sp-dp-icon" type="button" aria-label="Open calendar"><img alt="" data-link="calendar-icon"></button>' +
      '<button class="sp-btn sp-dp-btn sp-dp-day sp-num" type="button" data-f="d" aria-label="Day"></button><button class="sp-btn sp-dp-btn sp-dp-month" type="button" data-f="m" aria-label="Month"></button><button class="sp-btn sp-dp-btn sp-dp-year sp-num" type="button" data-f="y" aria-label="Year"></button>' +
      (opt.onLookup ? '<button class="sp-dp-go" type="button" aria-label="Look up"><span>\uD83D\uDD0D</span></button>' : '') + '</div>';
    if (opt.label) root.querySelector('.sp-dp-label').textContent = opt.label;
    SPGo.applyLinks(root);   // the calendar picture comes from links.txt (name: calendar-icon)
    opt.mount.appendChild(root);
    var bD = root.querySelector('.sp-dp-day'), bM = root.querySelector('.sp-dp-month'), bY = root.querySelector('.sp-dp-year');
    var vy = (yMode === 'center') ? yCenter : thisYear, touched = false, vm = now.getMonth() + 1, vd = now.getDate();
    function dim(y, m) { return new Date(y, m, 0).getDate(); }
    function paint() { bD.textContent = vd; bM.textContent = MONTHS[vm - 1]; bY.textContent = vy; }
    function set(y, m, d) { vy = y; vm = m; vd = Math.min(d || vd, dim(y, m)); paint(); }
    set(vy, vm, vd);
    if (opt.yearOnly) { root.classList.add('sp-dp--year'); vm = 1; vd = 1; paint(); }      // yearOnly: only the Year button (+ 🔍); the date is 1 Jan of that year
    var mSet = false, needMonth = false;     // mSet: the month was chosen by the person (then the day list stops at the real last day) · needMonth: a day was chosen first and the month must follow
    // A date that does not exist (31 Feb, 29 Feb in a normal year…) is NEVER accepted: message + choose again
    function dpError(msg, again) {
      var pop = document.createElement('div'); pop.className = 'sp-pop sp-pop-clear';
      pop.innerHTML = '<div class="sp-pop-card sp-oracle-card"><button class="sp-pop-x" type="button" aria-label="Close">✕</button><div class="sp-pop-title sp-status">⚠️ No such date</div><div class="sp-pop-text sp-status"></div></div>';
      pop.querySelector('.sp-pop-text').textContent = msg + ' Please choose again.';
      function shut() { if (pop.parentNode) pop.parentNode.removeChild(pop); if (again) openList(again); }
      pop.querySelector('.sp-pop-x').onclick = shut; pop.addEventListener('click', function (e) { if (e.target === pop) shut(); });
      document.body.appendChild(pop); pop.style.display = 'flex';
    }

    // ── pick-list pop-up (one per picker): grid of buttons ──
    var avail = null, loading = false;                                   // avail = list of years that exist (null = every year is allowed)
    var ck = YO.cacheKey ? 'spgo_years_' + YO.cacheKey : '';
    if (YO.available && ck) { try { var c = JSON.parse(localStorage.getItem(ck) || 'null'); if (c && c.length) avail = c; } catch (e) {} }
    var gp = document.createElement('div'); gp.className = 'sp-pop sp-pop-clear sp-dp-pop';
    gp.innerHTML = '<div class="sp-pop-card"><button class="sp-pop-x" type="button" aria-label="Close">✕</button><div class="sp-pop-title"></div>' +
      '<div class="sp-dp-refrow" style="display:none;"><button class="sp-dp-refresh" type="button" aria-label="Refresh years">' + SYNC_SVG + '</button></div>' +
      '<div class="sp-status sp-dp-status" style="display:none;"></div><div class="sp-dp-scroll"><div class="sp-dp-grid"></div></div>' +
      '<div class="sp-dp-more" style="display:none;"><div class="sp-hint">Scroll for more years</div><svg class="sp-chevrons" viewBox="0 0 24 24"><path d="m7 6 5 5 5-5"/><path d="m7 13 5 5 5-5"/></svg></div></div>';
    document.body.appendChild(gp);
    var gTitle = gp.querySelector('.sp-pop-title'), gGrid = gp.querySelector('.sp-dp-grid'), gScroll = gp.querySelector('.sp-dp-scroll'),
        gRefRow = gp.querySelector('.sp-dp-refrow'), gRef = gp.querySelector('.sp-dp-refresh'), gStat = gp.querySelector('.sp-dp-status'), gMore = gp.querySelector('.sp-dp-more'), curField = '';
    function cell(txt, val, cls, off, note) {
      return '<div class="sp-dp-cell"><button type="button" class="sp-btn sp-choice sp-dp-pick ' + cls + (typeof txt === 'number' ? ' sp-num' : '') + '" data-v="' + val + '"' + (off ? ' disabled' : '') + '>' + txt + '</button>' + (note ? '<span class="sp-hint sp-dp-note">' + note + '</span>' : '') + '</div>';
    }
    function yearList() {
      var a = [], y;
      if (yMode === 'center') { for (y = yMin; y <= yMax; y++) a.push(y); } else { for (y = yMax; y >= yMin; y--) a.push(y); }
      return a;
    }
    function drawGrid(field) {
      var h = '', i;
      gGrid.className = 'sp-dp-grid' + (field === 'm' ? ' sp-dp-grid--4' : '');
      if (field === 'd') {
        var n = dim(vy, vm), isNowMonth = vy === thisYear && vm === now.getMonth() + 1;
        for (i = 1; i <= 31; i++) h += cell(i, i, (i === vd ? 'is-on ' : '') + (isNowMonth && i === now.getDate() ? 'is-now' : ''), mSet && i > n);   // month not chosen yet: every day may be chosen
      } else if (field === 'm') {
        for (i = 1; i <= 12; i++) h += cell(MONTHS[i - 1], i, (i === vm ? 'is-on ' : '') + (vy === thisYear && i === now.getMonth() + 1 ? 'is-now' : ''), needMonth && dim(vy, i) < vd);
      } else {
        var ys = yearList(), pad = 0;
        if (yMode === 'center') pad = ((2 - ((yCenter - yMin) % 5)) % 5 + 5) % 5;   // the centre year sits in the middle column
        for (i = 0; i < pad; i++) h += '<div class="sp-dp-cell"></div>';
        ys.forEach(function (y) {
          var off = avail ? avail.indexOf(y) < 0 : false;
          h += cell(y, y, (y === vy ? 'is-on ' : '') + (y === thisYear ? 'is-now' : ''), off, off ? yNote : '');
        });
      }
      gGrid.innerHTML = h;
    }
    function openList(field) {
      curField = field;
      gTitle.textContent = field === 'd' ? 'Day' : field === 'm' ? 'Month' : 'Year';
      gRefRow.style.display = (field === 'y' && YO.available) ? '' : 'none';
      gStat.style.display = 'none';
      gScroll.className = 'sp-dp-scroll' + (field === 'y' ? ' sp-dp-scroll--years' : '');
      drawGrid(field);
      gMore.style.display = field === 'y' ? '' : 'none';
      gp.style.display = 'flex';
      if (field === 'y') {
        var tgt = gGrid.querySelector('.is-on') || gGrid.querySelector('.is-now');
        if (yMode === 'center' && !touched) tgt = gGrid.querySelector('[data-v="' + yCenter + '"]') || tgt;   // not chosen yet: the centre year (1984 in 2Hs) in the middle
        gScroll.scrollTop = 0;
        if (tgt) { var ce = tgt.parentNode, rowH = ce.offsetHeight + 8; gScroll.scrollTop = Math.max(0, ce.getBoundingClientRect().top - gScroll.getBoundingClientRect().top - 2 * rowH); }   // the chosen / centre year in the middle row of the 5 rows
      }
    }
    function closeList() { gp.style.display = 'none'; if (needMonth) { needMonth = false; vd = Math.min(vd, dim(vy, vm)); paint(); } }   // closed without choosing the month: back to a date that exists
    function loadYears(force) {
      if (!YO.available || loading) return;
      loading = true;
      if (force) { gStat.textContent = 'Checking for available years. Please wait …'; gStat.style.display = ''; gGrid.style.opacity = '0.3'; gRef.disabled = true; }
      Promise.resolve(YO.available(!!force)).then(function (list) {
        if (list && list.length) { avail = list.map(Number); if (ck) try { localStorage.setItem(ck, JSON.stringify(avail)); } catch (e) {} }
        gStat.style.display = 'none';
      }).catch(function () { if (force) { gStat.textContent = 'Could not check the years. Please try again.'; } }).then(function () {
        loading = false; gGrid.style.opacity = ''; gRef.disabled = false;
        if (gp.style.display === 'flex' && curField === 'y') { var keep = gScroll.scrollTop; drawGrid('y'); gScroll.scrollTop = keep; }
      });
    }
    gRef.addEventListener('click', function () { loadYears(true); });
    gp.addEventListener('click', function (e) {
      var t = e.target;
      if (t === gp || (t.closest && t.closest('.sp-pop-x'))) { closeList(); return; }
      var b = t.closest && t.closest('.sp-dp-pick'); if (!b || b.disabled) return;
      var v = parseInt(b.getAttribute('data-v'), 10);
      touched = true;
      var f = curField;
      if (f === 'd') {
        if (!mSet && v > dim(vy, vm)) { vd = v; paint(); needMonth = true; openList('m'); return; }      // day first (e.g. 31): now the month must be chosen (only months that have that day)
        set(vy, vm, v); closeList(); return;
      }
      var ny = f === 'y' ? v : vy, nm = f === 'm' ? v : vm;
      if (vd > dim(ny, nm)) {                                                                            // the day already chosen does not exist in that month / year
        var wasNeed = needMonth; needMonth = false; closeList();
        dpError('There is no ' + vd + ' ' + MONTHS[nm - 1] + ' ' + ny + '.', f);
        return;
      }
      needMonth = false; if (f === 'm') mSet = true;
      set(ny, nm, vd); closeList();
      if (opt.yearOnly && f === 'y' && opt.onLookup) opt.onLookup(vy, vm, vd);     // year-only picker: choosing the year IS the look-up (no 🔍 to press). A Y/M/D picker still needs its 🔍.
    });
    [bD, bM, bY].forEach(function (b) { b.addEventListener('click', function () { openList(b.getAttribute('data-f')); }); });
    if (YO.available && !avail) loadYears(false);                        // first time ever: ask once, then remember

    // calendar pop-up (built once; no onclick attributes on the overlay, so touching it never shrinks it)
    var pop = document.createElement('div'); pop.className = 'sp-pop';
    pop.innerHTML = '<div class="sp-cal-card light-box"><button class="sp-pop-x" type="button" aria-label="Close">✕</button>' +
      '<div class="sp-cal-head"><button class="sp-cal-nav" data-mv="-12" type="button" aria-label="Previous year">' + svg('yy_l') + '</button>' +
      '<button class="sp-cal-nav" data-mv="-1" type="button" aria-label="Previous month">' + svg('m_l') + '</button><div class="sp-cal-title"></div>' +
      '<button class="sp-cal-nav" data-mv="1" type="button" aria-label="Next month">' + svg('m_r') + '</button>' +
      '<button class="sp-cal-nav" data-mv="12" type="button" aria-label="Next year">' + svg('yy_r') + '</button></div>' +
      '<div class="sp-cal-grid sp-cal-wds"></div><div class="sp-cal-grid sp-cal-days"></div>' +
      '<div class="sp-cal-foot"><button class="sp-cal-today" type="button">Today</button></div></div>';
    document.body.appendChild(pop);
    var calY = 0, calM = 0;
    function close() { pop.style.display = 'none'; }
    function render() {
      pop.querySelector('.sp-cal-title').textContent = MONTHS[calM] + ' ' + calY;
      var names = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], wd = '';
      for (var i = 0; i < 7; i++) wd += '<div class="sp-cal-wd">' + names[(i + weekStart) % 7] + '</div>';
      pop.querySelector('.sp-cal-wds').innerHTML = wd;
      var lead = (new Date(calY, calM, 1).getDay() - weekStart + 7) % 7, n = new Date(calY, calM + 1, 0).getDate(), t = SPGo.cmToday();
      var sel = opt.selected ? opt.selected() : null, h = '';
      for (i = 0; i < lead; i++) h += '<div class="sp-cal-empty"></div>';
      for (var d = 1; d <= n; d++) {
        var cls = 'sp-cal-day';
        if (t.getFullYear() === calY && t.getMonth() === calM && t.getDate() === d) cls += ' today';
        if (sel && sel.y === calY && sel.m === calM + 1 && sel.d === d) cls += ' sel';
        h += '<button type="button" class="' + cls + '" data-d="' + d + '">' + d + '</button>';
      }
      for (i = lead + n; i < 42; i++) h += '<div class="sp-cal-empty"></div>';   // always 6 rows: the pop-up never changes height
      pop.querySelector('.sp-cal-days').innerHTML = h;
    }
    pop.addEventListener('click', function (e) {
      var t = e.target;
      if (t === pop || t.closest('.sp-pop-x')) { close(); return; }
      var mv = t.closest('.sp-cal-nav');
      if (mv) { var x = new Date(calY, calM + parseInt(mv.getAttribute('data-mv'), 10), 1); calY = x.getFullYear(); calM = x.getMonth(); render(); return; }
      if (t.closest('.sp-cal-today')) { var n2 = SPGo.cmToday(); calY = n2.getFullYear(); calM = n2.getMonth(); render(); return; }
      var dd = t.closest('.sp-cal-day');
      if (dd) { close(); mSet = true; set(calY, calM + 1, parseInt(dd.getAttribute('data-d'), 10)); if (opt.onPick) opt.onPick(calY, calM + 1, parseInt(dd.getAttribute('data-d'), 10)); }
    });
    root.querySelector('.sp-dp-icon').addEventListener('click', function () {
      var s = opt.selected ? opt.selected() : null, b = s ? new Date(s.y, s.m - 1, 1) : SPGo.cmToday();
      calY = b.getFullYear(); calM = b.getMonth(); render(); pop.style.display = 'flex';
    });
    var goB = root.querySelector('.sp-dp-go');          // the 🔍 icon button at the end of the row = "look up this date" (no separate Look Up button any more)
    if (goB) goB.addEventListener('click', function () { if (opt.onLookup) opt.onLookup(vy, vm, vd); });
    return {
      busy: function (b) { if (goB) goB.disabled = !!b; },
      get: function () { return { y: vy, m: vm, d: vd }; },
      set: function (y, m, d) { mSet = true; set(y, m, d); },
      close: function () { close(); closeList(); }
    };
  };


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
  function placeRail() {
    placeRf();
    var E = edgePx(), pc = document.getElementById('profile-corner'), vis = pc && getComputedStyle(pc).display !== 'none';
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
    profileMenu();
  }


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
  // ── Keycap emoji (1️⃣ 6️⃣ #️⃣ …): the Chinese fonts have no glyph for the combining keycap (U+20E3), so a phone shows "6" + an empty square. Every keycap is swapped for its twemoji picture (same source as the flags). ──
  window.SPGo.keycaps = function (root) {
    if (!root || !document.createTreeWalker) return root;
    var re = /([0-9#*])\uFE0F?\u20E3/g, TW = 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/', list = [], n, w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    while ((n = w.nextNode())) { re.lastIndex = 0; if (re.test(n.nodeValue)) list.push(n); }
    list.forEach(function (t) {
      var txt = t.nodeValue, frag = document.createDocumentFragment(), last = 0, m; re.lastIndex = 0;
      while ((m = re.exec(txt))) {
        if (m.index > last) frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
        var im = document.createElement('img'); im.className = 'sp-keycap'; im.alt = m[0]; im.src = TW + m[1].codePointAt(0).toString(16) + '-20e3.svg';
        frag.appendChild(im); last = m.index + m[0].length;
      }
      if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
      t.parentNode.replaceChild(frag, t);
    });
    return root;
  };
  window.SPGo.info = function (o) {
    var pop = mkEl('div', 'sp-pop sp-info-pop'), card = mkEl('div', 'sp-pop-card light-box sp-info-card'); pop.appendChild(card);
    function close() { if (pop.parentNode) pop.parentNode.removeChild(pop); if (o && o.onClose) o.onClose(); }
    card.appendChild(mkEl('span', 'sp-info-i', 'ℹ️'));
    var x = mkEl('button', 'sp-pop-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = close; card.appendChild(x);
    if (o && o.title) card.appendChild(mkEl('div', 'sp-info-title', o.title));
    if (o && o.node) card.appendChild(o.node);                    // any ready-made content (e.g. a legend)
    var first = true; String((o && o.text) || '').split('\n').forEach(function (p) { if (!p) return; if (!first) card.appendChild(mkEl('div', 'sp-info-sep')); first = false; card.appendChild(mkEl('div', 'sp-info-text', p)); });
    ((o && o.links) || []).forEach(function (l) { if (!l || !l.url) return; var a = mkEl('a', 'sp-btn sp-info-link', l.text || l.url); a.href = l.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; card.appendChild(a); });
    var lg = appLogoClone('sp-info-logo'); if (lg) { card.appendChild(lg); card.classList.add('has-logo'); }
    pop.addEventListener('click', function (e) { if (e.target === pop) close(); });
    SPGo.keycaps(card);
    document.body.appendChild(pop); pop.style.display = 'flex'; return close;
  };
  window.SPGo.infoKey = function (key) { return uiLoad().then(function () { return window.SPGo.info({ title: say(key + '.title'), text: say(key + '.text') }); }); };

  // ── Star info: press a star name -> info box with the sheet's data (Chinese name · Han Viet · English (JY) · English (owner's opinion) · Sora link + what the (p)(α)(σ)… marks mean) ──
  // Backend: action=starInfo  ->  { stars:[ {e, g, h, i, j} ] }  (Stars_Info.gs: tab "Data", columns E, G, H, I, J). Kept on the device for 1 day.
  var STARKEY = 'spgo_starinfo_v3', STAR_DENOTE = ['p', '\u03b1', '\u03c3', '\u03bb', '\u03c2', '\u5366', '\u03c5', '\u03b2'], starP = null;
  function starNorm(s) { return String(s || '').replace(/\uFE0F/g, '').replace(/\s+/g, '').trim(); }     // spaces never matter ("quake 「+4C」" = "quake「+4C」")
  function starLoad() {
    if (starP) return starP;
    starP = new Promise(function (ok) {
      try { var c = JSON.parse(localStorage.getItem(STARKEY) || 'null'); if (c && c.t && Date.now() - c.t < 86400000 && c.d) { ok(c.d); return; } } catch (e) {}
      if (typeof window.gasJsonp !== 'function') { ok({}); return; }
      window.gasJsonp('action=starInfo', function (d) {
        var m = {};
        ((d && d.stars) || []).forEach(function (r) {
          [r.e, r.d].forEach(function (nm) { var k = starNorm(nm); if (k && !m[k]) m[k] = { n: nm, c: r.c, f: r.f, g: r.g, h: r.h, i: r.i, j: r.j }; });   // column E = Kosame stars, column D = hour stars
        });
        if (d && d.stars) { try { localStorage.setItem(STARKEY, JSON.stringify({ t: Date.now(), d: m })); } catch (e) {} }
        ok(m);
      }, function () { ok({}); }, 20000);
    }).then(function (m) { if (!Object.keys(m).length) starP = null; return m; });
    return starP;
  }
  function starFind(map, name) {                    // exact first; otherwise the longest sheet name that is part of the star (or contains it): (天) / (地) variants share their family's row
    var k = starNorm(name), best = '';
    if (map[k]) return map[k];
    Object.keys(map).forEach(function (q) { if (q.length > best.length && q.length >= 2 && (k.indexOf(q) >= 0 || q.indexOf(k) >= 0)) best = q; });
    return best ? map[best] : {};
  }
  function starMarks(name) {            // the marks used in this name, in the order they appear:  (σ) 離别 (υ) -> σ, υ ;  (α-ς) -> α, ς
    var out = [], re = /\(([^)]*)\)/g, m;
    while ((m = re.exec(name))) Array.prototype.forEach.call(m[1], function (ch) { if (STAR_DENOTE.indexOf(ch) >= 0 && out.indexOf(ch) < 0) out.push(ch); });
    return out;
  }
  // ── MORE-DETAILS LINK: SPGo.detailLink(logoUrl, href, altText) -> <a class="sp-detail">[logo] for more details. ↗</a> (no href = dimmed). Look: spgo-core.css (.sp-detail) ──
  window.SPGo.detailLink = function (logo, href, alt, lock) {          // lock = true: the 🔒 (subscription only) sits ON the logo, bottom right
    var a = mkEl('a', 'sp-detail'), img = document.createElement('img'), lg = mkEl('span', 'sp-detail-logo');
    img.alt = alt || ''; img.src = logo || ''; lg.appendChild(img);
    if (lock) lg.appendChild(mkEl('span', 'sp-star-lock', '\uD83D\uDD12'));
    a.appendChild(lg);
    a.appendChild(mkEl('span', 'sp-detail-text', 'for more details.')); a.appendChild(mkEl('sub', 'sp-outarrow', '\u2197'));
    if (href) { a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'For more details (opens a web page)'); } else a.className += ' is-off';
    return a;
  };
  // ── VEDIC TERMS (planets now; houses, signs later): one txt per kind in Go5.SHARED, named Fuki-<Kind>.txt (Fuki-Planets.txt, Fuki-Houses.txt, Fuki-Signs.txt), same columns:  key | Sanskrit | roman spelling | tagline | link ──
  var vedicP = {}, vedicMap = {};
  window.SPGo.vedicLoad = function (kind) {            // Promise: the file is read once per page visit
    if (vedicP[kind]) return vedicP[kind];
    vedicMap[kind] = {};
    return (vedicP[kind] = window.__spTxt('/Go5.SHARED/Fuki-' + kind.charAt(0).toUpperCase() + kind.slice(1) + '.txt').then(function (t) {
      String(t || '').split(/\r?\n/).forEach(function (ln) {
        ln = ln.trim(); if (!ln || ln.charAt(0) === '#') return;
        var c = ln.split('|').map(function (x) { return x.trim(); }); if (!c[0]) return;
        vedicMap[kind][c[0].toLowerCase()] = { sa: c[1] || '', ro: c[2] || '', tag: c[3] || '', link: c[4] || '', x: c[5] || '' };   // x = the 6th column (signs: degrees · houses: classes)
      });
      return vedicMap[kind];
    }).then(function (m) {
      if (kind !== 'planets') return m;                // the small planet pictures (Fuki-Planet-Images.txt: key | link) are attached to each planet row as .img
      return window.SPGo.keyLinksLoad('Fuki-Planet-Images.txt').then(function (im) { Object.keys(m).forEach(function (k) { m[k].img = im[k] || ''; }); return m; });
    }).catch(function () { return vedicMap[kind]; }));
  };
  window.SPGo.vedicTerm = function (kind, label) {     // the file's row for a name ("♃ Jupiter", "Jupiter", "Jup"): letters only, then the first 3 letters; null if not found / not loaded yet
    var m = vedicMap[kind] || {}, k = String(label || '').replace(/[^A-Za-z]/g, '').toLowerCase();
    if (m[k]) return m[k];
    var hit = Object.keys(m).filter(function (x) { return k.length >= 3 && x.slice(0, 3) === k.slice(0, 3); })[0];
    return hit ? m[hit] : null;
  };
  // ── SIGN LORDS (Go5.SHARED/Fuki-Sign-Lords.txt: sign | first lord | second lord): SPGo.signLordsLoad() Promise, then SPGo.signLords("♌ Leo") -> ["☉ Sun"]  (two lords = two items; none = []) ──
  var lordsP = null, lordsMap = {};
  window.SPGo.signLordsLoad = function () {
    return lordsP || (lordsP = window.__spTxt('/Go5.SHARED/Fuki-Sign-Lords.txt').then(function (t) {
      String(t || '').split(/\r?\n/).forEach(function (ln) {
        ln = ln.trim(); if (!ln || ln.charAt(0) === '#') return;
        var c = ln.split('|').map(function (x) { return x.trim(); }); if (!c[0]) return;
        lordsMap[c[0].toLowerCase()] = [c[1], c[2]].filter(function (x) { return x && x !== '-'; });
      });
      return lordsMap;
    }).catch(function () { return lordsMap; }));
  };
  window.SPGo.signLords = function (sign) { return lordsMap[String(sign || '').replace(/[^A-Za-z]/g, '').toLowerCase()] || []; };
  // ── KEY | LINK files (Fuki-Dasha-Links.txt): SPGo.keyLinksLoad(file) Promise, then SPGo.keyLink(file, key) -> link or '' ──
  var klP = {}, klMap = {};
  window.SPGo.keyLinksLoad = function (file) {
    if (klP[file]) return klP[file];
    klMap[file] = {};
    return (klP[file] = window.__spTxt('/Go5.SHARED/' + file).then(function (t) {
      String(t || '').split(/\r?\n/).forEach(function (ln) {
        ln = ln.trim(); if (!ln || ln.charAt(0) === '#') return;
        var i = ln.indexOf('|'); if (i < 0) return;
        klMap[file][ln.slice(0, i).trim().toLowerCase()] = ln.slice(i + 1).trim();
      });
      return klMap[file];
    }).catch(function () { return klMap[file]; }));
  };
  window.SPGo.keyLink = function (file, key) { return ((klMap[file] || {})[String(key).toLowerCase()]) || ''; };
  // ── SYMBOLS (Fuki-Symbols.txt: kind | key | symbol | English name). ONE rule for every Fuki app: a planet or a sign is ALWAYS shown as  symbol + space + English name (♃ Jupiter, ♌ Leo), and a house ALWAYS as 🏡n,
  // however it was typed in a txt file or came from the sheet.  SPGo.symbolsLoad() Promise, then SPGo.sym("jupiter") -> "♃ Jupiter" ·  SPGo.sym("Leo is strong in 1st house") -> "♌ Leo is strong in 🏡1" ──
  var symP = null, symList = [];
  window.SPGo.symbolsLoad = function () {
    return symP || (symP = window.__spTxt('/Go5.SHARED/Fuki-Symbols.txt').then(function (t) {
      String(t || '').split(/\r?\n/).forEach(function (ln) {
        ln = ln.trim(); if (!ln || ln.charAt(0) === '#') return;
        var c = ln.split('|').map(function (x) { return x.trim(); }); if (c.length < 4 || !c[1]) return;
        symList.push({ kind: c[0].toLowerCase(), key: c[1].toLowerCase(), sym: c[2], name: c[3] });
      });
      return symList;
    }).catch(function () { return symList; }));
  };
  function symEsc(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  var SYM_LEAD = '(?:[^A-Za-z0-9\\s.,;:!?()\\x27"\\u2019\\u2014-]+\\s*)*';     // symbols / emoji typed in front of a name: swallowed, then replaced by the right ones
  window.SPGo.houseSym = function (text) {
    return String(text == null ? '' : text)
      .replace(/(?:\uD83C\uDFE1\uFE0F?\s*)?\b(\d{1,2})(?:st|nd|rd|th)\s+house\b/gi, '\uD83C\uDFE1$1')
      .replace(/(?:\uD83C\uDFE1\uFE0F?\s*)?\bhouses?\s*(?:no\.?\s*|number\s*)?(\d{1,2})\b/gi, '\uD83C\uDFE1$1')
      .replace(/\bH\s?(\d{1,2})\b/g, '\uD83C\uDFE1$1')
      .replace(/\uD83C\uDFE1\uFE0F?\s+(\d{1,2})\b/g, '\uD83C\uDFE1$1');
  };
  window.SPGo.sym = function (text) {
    var out = window.SPGo.houseSym(text);
    symList.forEach(function (e) {
      if (e.kind === 'class') return;
      out = out.replace(new RegExp(SYM_LEAD + '\\b' + symEsc(e.name) + '\\b', 'gi'), e.sym + ' ' + e.name);
    });
    return out;
  };
  function symOf(kind, label) {                          // the Symbols row of a name (letters only, case ignored)
    var k = String(label || '').replace(/[^A-Za-z]/g, '').toLowerCase(), r = null;
    symList.forEach(function (e) { if (e.kind === kind && e.key === k) r = e; });
    return r;
  }
  // ── PLANET LINK / TERM LINK (small): SPGo.planetLink("☉ Sun") · SPGo.termLink('signs', "♌ Leo") · SPGo.termLink('houses', "🏡5") -> the name as a pressable word (#00CCFF) that opens THE Info Box
  // (SPGo.vedicInfo). The outside link is INSIDE that box (bottom). No row for the name in the file = plain text. Call SPGo.vedicLoad(kind) + SPGo.symbolsLoad() first. ──
  window.SPGo.termLink = function (kind, label) {
    var shown = window.SPGo.sym(label), r = vedicRow(kind, label), e = r ? mkEl('a', 'sp-planet-link sp-tappable') : mkEl('span', 'sp-planet-link is-plain');
    e.appendChild(document.createTextNode(shown));
    if (r) { e.setAttribute('role', 'button'); e.tabIndex = 0; e.onclick = function (ev) { ev.preventDefault(); window.SPGo.vedicInfo(kind, label); }; }
    return e;
  };
  window.SPGo.planetLink = function (label) { return window.SPGo.termLink('planets', label); };
  function vedicRow(kind, label) {                       // the file's row: houses by their number, planets / signs by name
    if (kind === 'houses') { var m = /(\d{1,2})/.exec(window.SPGo.houseSym(label)); return m ? ((vedicMap.houses || {})[String(parseInt(m[1], 10))] || null) : null; }
    return window.SPGo.vedicTerm(kind, label);
  }
  // ── PLANET: SPGo.planet(label, { current: true|false }) -> <div class="sp-planet">  L1 [small picture] name (+🔗 link)  L2 Sanskrit  L3 tagline. Call SPGo.vedicLoad('planets') first (the page waits for it). ──
  window.SPGo.planet = function (label, opt) {
    var r = window.SPGo.vedicTerm('planets', label), box = mkEl('div', 'sp-planet'), cls = 'sp-impact sp-planet-name' + (opt && opt.current ? ' is-current' : '');
    var name = r && r.link ? mkEl('a', cls + ' sp-tappable') : mkEl('span', cls);
    if (r && r.img) { var im = mkEl('img', 'sp-planet-img'); im.alt = ''; im.src = r.img; name.appendChild(im); }
    name.appendChild(document.createTextNode(window.SPGo.sym(label)));
    if (r && r.link) { name.href = r.link; name.target = '_blank'; name.rel = 'noopener'; name.setAttribute('aria-label', label + ' (opens a web page)'); name.appendChild(mkEl('span', 'sp-link-emoji', '\uD83D\uDD17')); }
    box.appendChild(name);
    if (r && (r.sa || r.ro)) box.appendChild(mkEl('span', 'sp-sa', (r.sa + ' ' + r.ro).trim()));
    if (r && r.tag) box.appendChild(mkEl('span', 'sp-satisfy sp-tagline', window.SPGo.sym(r.tag)));
    return box;
  };
  // ── THE INFO BOX of a Vedic term (planet · sign · house): SPGo.vedicInfo('planets'|'signs'|'houses', label) -> SPGo.info with  name (+picture) · Sanskrit · [house: classes / sign: degrees, Lord] · tagline · "for more details ↗" (Fuki logo link).
  // Same box for every term, every Fuki app. All words come from Fuki-Planets / Fuki-Signs / Fuki-Houses / Fuki-Symbols / Fuki-Sign-Lords .txt ──
  window.SPGo.vedicInfo = function (kind, label) {
    return Promise.all([window.SPGo.vedicLoad(kind), window.SPGo.symbolsLoad(), window.SPGo.signLordsLoad(), window.SPGo.links()]).then(function (res) {
      var r = vedicRow(kind, label); if (!r) return null;
      var links = res[3], node = mkEl('div', 'sp-planet sp-vinfo'), shown, nm;
      if (kind === 'houses') shown = window.SPGo.houseSym(label).replace(/^.*?(\uD83C\uDFE1\d{1,2}).*$/, '$1'); else shown = window.SPGo.sym(label);
      nm = mkEl('span', 'sp-impact sp-planet-name');
      if (r.img) { var im = mkEl('img', 'sp-planet-img'); im.alt = ''; im.src = r.img; nm.appendChild(im); }
      nm.appendChild(document.createTextNode(shown)); node.appendChild(nm);
      if (r.sa || r.ro) node.appendChild(mkEl('span', 'sp-sa', (r.sa + ' ' + r.ro).trim()));
      if (kind === 'signs') {
        if (r.x) node.appendChild(mkEl('span', 'sp-vinfo-line', r.x));
        var ls = window.SPGo.signLords(label); if (ls.length) node.appendChild(mkEl('span', 'sp-vinfo-line', (ls.length > 1 ? 'Lords: ' : 'Lord: ') + ls.map(function (l) { return window.SPGo.sym(l); }).join(', ')));
      }
      if (kind === 'houses' && r.x) {                              // the classes come BEFORE the tagline; a house may have several
        r.x.split(',').forEach(function (c) {
          var m = /^\s*([A-Za-z]+)\s*(?:\(([^)]*)\))?\s*$/.exec(c); if (!m) return;
          var e = symOf('class', m[1]); if (!e) return;
          var lab = m[2] ? e.name.replace(/\s*\(.*\)\s*$/, '') + ' (' + m[2] + ')' : e.name;
          node.appendChild(mkEl('span', 'sp-vinfo-line', e.sym + ' ' + lab));
        });
      }
      if (r.tag) node.appendChild(mkEl('span', 'sp-satisfy sp-tagline', window.SPGo.sym(r.tag)));
      var line = mkEl('div', 'sp-detail-line sp-noshot'); line.appendChild(window.SPGo.detailLink(links['logo-fuki'] || '', r.link, shown));
      node.appendChild(line);
      return window.SPGo.info({ node: node });
    });
  };
  window.SPGo.starInfoPreload = function () { starLoad(); };
  var starMapNow = null;
  window.SPGo.starReady = function () { return starLoad().then(function (m) { starMapNow = m; return Object.keys(m).length > 0; }); };      // true = the star sheet was read
  window.SPGo.starLookup = function (name) { var r = starMapNow ? starFind(starMapNow, name) : null; return r && r.n ? r : null; };            // the sheet's row for a star name, or null
  // ── TEXT COLOUR RULES (Go5.SHARED/textcolors.txt:  term | colour). ONE reader for every app: SPGo.textColorsLoad() Promise, then SPGo.textColor(text) -> colour or ''.
  // A text that CONTAINS a term gets its colour; top to bottom, the first match wins. Compared in a normalised form (compatibility characters, invisible marks and a BOM are ignored). ──
  var TC_BUILTIN = [['中宮', '#000000'], ['Y.G.', '#ff5f15'], ['轉', '#ff0000'], ['廢', '#ff0000'], ['閉', '#ff6161'], ['破', '#ff6161']], tcRules = TC_BUILTIN.slice(), tcP = null;
  function tcNorm(x) { return String(x).replace(/^\uFEFF/, '').normalize('NFKC').replace(/[\u200B-\u200D\uFE0E\uFE0F\uFEFF]/g, ''); }
  window.SPGo.textColorsLoad = function () {
    return tcP || (tcP = window.__spTxt('/Go5.SHARED/textcolors.txt').then(function (t) {
      var rules = [];
      String(t || '').split(/\r?\n/).forEach(function (l) {
        l = l.trim(); if (!l || l.charAt(0) === '#') return;
        var p = l.split('|').map(function (x) { return x.trim(); });
        if (p[0] && /^#[0-9a-fA-F]{3,8}$/.test(p[1] || '')) rules.push([p[0], p[1]]);
      });
      if (rules.length) tcRules = rules;
    }).catch(function () {}));
  };
  window.SPGo.textColor = function (text) {
    var t = tcNorm(text);
    for (var i = 0; i < tcRules.length; i++) if (t.indexOf(tcNorm(tcRules[i][0])) !== -1) return tcRules[i][1];
    return '';
  };
  window.SPGo.starInfo = function (name) {
    return Promise.all([starLoad(), uiLoad(), SPGo.links(), window.SPGo.textColorsLoad()]).then(function (r) {
      var row = starFind(r[0], name), links = r[2], node = mkEl('div', 'sp-star'), nm = name || row.n;   // the heading is the star exactly as the result page shows it (the sheet row only supplies the other lines)
      function line(txt, cls, pre) {                                  // an empty value stays an empty row; a lone dash is plain grey, never coloured
        var dash = /^[\p{Pd}\u2015\u2212\u30FC\u2500\u2501_~\s]+$/u.test(String(txt || '').replace(/[\u200B-\u200D\uFEFF]/g, '').trim()) && String(txt || '').replace(/[\u200B-\u200D\uFEFF\s]/g, '') !== '';
        node.appendChild(mkEl('div', 'sp-star-row ' + (dash ? 'sp-star-dash' : cls), txt ? (pre || '') + txt : ''));
      }
      node.appendChild(mkEl('div', 'sp-star-name', nm));
      line(row.f, 'sp-py');                                      // full Chinese name (column F)
      line(row.g, 'sp-hv');
      line(row.h, '', '(JY) ');                                 // JY's English translation of the name
      line(row.i, '', '(VN) ');                                 // VN's own English translation of the name (same footing as JY's; plain, not a comment)
      line(row.c, 'sp-satisfy sp-tagline sp-star-c');
      var tc = window.SPGo.textColor(nm + ' ' + (row.f || ''));                // the tagline takes the star's colour from textcolors.txt; no rule = the usual tagline colour
      if (tc && node.lastChild && !/sp-star-dash/.test(node.lastChild.className)) node.lastChild.style.setProperty('color', tc, 'important');                                 // column C: the star's name in Satisfy (1.4 x the size of the lines above)
      var sl = mkEl('div', 'sp-star-soraline sp-noshot');
      sl.appendChild(window.SPGo.detailLink(links['sora-icon'], row.j, 'Sora', true));                // [Sora logo with 🔒 on it] for more details. ↗   (no link in the sheet = dimmed)
      node.appendChild(sl);
      var marks = starMarks(nm);
      if (marks.length) {
        node.appendChild(mkEl('div', 'sp-info-sep'));
        marks.forEach(function (k) { node.appendChild(mkEl('div', 'sp-footnote sp-star-note', '(' + k + ') ~ ' + say('star.denote.' + k))); });
      }
      return window.SPGo.info({ node: node });
    });
  };
  // ── Language flags (🇺🇸 🇨🇳 🇻🇳) above a comment box: SPGo.langFlags(function (k) {…}) -> element; k = 'en' | 'zh' | 'vn' (| 'ai' = the Claude button, when opt.ai). el.set(k) shows the flag as chosen. ──
  // ONE look everywhere (class sp-lang-flags / sp-flag in spgo-core.css): emoji-icon buttons like the randomness row, aligned left, directly on top of the box. The box = .result-box.sp-comment.
  window.SPGo.langFlags = function (onPick, opt) {
    var el = mkEl('div', 'sp-lang-flags sp-noshot'), TW = 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/';
    [['en', '1f1fa-1f1f8', '\uD83C\uDDFA\uD83C\uDDF8', 'English'], ['zh', '1f1e8-1f1f3', '\uD83C\uDDE8\uD83C\uDDF3', '\u4E2D\u6587'], ['vn', '1f1fb-1f1f3', '\uD83C\uDDFB\uD83C\uDDF3', 'Ti\u1EBFng Vi\u1EC7t']].forEach(function (f, i) {
      var b = mkEl('button', 'sp-rng-cur sp-flag' + (i ? '' : ' is-on')), im = document.createElement('img');
      b.type = 'button'; b.setAttribute('data-k', f[0]); b.setAttribute('aria-label', f[3]);
      im.src = TW + f[1] + '.svg'; im.alt = f[2]; b.appendChild(im);
      b.addEventListener('click', function () { el.set(f[0]); if (onPick) onPick(f[0]); });
      el.appendChild(b);
    });
    if (opt && opt.ai) {                                          // + the Claude button (translation by Claude): picture from links.txt (logo-claude); no link yet = the emoji
      var ab = mkEl('button', 'sp-rng-cur sp-flag sp-flag--ai'), ai = document.createElement('img');
      ab.type = 'button'; ab.setAttribute('data-k', 'ai'); ab.setAttribute('aria-label', 'Translation by Claude');
      ai.setAttribute('data-link', 'logo-claude'); ai.setAttribute('data-alt-emoji', '\u2733\uFE0F'); ai.alt = ''; ab.appendChild(ai);
      ab.addEventListener('click', function () { el.set('ai'); if (onPick) onPick('ai'); });
      el.appendChild(ab); window.SPGo.applyLinks(ab);
    }
    el.set = function (k) { Array.prototype.forEach.call(el.children, function (b) { b.classList.toggle('is-on', b.getAttribute('data-k') === k); }); };
    return el;
  };
  // ── 60 Jiazi names in running text (丙午, Bính Ngọ …): every one gets a character border (class sp-jiazi). Looks: spgo-core.css ──
  // SPGo.markJiazi(element, dict, day): dict = the Han Viet dictionary of the app, { term: { hv } } read from Go5.SHARED/hanviet.txt (the ONE source of the names
  // and of their spelling). A term made of one stem + one branch is a Jiazi. day = { zh, hv } (optional): that day's name gets the extra class is-day.
  window.SPGo.markJiazi = function (root, dict, day) {
    if (!root || !dict) return;
    var zh = [], hv = [], map = {}, esc = function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    Object.keys(dict).forEach(function (k) {
      if (!/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/.test(k)) return;
      zh.push(k); map[k] = k;
      var v = (dict[k].hv || '').normalize('NFC').trim(); if (v) { hv.push(esc(v).replace(/\s+/g, '[ \\u00A0]+')); map[v.toLowerCase()] = k; }
    });
    if (!zh.length) return;
    var re = new RegExp('(' + zh.join('|') + ')|(?<![\\p{L}])(' + hv.join('|') + ')(?![\\p{L}])', 'giu');
    var isDay = function (t) { return day && (t === day.zh || (day.hv && t.toLowerCase().replace(/\s+/g, ' ') === String(day.hv).toLowerCase())); };
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) { if (!(n.parentNode && n.parentNode.classList && n.parentNode.classList.contains('sp-jiazi'))) list.push(n); }
    list.forEach(function (t) {
      var txt = t.nodeValue.normalize('NFC'), last = 0, m, frag = document.createDocumentFragment(), hit = false;
      re.lastIndex = 0;
      while ((m = re.exec(txt))) {
        hit = true; if (m.index > last) frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
        frag.appendChild(mkEl('span', isDay(m[0].replace(/\u00A0/g, ' ')) ? 'sp-jiazi is-day' : 'sp-jiazi', m[0])); last = m.index + m[0].length;
      }
      if (!hit) return;
      if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
      t.parentNode.replaceChild(frag, t);
    });
  };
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

  // ── 8. Screenshot of the screen on show (top to bottom): no back button, no menu buttons, profile kept; downloaded straight away ──
  // A page may define  window.spShotOverride(screenId) (own picture for a screen, return true) or  window.spShotPrepare(clone, screenId)  to remove / change things in the copy, and  window.spShotName(screenId)  for the file name.
  var shotBusy = false;
  function loadH2C() {
    return new Promise(function (res) {
      if (typeof window.html2canvas === 'function') { res(true); return; }
      var s = document.createElement('script'); SPGo.link('html2canvas', 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js').then(function (u) {
        s.src = u; s.onload = function () { res(true); }; s.onerror = function () { res(false); }; document.head.appendChild(s);
      });
    });
  }
  function shotBusyUI(on) {
    var b = document.getElementById('sp-busy-shot');
    if (!b) { b = document.createElement('div'); b.id = 'sp-busy-shot'; b.className = 'sp-busy'; b.innerHTML = '<div class="sp-busy-text">Saving</div>'; document.body.appendChild(b); }
    b.classList.toggle('show', !!on);
  }
  // background pictures are fetched here and put in as data (a picture the browser kept in its cache without CORS permission is otherwise silently dropped by the picture tool and the layer below shows instead)
  function inlineBgs(root) {
    var jobs = [];
    root.querySelectorAll('*').forEach(function (e) {
      var bi = e.style.backgroundImage;
      if (!bi || bi.indexOf('url(') === -1) return;
      var m = bi.match(/url\((["']?)(.+?)\1\)/g) || [];
      m.forEach(function (full) {
        var u = full.replace(/^url\((["']?)/, '').replace(/(["']?)\)$/, '');
        if (u.indexOf('data:') === 0) return;
        jobs.push(fetch(u, { mode: 'cors', cache: 'reload' }).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (bl) {
          return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { e.style.backgroundImage = e.style.backgroundImage.split(full).join('url("' + fr.result + '")'); res(); }; fr.onerror = function () { res(); }; fr.readAsDataURL(bl); });
        }).catch(function () {}));
      });
    });
    return Promise.all(jobs);
  }
  window.SPGo.screenshot = function (onFinish) {     // onFinish (optional) is called when the picture has been saved (or has failed)
    if (shotBusy) return;
    var src = document.querySelector('.screen.active');
    if (!src) return;
    // an app may have its own special picture for a screen (GYO: the result card): window.spShotOverride(screenId) returns true when it handled it
    try { if (typeof window.spShotOverride === 'function' && window.spShotOverride(src.id)) { shotBusy = true; shotBusyUI(true); setTimeout(function () { shotBusy = false; shotBusyUI(false); }, 1200); return; } } catch (e) {}
    shotBusy = true; shotBusyUI(true);
    var wrap = null;
    var done = function (msg) { if (wrap) wrap.remove(); shotBusy = false; shotBusyUI(false); if (msg) alert(msg); try { if (typeof onFinish === 'function') onFinish(!msg); } catch (e) {} };
    loadH2C().then(function (ok) {
      if (!ok) { done('The screenshot tool could not be loaded. Please check your connection and try again.'); return; }
      wrap = document.createElement('div');
      wrap.style.cssText = 'position:fixed;left:-10000px;top:0;width:' + src.offsetWidth + 'px;';
      var liveAll = src.querySelectorAll('*');
      for (var ma = 0; ma < liveAll.length; ma++) liveAll[ma].setAttribute('data-sp-a', ma);
      var liveImgs = src.querySelectorAll('img');
      for (var mi = 0; mi < liveImgs.length; mi++) liveImgs[mi].setAttribute('data-sp-i', mi);   // marks, so the copy's pictures can be matched with the real ones
      var clone = src.cloneNode(true);
      for (var mj = 0; mj < liveImgs.length; mj++) liveImgs[mj].removeAttribute('data-sp-i');
      for (var mk = 0; mk < liveAll.length; mk++) liveAll[mk].removeAttribute('data-sp-a');
      clone.classList.add('active');
      clone.style.cssText = 'display:flex;animation:none;position:relative;overflow:hidden;isolation:isolate;min-height:0;';
      // THE RULE: the picture = the screen as it is, MINUS the operation buttons. An app marks its operation buttons (open / copy / ask another / link buttons ...) with  class="sp-noshot"  (or data-nocap); back, ...-menu are always left out.
      // A floating item of the screen is never left out by accident: any fixed decorative layer (a background picture, a dimming layer) is copied as a plain layer below the content, with its real computed look.
      clone.querySelectorAll('[data-sp-a]').forEach(function (ce) {
        var le = liveAll[+ce.getAttribute('data-sp-a')]; ce.removeAttribute('data-sp-a');
        if (le && le.tagName === 'CANVAS' && ce.tagName === 'CANVAS') { try { ce.width = le.width; ce.height = le.height; ce.getContext('2d').drawImage(le, 0, 0); } catch (e) {} return; }   // a copied canvas is blank: its pixels are copied too (wheels, charts, drawings)
        if (!le || le.matches('.sp-page-bg, .sp-page-bg-dim, .sp-splash-bg')) return;
        var cs0 = getComputedStyle(le);
        if (cs0.position !== 'fixed' || cs0.display === 'none' || le.children.length || (le.textContent || '').trim()) return;
        var bi0 = cs0.backgroundImage, bc0 = cs0.backgroundColor;
        ce.style.position = 'absolute'; ce.style.inset = '0'; ce.style.zIndex = '-1'; ce.style.width = 'auto'; ce.style.height = 'auto';
        ce.style.backgroundImage = bi0; ce.style.backgroundColor = bc0; ce.style.backgroundSize = cs0.backgroundSize; ce.style.backgroundPosition = cs0.backgroundPosition; ce.style.backgroundRepeat = cs0.backgroundRepeat;
      });
      clone.querySelectorAll('.back-btn, .sp-more, .sp-noshot, [data-nocap]').forEach(function (e) { e.remove(); });
      // the picture + its dimming layer: copied with their real (computed) values, as plain absolute layers below the content (the picture tool does not resolve var() and fixed layers)
      var liveBg = src.querySelector('.sp-page-bg'), liveDim = src.querySelector('.sp-page-bg-dim');
      var dimCol = liveDim ? getComputedStyle(liveDim).backgroundColor : '', bgImg = liveBg ? getComputedStyle(liveBg).backgroundImage : '';
      clone.querySelectorAll('.sp-page-bg-dim').forEach(function (e) { e.remove(); });            // the dimming is baked into the picture layer below (the picture tool loses a separate dimming layer)
      clone.querySelectorAll('.sp-page-bg, .sp-splash-bg').forEach(function (e) {
        e.style.position = 'absolute'; e.style.inset = '0'; e.style.zIndex = '-1';
        if (e.classList.contains('sp-page-bg') && bgImg && bgImg !== 'none') {
          e.style.backgroundImage = (dimCol ? 'linear-gradient(' + dimCol + ',' + dimCol + '),' : '') + bgImg;
          e.style.backgroundSize = 'cover'; e.style.backgroundPosition = 'center';
        }
      });
      var pc = document.getElementById('profile-corner');
      if (pc && getComputedStyle(pc).display !== 'none') {                       // the profile stays in the picture
        var p = pc.cloneNode(true); p.removeAttribute('id');
        p.style.cssText = 'position:absolute;top:12px;right:14px;display:flex;flex-direction:column;align-items:center;z-index:5;';
        // the copy has no id, so the page's size rules (#profile-corner img ...) no longer reach it: copy the real sizes in
        var li = pc.querySelector('img'), ci = p.querySelector('img');
        if (li && ci) {
          var ls = getComputedStyle(li);
          ci.style.cssText = 'width:' + ls.width + ';height:' + ls.height + ';max-width:' + ls.width + ';max-height:' + ls.height + ';border-radius:' + ls.borderRadius + ';border:' + ls.border + ';object-fit:' + ls.objectFit + ';filter:' + ls.filter + ';box-shadow:' + ls.boxShadow + ';display:block;';
        }
        var lc = pc.querySelector('#profile-corner-code'), cc = p.querySelector('#profile-corner-code');
        if (lc && cc) {
          var cs2 = getComputedStyle(lc);
          cc.removeAttribute('id');
          cc.style.cssText = 'font-family:' + cs2.fontFamily + ';font-size:' + cs2.fontSize + ';letter-spacing:' + cs2.letterSpacing + ';color:' + cs2.color + ';margin-top:3px;max-width:50px;text-align:center;overflow:hidden;white-space:nowrap;';
        }
        clone.appendChild(p);
      }
      var al = document.getElementById('sp-app-logo');                         // the floating app logo is part of the screen: it stays in the picture
      if (al && al.offsetWidth && document.getElementById('sp-trail') && getComputedStyle(document.getElementById('sp-trail')).display !== 'none') {
        var ai = document.createElement('img'); ai.crossOrigin = 'anonymous'; ai.src = al.src; ai.alt = '';
        var ar = al.getBoundingClientRect(), sr = src.getBoundingClientRect();
        ai.style.cssText = 'position:absolute;z-index:5;left:' + (ar.left - sr.left) + 'px;top:' + ar.top + 'px;width:' + ar.width + 'px;height:' + ar.height + 'px;object-fit:contain;';
        clone.appendChild(ai);
      }
      try { if (typeof window.spShotPrepare === 'function') window.spShotPrepare(clone, src.id); } catch (e) {}
      // the picture tool draws diagonal gradients badly: pressable buttons are photographed with a flat colour (the average of the gradient)
      var live = src.querySelectorAll('.sp-btn'), copy = clone.querySelectorAll('.sp-btn');
      for (var bi = 0; bi < live.length && bi < copy.length; bi++) {
        copy[bi].style.boxShadow = 'none';                                        // glows / bevels are also drawn badly by the picture tool
        var cs = getComputedStyle(live[bi]), bgi = cs.backgroundImage;
        if (bgi && bgi.indexOf('gradient') !== -1) {
          var cols = bgi.match(/rgba?\([^)]+\)/g) || [];
          if (cols.length) {
            var n = cols.map(function (c) { return c.match(/[\d.]+/g).map(Number); }), avg = [0, 1, 2].map(function (k) { return Math.round(n.reduce(function (a, c) { return a + c[k]; }, 0) / n.length); });
            copy[bi].style.backgroundImage = 'none'; copy[bi].style.backgroundColor = 'rgb(' + avg.join(',') + ')';
          }
        }
      }
      // the picture tool ignores object-fit (a picture in a box of another shape comes out squeezed): give each such picture its real, undistorted size
      clone.querySelectorAll('img[data-sp-i]').forEach(function (ci) {
        var li = liveImgs[+ci.getAttribute('data-sp-i')]; ci.removeAttribute('data-sp-i');
        if (!li || !li.naturalWidth || !li.naturalHeight) return;
        var cs = getComputedStyle(li), r = li.getBoundingClientRect();
        if (!r.width || !r.height || (cs.objectFit !== 'contain' && cs.objectFit !== 'scale-down')) return;
        var k = Math.min(r.width / li.naturalWidth, r.height / li.naturalHeight);
        if (cs.objectFit === 'scale-down') k = Math.min(k, 1);
        ci.style.width = (li.naturalWidth * k) + 'px'; ci.style.height = (li.naturalHeight * k) + 'px';
        ci.style.maxWidth = 'none'; ci.style.maxHeight = 'none'; ci.style.minWidth = '0'; ci.style.minHeight = '0'; ci.style.objectFit = 'fill';
      });
      // the picture tool cannot blur a box-shadow (it paints a hard grey rectangle instead), so box-shadows are dropped in the photo; text glows are kept
      clone.querySelectorAll('*').forEach(function (e) { e.style.animation = 'none'; e.style.transition = 'none'; if (getComputedStyle(e).boxShadow !== 'none') e.style.boxShadow = 'none'; });
      wrap.appendChild(clone); document.body.appendChild(wrap);
      var t = new Date(), p2 = function (n) { return (n < 10 ? '0' : '') + n; };
      var base = (typeof window.spShotName === 'function' && window.spShotName(src.id)) ||
                 ((document.title || 'SPGo').replace(/[^\w一-鿿]+/g, '-').replace(/^-+|-+$/g, '') + '-' + (src.getAttribute('data-screen-name') || 'screen').replace(/[^\w]+/g, '-'));
      var name = base + '-' + t.getFullYear() + p2(t.getMonth() + 1) + p2(t.getDate()) + '-' + p2(t.getHours()) + p2(t.getMinutes()) + (window.SPGo.pref('shotFormat') === 'jpg75' ? '.jpg' : '.png');
      inlineBgs(clone).then(function () { return window.html2canvas(clone, { scale: 2, useCORS: true, backgroundColor: '#00004a', logging: false }); }).then(function (canvas) {
        canvas.toBlob(function (blob) {
          if (!blob) { done('The picture could not be created. Please try again.'); return; }
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob); a.download = name;                 // straight into the Downloads folder
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
          done();
        }, window.SPGo.pref('shotFormat') === 'jpg75' ? 'image/jpeg' : 'image/png', 0.75);          // the person's choice (Settings): PNG = perfect copy (default), JPEG 75 % = about a tenth of the size
      }).catch(function () { done('The picture could not be created. Please try again.'); });
    });
  };

  // ── 9. HEADERS ──
  // APP HEADER  (Header_App.txt:  name | …   logo | https://…png   sub | …   logo-scale | 1)
  //   • dormant: only the app logo, small, floating at the top centre of every page (tap = the app's home page)
  //   • full (logo + name + sub-line) on the login page, and on every loading / busy screen: centred in the upper half, the status text on the middle line
  // SUB-APP HEADER = PAGE HEADER  (Header_SubApp.txt:  page-key | title | image link | subtitle   — page-key = the id of the screen)
  //   • every <div class="sp-header"> inside a page shows ITS page's title / picture / subtitle. A missing line or an empty part shows "—" (the space is kept).
  //   • optional line  scale | 0.7  = size of ALL page pictures (1 = 110 px high, allowed 0.2 to 5, anything outside is moved to the nearest limit; no limit of 1/5 of the screen).
  //   • optional 5th part on a page line  (page-key | title | image | sub | 0.5)  = the size of THAT page's picture only; it beats the scale line.
  // Old apps that have no Header_App.txt / Header_SubApp.txt keep the old header (app-header.txt).
  function fetchTxt(u) { return window.__spTxt(u); }
  function parseLines(t, fn) {
    String(t || '').split(/\r?\n/).forEach(function (l) {
      l = l.replace(/^﻿/, '').trim();
      if (!l || l.charAt(0) === '#') return;
      fn(l.split('|').map(function (x) { return x.trim(); }));
    });
  }
  function legacyHeader(els, appTxt) {
    var cache = {};
    return Promise.all(Array.prototype.map.call(els, function (el) {
      var u = el.getAttribute('data-header') || '';          // no data-header: Header_App.txt, else the old name app-header.txt
      var key = u || 'APP';
      return (cache[key] || (cache[key] = u ? readTxt(u) : fetchTxt('Header_App.txt').then(function (x) { return x === null ? fetchTxt('app-header.txt') : x; }))).then(function (t) {
        var v = { name: el.getAttribute('data-name') || '', logo: el.getAttribute('data-logo') || '', sub: el.getAttribute('data-sub') || '', scale: 1 };
        parseLines(t, function (p) { var k = p[0], val = p.slice(1).join('|').trim(); if (k === 'name' || k === 'logo' || k === 'sub') v[k] = val; if (k === 'logo-scale') v.scale = parseFloat(val); });
        buildHeader(el, v.name, v.logo, v.sub, v.scale, false);
      });
    }));
  }
  // a title may mix Chinese and Latin letters: Chinese keeps the Chinese font, every Latin run gets its own font (.sp-latin = --hdr-latin-font, Cinzel)
  function mixText(el, text) {
    el.textContent = '';
    String(text || '').split(/([\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]+)/).forEach(function (part) {
      if (!part) return;
      if (/[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/.test(part.charAt(0))) el.appendChild(document.createTextNode(part));
      else { var sp = document.createElement('span'); sp.className = 'sp-latin'; sp.textContent = part; el.appendChild(sp); }
    });
  }
  window.SPGo.mixText = mixText;
  // a field left empty, or holding only a dash (— – ― - ...), is NOT shown and keeps no space (the txt files keep the dash only to help you find the line)
  function isBlank(v) { return !String(v == null ? '' : v).replace(/[\s\u200B\uFEFF\p{Pd}\u2015\u30FC]/gu, ''); }
  window.SPGo.isBlank = isBlank;
  // EMPTY (transparent) SPACE round a drawing is cut off once, so the scale number means the size of the DRAWING you see (not of an invisible frame). If the picture cannot be read (no CORS permission) it is shown as it is.
  function trimLogo(im) {
    if (im._trimmed || !im.naturalWidth || /\.gif(\?|$)/i.test(im.src) || im.src.indexOf('data:') === 0) return;
    im._trimmed = true;
    try {
      var w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
      var x = c.getContext('2d'); x.drawImage(im, 0, 0);
      var d = x.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1, X, Y;
      for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) if (d[(Y * w + X) * 4 + 3] > 12) { if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
      if (x1 < 0) return;
      var cw = x1 - x0 + 1, ch = y1 - y0 + 1;
      if (cw > w * 0.97 && ch > h * 0.97) return;                       // nothing worth cutting
      var o = document.createElement('canvas'); o.width = cw; o.height = ch; o.getContext('2d').drawImage(c, x0, y0, cw, ch, 0, 0, cw, ch);
      im.src = o.toDataURL('image/png');                                 // the load event runs again: the picture's shape is then taken from the cut picture
    } catch (e) {}
  }
  // a very large picture is held inside the width of the screen (its height follows), so it is never squeezed or cut: the picture's shape (--hdr-ratio) lets the shared CSS do it
  function fitLogo(im) { if (im.naturalWidth && im.naturalHeight) { im.style.setProperty('--hdr-ratio', String(im.naturalWidth / im.naturalHeight)); im.classList.add('sp-header-logo--r'); } hdrDebug(im); }
  // add  ?hdrdebug=1  to the address of an app (once; ?hdrdebug=0 turns it off) to see, under each header picture, why it has the size it has (for the owner / Claude, never shown otherwise)
  try { if (/[?&]hdrdebug=1/.test(location.search)) sessionStorage.setItem('sp_hdrdebug', '1'); if (/[?&]hdrdebug=0/.test(location.search)) sessionStorage.removeItem('sp_hdrdebug'); } catch (e) {}
  function hdrDebug(im) {
    var on = false; try { on = sessionStorage.getItem('sp_hdrdebug') === '1'; } catch (e) {}
    if (!on) return;
    var h = im.parentElement; if (!h) return;
    var d = h.querySelector('.sp-hdr-debug'); if (!d) { d = document.createElement('div'); d.className = 'sp-hdr-debug'; d.style.cssText = 'font:11px monospace;color:#ff0;background:#000;padding:2px 6px;'; h.appendChild(d); }
    function upd() {
      var cs = getComputedStyle(h), want = parseFloat(cs.getPropertyValue('--hdr-logo-base') || 110) * parseFloat(h.style.getPropertyValue('--hdr-logo-scale') || 1), r = im.getBoundingClientRect();
      d.textContent = 'scale ' + h.style.getPropertyValue('--hdr-logo-scale') + ' | picture ' + im.naturalWidth + 'x' + im.naturalHeight + ' | wanted ' + Math.round(want) + ' px high | shown ' + Math.round(r.width) + 'x' + Math.round(r.height) + (r.height + 2 < want ? ' | HELD BY THE SCREEN WIDTH (the picture is wide)' : '');
    }
    upd(); if (!d._t) d._t = setInterval(upd, 1000);
  }
  function buildHeader(el, name, logo, sub, scale, isPage) {
    el.innerHTML = '';
    if (isBlank(name)) name = ''; if (isBlank(logo)) logo = ''; if (isBlank(sub)) sub = '';
    el.classList.toggle('sp-header--empty', !name && !logo && !sub);
    if (!(scale > 0)) scale = 1;
    if (scale > 5) scale = 5; else if (scale < 0.2) scale = 0.2;      // allowed 0.2 to 5 (no limit of 1/5 of the screen); out of range = the nearest allowed size
    el.style.setProperty('--hdr-logo-scale', String(scale));
    el.classList.toggle('sp-header--nosub', !sub);
    el.classList.toggle('sp-header--noname', !name);
    if (name) { var n = document.createElement('div'); n.className = 'sp-header-name'; mixText(n, name); el.appendChild(n); }
    if (logo) { var im = document.createElement('img'); im.className = 'sp-header-logo'; im.alt = ''; im.crossOrigin = 'anonymous'; im.addEventListener('error', function () { if (im.crossOrigin) { im.removeAttribute('crossorigin'); im.src = clean(logo); } }); im.addEventListener('load', function () { trimLogo(im); fitLogo(im); }); im.src = clean(logo); el.appendChild(im); }
    if (sub) { var sb = document.createElement('div'); sb.className = 'sp-header-sub'; sb.textContent = sub; el.appendChild(sb); }
    watchGlow(el);
  }
  function screenOf(el) { var e = el; while (e && !(e.classList && e.classList.contains('screen'))) e = e.parentElement; return e; }
  var appHdr = { name: '', logo: '', sub: '' };
  // full App Header inside a loading screen / busy overlay (centred in the upper half; the status text sits on the middle line)
  function addFullHeader(host) {
    if (!host || host.querySelector(':scope > .sp-apphdr-full')) return;
    var d = document.createElement('div'); d.className = 'sp-apphdr-full';
    d.innerHTML = '<div class="sp-header-name"></div>' + (appHdr.logo ? '<img class="sp-apphdr-logo" alt="">' : '') + '<div class="sp-header-sub"></div>';
    mixText(d.querySelector('.sp-header-name'), appHdr.name); d.querySelector('.sp-header-sub').textContent = appHdr.sub;
    if (appHdr.logo) d.querySelector('img').src = clean(appHdr.logo);
    host.classList.add('sp-apphdr-host'); host.insertBefore(d, host.firstChild);
  }
  function dormantLogo() {
    var el = document.getElementById('sp-app-logo'), box = document.getElementById('sp-trail');
    if (!appHdr.logo) { if (box) box.style.display = 'none'; return; }
    if (!box) { box = document.createElement('div'); box.id = 'sp-trail'; document.body.appendChild(box); }
    if (!el) {
      el = document.createElement('img'); el.id = 'sp-app-logo'; el.alt = 'Home'; el.setAttribute('role', 'button');
      el.addEventListener('click', function () { if (guardCfg && guardCfg.home && typeof window.goTo === 'function') window.goTo(guardCfg.home); });
      box.appendChild(el); trailRender(box, el);
    }
    el.src = clean(appHdr.logo);
    function sync() { var act = document.querySelector('.screen.active'); var hide = !act || /-(login|verify|splash)$/.test(act.id); box.style.display = hide ? 'none' : 'flex'; document.documentElement.classList.toggle('sp-has-trail', !hide); }
    sync();
    if (!el._obs) { el._obs = true; new MutationObserver(sync).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'style'] }); }
  }
  function setFavicon(u) {
    u = clean(u); if (!u) return;
    ['icon', 'apple-touch-icon'].forEach(function (rel) {
      var l = document.querySelector('link[rel="' + rel + '"]');
      if (!l) { l = document.createElement('link'); l.rel = rel; document.head.appendChild(l); }
      l.removeAttribute('sizes'); l.href = u;
    });
  }
  (function () { try { if (!document.querySelector('meta[name="color-scheme"]')) { var m = document.createElement('meta'); m.name = 'color-scheme'; m.content = 'only light'; document.head.appendChild(m); } } catch (e) {} })();
  try { if (window.top !== window.self) document.documentElement.classList.add('sp-embedded'); } catch (e) { document.documentElement.classList.add('sp-embedded'); }   // nested inside another app: no title / picture / sub-title (the host already shows them)
  window.SPGo.header = function () {
    var els = document.querySelectorAll('.sp-header');
    return window.SPGo.config().then(function () {
      return Promise.all([fetchTxt('Header_App.txt').then(function (t) { return t === null ? fetchTxt('app-header.txt') : t; }), fetchTxt('Header_SubApp.txt')]);   // Header_App.txt (the old name app-header.txt still works)
    }).then(function (r) {
      var appT = r[0] || '', subT = r[1];
      parseLines(appT, function (p) { if (p[0] === 'favicon' && p[1]) setFavicon(p.slice(1).join('|').trim()); });   // favicon | small picture link  (tab icon + home-screen icon)
      if (subT === null) {                                // no Header_SubApp.txt: old header, BUT the splash still takes its name / logo / sub-line from Header_App.txt (or app-header.txt)
        appHdr = { name: '', logo: '', sub: '' };
        parseLines(appT, function (p) { var k = p[0], v = p.slice(1).join('|').trim(); if (k === 'name' || k === 'logo' || k === 'sub') appHdr[k] = v; });
        fillSplashBrand();
        return legacyHeader(els);
      }
      var first = els[0] || document.createElement('div'), scaleApp = 1, pageScale = 0.7, pages = {};
      appHdr = { name: first.getAttribute('data-name') || '', logo: first.getAttribute('data-logo') || '', sub: first.getAttribute('data-sub') || '' };
      parseLines(appT, function (p) { var k = p[0], v = p.slice(1).join('|').trim(); if (k === 'name' || k === 'logo' || k === 'sub') appHdr[k] = v; if (k === 'logo-scale') scaleApp = parseFloat(v); });
      parseLines(subT, function (p) {
        if (p[0] === 'scale') { pageScale = parseFloat(p[1]); return; }
        pages[p[0]] = { title: p[1] || '', image: p[2] || '', sub: p[3] || '', scale: parseFloat(p[4]) };     // optional 5th part = the size of THIS page's picture
      });
      Array.prototype.forEach.call(els, function (el) {
        var sc = screenOf(el), id = sc ? sc.id : '', kind = el.getAttribute('data-kind') || (/-login$/.test(id) ? 'app' : 'page');
        if (kind === 'app') { buildHeader(el, appHdr.name, appHdr.logo, appHdr.sub, scaleApp, false); return; }
        var e = pages[el.getAttribute('data-page') || id] || {};
        buildHeader(el, e.title || '', e.image || '', e.sub || '', e.scale > 0 ? e.scale : pageScale, true);
      });
      Array.prototype.forEach.call(document.querySelectorAll('.screen'), function (sc) { if (sc.querySelector(':scope > .sp-loading')) addFullHeader(sc); });
      Array.prototype.forEach.call(document.querySelectorAll('.sp-busy'), addFullHeader);
      dormantLogo(); fillSplashBrand();
    });
  };
  // the splash (name / logo / sub-line on top of the picture) and the small logos of the loading screens come from Header_App.txt too
  function fillSplashBrand() {
    document.documentElement.classList.add('sp-brand-ready');          // the splash name / logo stay hidden until this runs, so the built-in (old) text never flashes
    Array.prototype.forEach.call(document.querySelectorAll('.screen[id$="-splash"] .brand'), function (b) {
      var t = b.querySelector('.brand-title'), l = b.querySelector('.brand-logo'), u = b.querySelector('.brand-sub');
      if (t && appHdr.name) mixText(t, appHdr.name);
      if (l && appHdr.logo) l.src = clean(appHdr.logo);
      if (u && appHdr.sub) u.textContent = appHdr.sub;
    });
    if (appHdr.logo) Array.prototype.forEach.call(document.querySelectorAll('img.sp-loading-img'), function (im) { im.src = clean(appHdr.logo); });
  }
  // ── 10. Header glow guard (automatic) ──
  // The logo glow (drop-shadow in .sp-header-logo) is a fixed shared spec. This guard measures it on every screen and gives it room:
  //  • BELOW: the free space under the logo (section line + gap + header margin) must be >= the glow radius, else the header margin-bottom grows.
  //  • ABOVE: if a clipping ancestor would cut the top of the glow, the header's top padding grows (the logo shrinks, but never by more than 20%).
  //  • SIDES: only reported (console.warn) — the glow spec is never changed.
  function glowExtent(lg) {
    var f = getComputedStyle(lg).filter || '', re = /(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/g, m, r = 0;
    while ((m = re.exec(f))) r = Math.max(r, Math.abs(+m[1]) + Math.abs(+m[2]) + (+m[3]));
    return r;
  }
  // Layout position in the page (offset chain): NOT affected by the screen's slide/fade animation, unlike getBoundingClientRect
  function pbox(e) {
    var t = 0, l = 0, n = e;
    while (n) { t += n.offsetTop || 0; l += n.offsetLeft || 0; n = n.offsetParent; }
    return { top: t, left: l, right: l + e.offsetWidth, bottom: t + e.offsetHeight, height: e.offsetHeight };
  }
  function fitGlow(el) {
    var lg = el.querySelector('.sp-header-logo');
    if (!lg || !lg.complete || !el.offsetParent) return;
    el.style.removeProperty('--hdr-pad-top'); el.style.marginBottom = '';
    var R = glowExtent(lg); if (!R) return;
    var cs = getComputedStyle(el), baseMb = parseFloat(cs.marginBottom) || 0, basePad = parseFloat(cs.paddingTop) || 0;
    var lr = pbox(lg), hr = pbox(el);
    var nx = el.nextElementSibling, nxPad = (nx && nx.classList.contains('sp-blocks')) ? (parseFloat(getComputedStyle(nx).paddingTop) || 0) : 0;   // the empty standard space of the first block is room for the glow too
    var below = (hr.bottom - lr.bottom) + baseMb + nxPad;
    if (below < R) el.style.marginBottom = (baseMb + Math.ceil(R - below)) + 'px';
    var dTop = 0, dSide = 0;
    for (var a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      var c = getComputedStyle(a);
      if (c.overflowX === 'visible' && c.overflowY === 'visible') continue;
      var ar = (a === document.body) ? { top: 0, left: 0, right: document.documentElement.clientWidth } : pbox(a);
      if (c.overflowY !== 'visible') dTop = Math.max(dTop, ar.top - (lr.top - R));
      if (c.overflowX !== 'visible') dSide = Math.max(dSide, ar.left - (lr.left - R), (lr.right + R) - ar.right);
    }
    if (dTop > 0) {
      var allow = Math.floor(lr.height * 0.2), add = Math.min(Math.ceil(dTop), allow);
      el.style.setProperty('--hdr-pad-top', (basePad + add) + 'px');
      if (dTop > allow) console.warn('[SPGo] logo glow still cut at the top by ' + Math.ceil(dTop - allow) + 'px (logo already reduced by 20%)');
    }
    if (dSide > 0) console.warn('[SPGo] logo glow is cut at the side by ' + Math.ceil(dSide) + 'px');
  }
  function watchGlow(el) {
    var key = '', run = function (force) {
      var k = el.clientWidth + 'x' + window.innerHeight + 'x' + (el.offsetParent ? 1 : 0);
      if (!force && k === key) return; key = k; fitGlow(el);
    };
    var im = el.querySelector('.sp-header-logo');
    if (im) { im.addEventListener('load', function () { run(true); }); if (im.complete) run(true); }
    if (window.ResizeObserver) new ResizeObserver(function () { run(false); }).observe(el);
    if (!window.__spgoGlowMO && window.MutationObserver) {      // a screen becoming active (class change) = re-measure every visible header
      window.__spgoGlowMO = true; var tm = 0;
      new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(window.SPGo.fitHeaderGlow, 60); }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
    }
    window.addEventListener('resize', function () { run(false); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { run(true); });
  }
  window.SPGo.fitHeaderGlow = function () { Array.prototype.forEach.call(document.querySelectorAll('.sp-header'), fitGlow); };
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
    guardCfg = { home: opts.home, inside: inside, cur: cur };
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
  // ── 12. Hour buttons (shared design) ──
  // SPGo.hourList()   -> Promise of the 12 hours: [branch, time, extra, animal emoji, Han Viet, English]
  //                      from Go5.SHARED/hours.txt  (branch | time | animal emoji | extra line — the last column is optional)
  //                      and Han Viet / English from Go5.SHARED/hanviet.txt  (term | Han Viet | English).
  // SPGo.hourButton(row) -> the button element (class sp-btn sp-hour, see spgo-core.css). Apps only colour it.
  var HOURS_BUILTIN = [
    ['子', '23:00 (-1) - 01:00', '🌌 midnight', '🐭', 'Tí'], ['丑', '01:00 - 03:00', '', '🐂', 'Sửu'], ['寅', '03:00 - 05:00', '', '🐅', 'Dần'],
    ['卯', '05:00 - 07:00', '🌅 sunrise', '🐇', 'Mão'], ['辰', '07:00 - 09:00', '', '🐉', 'Thìn'], ['巳', '09:00 - 11:00', '', '🐍', 'Tị'],
    ['午', '11:00 - 13:00', '☀️ noon', '🐴', 'Ngọ'], ['未', '13:00 - 15:00', '', '🐏', 'Mùi'], ['申', '15:00 - 17:00', '', '🐒', 'Thân'],
    ['酉', '17:00 - 19:00', '🌄 sunset', '🐓', 'Dậu'], ['戌', '19:00 - 21:00', '', '🐕', 'Tuất'], ['亥', '21:00 - 23:00', '', '🐖', 'Hợi']
  ];
  var hourBuiltinMap = {};
  HOURS_BUILTIN.forEach(function (r) { hourBuiltinMap[r[0]] = r; });
  window.SPGo.hourBuiltin = function () { return HOURS_BUILTIN.map(function (r) { return [r[0], r[1], r[2], r[3], r[4], '']; }); };
  function txtLines(txt) {
    return String(txt || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return l && l.charAt(0) !== '#'; })
      .map(function (l) { return l.split('|').map(function (x) { return x.trim(); }); });
  }
  window.SPGo.hourList = function () {
    var get = function (u) { return window.__spTxt(u).then(function (t) { return t == null ? '' : t; }); };
    return Promise.all([get('/Go5.SHARED/hours.txt'), get('/Go5.SHARED/hanviet.txt')]).then(function (t) {
      var dict = {};
      txtLines(t[1]).forEach(function (p) { if (p[0]) dict[p[0]] = { hv: p[1] || '', en: p[2] || '' }; });
      var rows = txtLines(t[0]).filter(function (p) { return p[0] && p[1]; }).map(function (p) { return [p[0], p[1], p[3] || '', p[2] || '']; });   // file columns: branch | time | animal emoji | extra line  ->  row = [branch, time, extra, animal]
      if (!rows.length) rows = HOURS_BUILTIN.map(function (r) { return [r[0], r[1], r[2], r[3]]; });
      return rows.map(function (r) {
        var b = hourBuiltinMap[r[0]] || [], g = dict[r[0]] || {};
        return [r[0], r[1], r[2], r[3] || b[3] || '', g.hv || b[4] || '', g.en || ''];
      });
    });
  };
  window.SPGo.hourButton = function (row) {
    var mk = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    var b = mk('button', 'sp-btn sp-hour'); b.type = 'button'; b.setAttribute('data-branch', row[0]);
    var main = mk('div', 'sp-hour-main'), up = mk('div', 'sp-hour-up'), low = mk('div', 'sp-hour-low');
    var top = mk('div', 'sp-hour-top');
    if (row[3]) top.appendChild(mk('span', 'sp-hour-animal', row[3]));
    top.appendChild(mk('div', 'sp-hour-han', row[0]));
    up.appendChild(top);
    var gl = mk('div', 'sp-hour-gloss');
    if (row[4]) gl.appendChild(mk('span', 'hv', row[4]));
    if (row[4] && row[5]) gl.appendChild(document.createTextNode(' · '));
    if (row[5]) gl.appendChild(mk('span', 'en', row[5]));
    up.appendChild(gl);
    low.appendChild(mk('div', 'sp-hour-time', row[1] || ''));
    var ex = mk('div', 'sp-hour-extra'), m = /^(\p{Extended_Pictographic}️?)\s*(.*)$/u.exec(row[2] || '');
    if (m) {
      ex.appendChild(mk('span', 'sp-hour-emo', m[1]));
      if (m[2]) { ex.appendChild(document.createTextNode(' ')); ex.appendChild(mk('span', 'sp-hour-emo-txt', m[2])); }
    } else ex.textContent = row[2] || '';
    low.appendChild(ex);
    main.appendChild(up); main.appendChild(low); b.appendChild(main);
    b.appendChild(mk('div', 'sp-hour-side'));          // right 1/5: marks, filled by the app with SPGo.hourMarks(button, ['🍀', ...]) (stacked from the bottom up)
    return b;
  };
  window.SPGo.hourMarks = function (btn, marks) {
    var side = btn.querySelector('.sp-hour-side'); if (!side) return;
    side.innerHTML = '';
    (marks || []).forEach(function (t) { var e = document.createElement('span'); e.className = 'sp-hour-mark'; e.textContent = t; side.appendChild(e); });
  };
  setTimeout(function () { document.documentElement.classList.add('sp-brand-ready'); }, 3500);   // safety: never leave the splash name hidden
  // Keycaps everywhere: whatever any app writes into the page (star list, info boxes, comments, results) is fixed as it appears, so no screen needs its own call.
  function keycapWatch() {
    if (!window.MutationObserver || !document.body) return;
    var queued = [], busy = false, KC = /[0-9#*]\uFE0F?\u20E3/;
    function run() { busy = false; var q = queued; queued = []; q.forEach(function (n) { if (n.isConnected && KC.test(n.textContent || '')) window.SPGo.keycaps(n); }); }
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') { if (m.target.parentNode) queued.push(m.target.parentNode); return; }
        m.addedNodes.forEach(function (n) { queued.push(n.nodeType === 1 ? n : n.parentNode); });
      });
      queued = queued.filter(Boolean);
      if (queued.length && !busy) { busy = true; requestAnimationFrame(run); }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    window.SPGo.keycaps(document.body);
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

  // ── 14. Digital clock (real time of the device, colon blinks): var c = SPGo.clock(); parent.appendChild(c); — looks: .sp-clock in spgo-core.css ──
  var clocks = [], clockTimer = null, clockFont = false;
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function clockTick() {
    var n = new Date(), hh = two(n.getHours()), mm = two(n.getMinutes());
    clocks = clocks.filter(function (c) { return document.body.contains(c); });
    clocks.forEach(function (c) { c.firstChild.textContent = hh; c.lastChild.textContent = mm; c.setAttribute('aria-label', hh + ':' + mm); });
    if (!clocks.length && clockTimer) { clearInterval(clockTimer); clockTimer = null; }
  }
  window.SPGo.clock = function () {
    var c = document.createElement('div'); c.className = 'sp-clock'; c.setAttribute('role', 'timer');
    c.innerHTML = '<span></span><span class="sp-clock-colon">:</span><span></span>';
    clocks.push(c);
    if (!clockFont) { clockFont = true; SPGo.link('font-clock', LINKS_BUILTIN['font-clock']).then(function (u) { if (!u) return; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; document.head.appendChild(l); }); }
    var n = new Date(); c.firstChild.textContent = two(n.getHours()); c.lastChild.textContent = two(n.getMinutes());
    if (!clockTimer) clockTimer = setInterval(clockTick, 1000);
    return c;
  };
  // ── 15. Warning hints: an instruction text that starts with the warning sign is shown in red (class sp-warn) ──
  (function () {
    function mark(root) {
      var els = (root.querySelectorAll ? root.querySelectorAll('.sp-hint') : []);
      for (var i = 0; i < els.length; i++) { var t = (els[i].textContent || '').replace(/^\s+/, ''); if (t.charAt(0) === '\u26A0') els[i].classList.add('sp-warn'); }
    }
    function start() { mark(document); try { new MutationObserver(function () { mark(document); }).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) {} }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();
})();

// ════════════════════════════════════════════════════════════════
// 14. RANDOMNESS — ONE place for every app that draws random numbers (GYO, Dice Roller, Fortune Wheel, …)
//   - the one-line picker + the 3-method pop-up + the ℹ️ info pop-ups     SPGo.random.mount(element)
//   - the drawing itself (ANU quantum via Apps Script with the monthly counting, random.org, browser crypto)
//        const r = await SPGo.random.draw(max, count, { onStatus: fn });   → { values:[1..max …], source:'quantum'|'random-org'|'crypto' }
//        (rejects with {cancelled:true} when the person cancels a problem pop-up)
//   - all wording from Go5.SHARED/randomness.txt   (the built-in copy below is only the fallback)
//   - the chosen method is NOT remembered: each time an app is opened it starts with the default (Quantum)
//   ANU counting (Apps Script, one count per person across ALL apps): no personal key = 3 draws / month; personal key(s) = 100 per key / month.
// ════════════════════════════════════════════════════════════════
(function () {
  var DEF = {
 "default-method": "quantum",
 "info.title": "Randomness generators",
 "quantum.link-text": "Get your own free ANU key ↗",
 "quantum.link-url": "https://ajisaidstsupport.substack.com/p/gyo-get-your-own-free-anu-api-key",
 "line-before": "Randomness Generator:",
 "line-hint": "Click on it to change.",
 "pick-title": "Choose your source of randomness",
 "method.quantum.icon": "⚛️",
 "method.quantum.name": "Quantum",
 "method.quantum.desc": "Quantum vacuum",
 "method.quantum.info": "Quantum: true randomness measured from the quantum fluctuations of the vacuum, by the Australian National University (ANU Quantum Random Number service, quantumnumbers.anu.edu.au).\nThis method is recommended by SPGo as it is the most random of the 3.\nYou are only allowed 3 draws per month, shared across all apps in SPGo. If you want more, follow the instructions here (button below): with your own free key you get 100 draws per month.",
 "method.random-org.icon": "📡",
 "method.random-org.name": "Atm.",
 "method.random-org.desc": "Atmospheric noise",
 "method.random-org.info": "Atmospheric: random numbers made from radio noise in the atmosphere, by the random.org service (www.random.org). No monthly limit here. If random.org cannot be reached, the app quietly uses Crypto instead and says so.",
 "method.crypto.icon": "🔐",
 "method.crypto.name": "Crypto",
 "method.crypto.desc": "Hardware entropy",
 "method.crypto.info": "Crypto: random numbers from your own device (the browser's secure random generator, fed by hardware entropy). Always available, works offline, no limit.",
 "label.quantum": "⚛️ Quantum",
 "label.random-org": "📡 Atm.",
 "label.crypto": "🔐 Crypto",
 "fate.quantum": "Quantum chance has decided",
 "fate.random-org": "The atmosphere has chosen",
 "fate.crypto": "Hardware entropy has decided",
 "source.quantum": "⚛ ANU Quantum RNG (Australian National University)",
 "source.random-org": "🌩 Atmospheric RNG via Random.org",
 "source.crypto": "🔒 Browser Web Crypto API",
 "status.quantum": "Querying quantum vacuum…",
 "status.random-org": "Contacting random.org…",
 "status.crypto": "Gathering entropy…",
 "status.fallback": "Atm. unreachable — using crypto",
 "intro.title": "⚛️ ANU Quantum draws",
 "intro.text": "ANU Quantum is the recommended method for generating true randomness.\nYou have only 3 draws using ANU per month in all apps / features using ANU draws, like GYO, Dice Roller, Fortune Wheeler, etc. (draws left this month: {left}). When they are used up, please switch to Atmospheric or Crypto.\nTo increase your limit to 100 draws per month, sign up for a free key from ANU and send it to me in a message so I can add it to the system.\nFollow the instructions to get your key here:",
 "intro.link-text": "Get your free ANU key ↗",
 "intro.link-url": "https://quantumnumbers.anu.edu.au/",
 "intro.check": "Understood. Do not show again",
 "warn.count": "⚠️ You have only {left} ANU draws left this month, and {n} dice need {n} draws. Choose fewer dice, or tap the emoji above to use another method.",
 "err.sharedlimit.title": "ANU draws used up",
 "err.sharedlimit.text": "You have used your 3 draws using ANU this month (shared by all apps / features using ANU draws, like GYO, Dice Roller, Fortune Wheeler, etc.). Use a different method, wait for next month, or submit your own API key (free).",
 "err.quota.title": "ANU draws used up",
 "err.quota.text": "Your ANU keys and the shared ANU draws are all used up for this month, in all apps. Please use a different method or wait for the next month.",
 "err.sharedempty.title": "Shared ANU key used up",
 "err.sharedempty.text": "The shared ANU key has no draws left this month. Please use a different method, or submit your own API key (free) to get your own monthly allowance.",
 "err.auth.title": "ANU access problem",
 "err.auth.text": "Your account could not be matched to a working ANU key (or you are not signed in). Please use a different method for now.",
 "err.server.title": "ANU server problem",
 "err.server.text": "The ANU server could not give a number right now. You may try again or switch to another source.",
 "err.timeout.title": "ANU server not responding",
 "err.timeout.text": "The ANU server took too long to answer. You may try again or switch to another source.",
 "err.network.title": "ANU unreachable",
 "err.network.text": "The ANU server could not be reached (no connection, or the request was blocked). You may try again or switch to another source.",
 "err.technical": "Technical detail:",
 "err.retry": "↺ Try Again",
 "err.use-random-org": "📡 Use Atm.",
 "err.use-crypto": "🔐 Use Crypto",
 "err.cancel": "Cancel"
};


  var TXT = null, loading = null, qStatus = null, introResolve = null, mounted = [], changeFns = [];
  var METHODS = ['quantum', 'random-org', 'crypto'], STORE = 'spgo_rng_method';
  window.SPGo = window.SPGo || {};
  function parse(txt) {
    var o = {};
    String(txt || '').split(/\r?\n/).forEach(function (l) {
      l = l.replace(/^﻿/, '').trim(); if (!l || l.charAt(0) === '#') return;
      var i = l.indexOf('|'); if (i < 0) return;
      var k = l.slice(0, i).trim(), v = l.slice(i + 1).trim().replace(/\\n/g, '\n'); if (k && v) o[k] = v;
    });
    return o;
  }
  function load() {
    if (!loading) loading = window.__spTxt('/Go5.SHARED/randomness.txt').then(function (t) { return t == null ? '' : t; })
      .then(function (t) { TXT = parse(t); rerender(); });
    return loading;
  }
  function T(k, vars) {
    var v = (TXT && TXT[k] !== undefined) ? TXT[k] : DEF[k]; if (v === undefined) v = '';
    if (vars) Object.keys(vars).forEach(function (n) { v = v.split('{' + n + '}').join(vars[n]); });
    return v;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function paras(box, text, cls) { String(text).split('\n').forEach(function (p) { if (p) box.appendChild(el('div', cls || 'sp-pop-text sp-status', p)); }); }

  // ── chosen method (same in every app) ──
  // The choice is kept only while the page is open (in memory): every time an app is opened it starts again with the default (Quantum). The old saved value is removed.
  var chosen = ''; try { localStorage.removeItem(STORE); } catch (e) {}
  function method() {
    var m = chosen;
    if (METHODS.indexOf(m) < 0) m = T('default-method'); if (METHODS.indexOf(m) < 0) m = 'quantum';
    return m;
  }
  function setMethod(m) {
    if (METHODS.indexOf(m) < 0) return; chosen = m;
    rerender(); changeFns.forEach(function (f) { try { f(m); } catch (e) {} });
  }

  // ── pop-up frame ──
  function popup(build, opt) {
    var pop = el('div', 'sp-pop sp-rng-pop'), card = el('div', 'sp-pop-card light-box sp-oracle-card'); pop.appendChild(card);
    function close() { if (pop.parentNode) pop.parentNode.removeChild(pop); if (opt && opt.onClose) opt.onClose(); }
    if (!opt || opt.closable !== false) {
      var x = el('button', 'sp-pop-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = close; card.appendChild(x);
      pop.addEventListener('click', function (e) { if (e.target === pop) close(); });
    }
    build(card, close); document.body.appendChild(pop); pop.style.display = 'flex'; return close;
  }
  function btn(text, fn, cls) { var b = el('button', 'sp-btn ' + (cls || 'sp-rng-btn'), text); b.type = 'button'; b.onclick = fn; return b; }

  // ── info (ℹ️) pop-up of one method ──
  function showInfo(m) {
    if (window.SPGo.uiLoad) window.SPGo.uiLoad();
    window.SPGo.info({ title: T('method.' + m + '.icon') + ' ' + T('method.' + m + '.name'), text: T('method.' + m + '.info') });
  }
  // ── the 3-method pick pop-up (ℹ️ sits exactly on the bottom-right corner of each method button) ──
  function showPicker() {
    popup(function (card, close) {
      card.appendChild(el('div', 'sp-hint', T('pick-title')));
      var row = el('div', 'sp-choice-row sp-rng-opts');
      METHODS.forEach(function (m) {
        var wrap = el('div', 'sp-rng-opt'), b = el('button', 'sp-btn sp-choice sp-choice--tile sp-rng-tile' + (method() === m ? ' is-on' : '')); b.type = 'button';
        b.appendChild(el('span', 'sp-rng-icon', T('method.' + m + '.icon'))); b.appendChild(el('span', '', T('method.' + m + '.name'))); b.appendChild(el('span', 'sp-rng-desc', T('method.' + m + '.desc')));
        b.onclick = function () { setMethod(m); close(); };
        var i = el('button', 'sp-rng-info', 'ℹ️'); i.type = 'button'; i.setAttribute('aria-label', 'About ' + T('method.' + m + '.name')); i.onclick = function (e) { e.stopPropagation(); showInfo(m); };
        wrap.appendChild(b); wrap.appendChild(i); row.appendChild(wrap);
      });
      card.appendChild(row);
    });
  }
  // ── ONE ROW under the question:  [⚛️] [📡] [🔐] [ℹ️]   The chosen one glows in the current colour, the other two are dimmed. ℹ️ explains the three. ──
  function showInfoAll() {
    if (window.SPGo.uiLoad) window.SPGo.uiLoad();
    var parts = METHODS.map(function (m) { return T('method.' + m + '.icon') + ' ' + T('method.' + m + '.info'); });
    window.SPGo.info({ title: T('info.title'), text: parts.join('\n'), links: [{ text: T('quantum.link-text'), url: T('quantum.link-url') }] });
  }
  function render(box) {
    box.textContent = ''; box.classList.add('sp-rng-line');
    var row = el('div', 'sp-rng-row');
    METHODS.forEach(function (m) {
      var on = method() === m, b = el('button', 'sp-rng-pick' + (on ? ' is-on' : ''), T('method.' + m + '.icon')); b.type = 'button';
      b.setAttribute('aria-label', T('method.' + m + '.name') + ' - ' + T('method.' + m + '.desc')); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.onclick = function () { setMethod(m); }; row.appendChild(b);
    });
    var i = el('button', 'sp-rng-pick sp-rng-help', 'ℹ️'); i.type = 'button'; i.setAttribute('aria-label', 'About the three generators'); i.onclick = showInfoAll; row.appendChild(i);
    box.appendChild(row);
  }
  function rerender() { mounted.forEach(render); }
  function mount(box) { if (!box) return; if (mounted.indexOf(box) < 0) mounted.push(box); render(box); load(); }

  // ── helpers ──
  function email() { try { var s = JSON.parse(localStorage.getItem('go_saved_user') || 'null'); return (s && s.email) ? String(s.email) : ''; } catch (e) { return ''; } }
  function gas(params, ms) {
    return new Promise(function (resolve, reject) {
      var cb = 'rngCB_' + Date.now() + '_' + Math.floor(Math.random() * 9999), s = document.createElement('script');
      var t = setTimeout(function () { clean(); reject('Timeout'); }, ms || 15000);
      function clean() { clearTimeout(t); try { delete window[cb]; } catch (e) { window[cb] = undefined; } if (s.parentNode) s.parentNode.removeChild(s); }
      window[cb] = function (d) { clean(); resolve(d); }; s.onerror = function () { clean(); reject('Script load failed'); };
      document.head.appendChild(s); s.src = (typeof GAS_URL !== 'undefined' ? GAS_URL : window.GAS_URL) + '?' + params + '&callback=' + cb;
    });
  }
  function qerr(kind, msg) { var e = new Error(msg || kind); e.kind = kind; return e; }
  function cryptoN(max, count) {                                           // unbiased (rejection sampling on 32 bits)
    var out = [], lim = Math.floor(4294967296 / max) * max, a = new Uint32Array(1);
    while (out.length < count) { crypto.getRandomValues(a); if (a[0] < lim) out.push((a[0] % max) + 1); }
    return out;
  }
  function atmN(max, count) {
    return fetch('https://www.random.org/integers/?num=' + count + '&min=1&max=' + max + '&col=1&base=10&format=plain&rnd=new', { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('unavailable');
      return r.text();
    }).then(function (t) {
      var v = t.trim().split(/\s+/).map(function (x) { return parseInt(x, 10); });
      if (v.length !== count || v.some(function (n) { return isNaN(n) || n < 1 || n > max; })) throw new Error('bad response');
      return v;
    });
  }
  // ── ANU quantum through the Apps Script (it holds the keys and counts the draws per person across ALL apps) ──
  function quantumN(max, count) {
    var em = email(); if (!em) return Promise.reject(qerr('auth', 'no saved email'));
    var map = { not_registered: 'auth', auth: 'auth', shared_limit: 'sharedlimit', shared_empty: 'sharedempty', quota: 'quota', server: 'server', network: 'network' };
    var vals = [], calls = 0, maxCalls = count * 8;
    function one() {
      if (vals.length >= count) return Promise.resolve(vals);
      if (++calls > maxCalls) return Promise.reject(qerr('server', 'too many retries'));
      return gas('action=qrng&email=' + encodeURIComponent(em) + '&max=' + max + '&count=' + (count - vals.length), 25000).then(function (d) {
        if (d && d.ok === true && Array.isArray(d.numbers) && d.numbers.length === count - vals.length) { vals = vals.concat(d.numbers); if (qStatus && typeof d.drawsLeft === 'number') { qStatus.drawsLeft = d.drawsLeft; qStatus.sharedLeft = d.sharedLeft; } return vals; }   // backend that honours max / count
        if (d && d.ok === true && typeof d.number === 'number') {                // backend that gives ONE number 1..100: keep it only if it can be used without bias
          if (max > 100) throw qerr('server', 'range too big for this backend');
          var lim = Math.floor(100 / max) * max;
          if (d.number >= 1 && d.number <= lim) vals.push(((d.number - 1) % max) + 1);
          if (qStatus && typeof d.sharedLeft === 'number') { qStatus.sharedLeft = d.sharedLeft; if (typeof qStatus.drawsLeft === 'number') qStatus.drawsLeft = Math.max(0, qStatus.drawsLeft - 1); }
          return one();
        }
        throw qerr((d && map[d.code]) || 'server', 'GAS code ' + (d && (d.code || d.error)) + (d && d.detail ? ' / ' + d.detail : ''));
      }, function (e) { throw qerr(String(e) === 'Timeout' ? 'timeout' : 'network', 'GAS: ' + e); });
    }
    return one();
  }
  // ── notice before an ANU draw for people without their own key ──
  function introKey() { return 'spgo_anu_intro_hidden_' + (email() || 'guest'); }
  function introHidden() { try { return localStorage.getItem(introKey()) === '1'; } catch (e) { return false; } }
  function statusOf() {                                                    // ANU status of this person (cached for the page): { registered, hasOwnKey, sharedLeft, drawsLeft }
    var em = email(); if (!em) return Promise.resolve(null);
    if (qStatus && qStatus.__email === em) return Promise.resolve(qStatus);
    return gas('action=qrngStatus&email=' + encodeURIComponent(em), 15000).then(function (s) { if (s && s.registered) { s.__email = em; qStatus = s; return s; } return null; }, function () { return null; });
  }
  function checkCount(n) {                                                 // '' = fine, or the warning text when n draws are more than the ANU draws left
    if (method() !== 'quantum') return Promise.resolve('');
    return Promise.all([load(), statusOf()]).then(function (r) {
      var s = r[1], l = s && (typeof s.drawsLeft === 'number' ? s.drawsLeft : s.sharedLeft);
      return (typeof l === 'number' && n > l) ? T('warn.count', { left: l, n: n }) : '';
    });
  }
  function preflight() {
    if (introHidden()) return Promise.resolve();
    var em = email(); if (!em) return Promise.resolve();
    return statusOf().then(function (s) {
      if (!s || s.hasOwnKey !== false || !(s.sharedLeft > 0)) return;
      return new Promise(function (resolve) {
        var chk;
        popup(function (card, close) {
          card.appendChild(el('div', 'sp-pop-title sp-status', T('intro.title')));
          var t = T('intro.text', { left: s.sharedLeft }).split('\n');
          t.forEach(function (p) { if (p) card.appendChild(el('div', 'sp-pop-text sp-status', p)); });
          var a = el('a', 'sp-btn sp-rng-btn sp-rng-link', T('intro.link-text')); a.href = T('intro.link-url'); a.target = '_blank'; a.rel = 'noopener noreferrer'; card.appendChild(a);
          var lab = el('label', 'sp-rng-check'); chk = el('input'); chk.type = 'checkbox'; lab.appendChild(chk); lab.appendChild(el('span', 'sp-hint', T('intro.check'))); card.appendChild(lab);
        }, { onClose: function () { if (chk && chk.checked) { try { localStorage.setItem(introKey(), '1'); } catch (e) {} } resolve(); } });
      });
    });
  }
  // ── a problem with the chosen method: the person decides ──
  function problem(kind, detail) {
    var retryable = (kind === 'server' || kind === 'timeout' || kind === 'network');
    return new Promise(function (resolve) {
      var done = false;
      function fin(v, close) { if (done) return; done = true; if (close) close(); resolve(v); }
      popup(function (card, close) {
        card.appendChild(el('div', 'sp-rng-warn', '⚠️'));
        card.appendChild(el('div', 'sp-pop-title sp-status', T('err.' + kind + '.title') || T('err.network.title')));
        card.appendChild(el('div', 'sp-pop-text sp-status', T('err.' + kind + '.text') || T('err.network.text')));
        if (detail) card.appendChild(el('div', 'sp-hint', T('err.technical') + ' ' + detail));
        var row = el('div', 'sp-pop-choices');
        if (retryable) row.appendChild(btn(T('err.retry'), function () { fin('retry', close); }));
        row.appendChild(btn(T('err.use-random-org'), function () { fin('random-org', close); }));
        row.appendChild(btn(T('err.use-crypto'), function () { fin('crypto', close); }));
        row.appendChild(btn(T('err.cancel'), function () { fin('cancel', close); }));
        card.appendChild(row);
      }, { closable: false });
    });
  }
  function status(o, k) { if (o && o.onStatus) try { o.onStatus(T('status.' + k)); } catch (e) {} }

  // ── THE draw: SPGo.random.draw(max, count, {onStatus}) ──
  function draw(max, count, o) {
    count = count || 1;
    return load().then(function () {
      var m = method();
      function attempt() {
        var p;
        if (m === 'crypto') { status(o, 'crypto'); p = new Promise(function (r) { setTimeout(r, 200); }).then(function () { return { values: cryptoN(max, count), source: 'crypto' }; }); }
        else if (m === 'random-org') {
          status(o, 'random-org');
          p = atmN(max, count).then(function (v) { return { values: v, source: 'random-org' }; }, function () { status(o, 'fallback'); return { values: cryptoN(max, count), source: 'crypto' }; });
        } else { status(o, 'quantum'); p = preflight().then(function () { return quantumN(max, count); }).then(function (v) { return { values: v, source: 'quantum' }; }); }
        return p.catch(function (e) {
          return problem(e && e.kind, e && e.message).then(function (c) {
            if (c === 'cancel') { var ce = new Error('cancelled'); ce.cancelled = true; throw ce; }
            if (c !== 'retry') { m = c; setMethod(c); }
            return attempt();
          });
        });
      }
      return attempt();
    });
  }
  window.SPGo.random = {
    mount: mount, draw: draw, checkCount: checkCount, method: method, setMethod: setMethod, load: load, text: T,
    onChange: function (f) { changeFns.push(f); },
    label: function (src) { return T('label.' + src) || src; },
    icon: function (src) { return T('method.' + src + '.icon') || ''; },
    fate: function (src) { return T('fate.' + src); },
    source: function (src) { return T('source.' + src) || src; }
  };
})();

/* IMAGE CACHE: the profile picture, the app / sub-app logos and every other small picture are kept on the device (IndexedDB) after the first load,
   so the next page / next login shows them at once. Pictures over 800 KB are left alone (splash images).
   Works on any <img> whose address is http(s), including the ones other scripts (spgo-core.js: profile picture) set later.
   SELF-HEALING: the copy kept on the device is only for speed. On EVERY page load the picture is fetched again in the background (a cheap "has it changed?" request),
   and if what comes back differs from the kept copy, the picture on the screen AND the kept copy are replaced. Why: an image host (postimages) sometimes answers with its own
   "image not found or was removed" picture when it is busy; that picture used to be kept for 7 days and a reload could not remove it (it lives in IndexedDB, not in the
   browser cache), so ONE browser showed a broken logo while another showed the real one. Now a wrong copy lasts for one page view at most. */
(function () {
  if (!window.indexedDB || !window.fetch || !window.MutationObserver || !window.URL) return;
  var DB = null, MAX = 800 * 1024, urls = {};
  function open() {
    if (DB) return DB;
    DB = new Promise(function (ok) {
      try {
        var q = indexedDB.open('spgo_img', 1);
        q.onupgradeneeded = function () { q.result.createObjectStore('i', { keyPath: 'u' }); };
        q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ok(null); };
      } catch (e) { ok(null); }
    });
    return DB;
  }
  function get(u) { return open().then(function (db) { return new Promise(function (ok) { if (!db) return ok(null); try { var r = db.transaction('i').objectStore('i').get(u); r.onsuccess = function () { ok(r.result || null); }; r.onerror = function () { ok(null); }; } catch (e) { ok(null); } }); }); }
  function put(rec) { return open().then(function (db) { if (!db) return; try { db.transaction('i', 'readwrite').objectStore('i').put(rec); } catch (e) {} }); }
  function store(u, old, img) {
    return fetch(u, { mode: 'cors', credentials: 'omit', cache: 'no-cache' }).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) {
      if (!(b && b.size > 0 && b.size <= MAX && /^image\//.test(b.type))) return;
      if (old && old.b && old.b.size === b.size && old.b.type === b.type) { put({ u: u, b: old.b, t: Date.now() }); return; }   // same picture: nothing to change
      put({ u: u, b: b, t: Date.now() });
      if (old && img && /^blob:/.test(img.getAttribute('src') || '')) {                                                         // a different picture than the kept copy: show the new one now
        var o = URL.createObjectURL(b); urls[u] = o; img.setAttribute('data-spc', o); img.src = o;
      }
    }).catch(function () {});
  }
  function handle(img) {
    var u = img.getAttribute('src') || '';
    if (!/^https?:\/\//i.test(u) || img.getAttribute('data-spc') === u) return;
    img.setAttribute('data-spc', u);
    get(u).then(function (rec) {
      if (rec && rec.b) {
        if ((img.getAttribute('src') || '') === u) {
          var o = urls[u] || (urls[u] = URL.createObjectURL(rec.b));
          img.setAttribute('data-spc', o); img.src = o;                         // shown at once from the device
        }
        store(u, rec, img);                                                       // and checked again in the background, every time
      } else store(u);                                                            // first time: keep a copy for next time
    });
  }
  function scan(root) { if (root.tagName === 'IMG') handle(root); else if (root.querySelectorAll) Array.prototype.forEach.call(root.querySelectorAll('img[src]'), handle); }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === 'attributes') { if (m.target.tagName === 'IMG') handle(m.target); }
      else Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) scan(n); });
    });
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
  if (document.body) scan(document.body); else document.addEventListener('DOMContentLoaded', function () { scan(document.body); });
})();

/* ==========================================================================================================
   DATE PILLARS (the Chinese date labels)  -  ONE rule for ALL apps.  Looks: .sp-pillars ... in spgo-core.css
   THE RULE   : with an hour  -> Hour, Day, Month, Year (left to right), no 12DO.
                without hour  -> Day, Month, Year, then 12DO (below, or in the same row when compact:true).
   USE        : box.appendChild(SPGo.pillars({ day:'甲子', month:'庚子', year:'丙午', hour:'戊辰' (optional), twelveDO:'建' (optional),
                                                compact:false, clock:false, capHan:false, gloss:function(text){ return element } }));
                gloss = the app's own function that returns the Chinese label (with its colours / Han Viet). Without it a plain label is made.
   GRIDS      : an app that lays the labels out in its own grid (e.g. Tenjiku) takes the order from SPGo.pillarKeys(hasHour)
                and the captions from SPGo.pillarCaption(key), so the order still comes from here.
   TO CHANGE THE ORDER : change PILLAR_ORDER below - every app follows.
   ========================================================================================================== */
(function () {
  window.SPGo = window.SPGo || {};
  var PILLAR_ORDER = { withHour: ['hour', 'day', 'month', 'year'], noHour: ['day', 'month', 'year'] };
  var CAP = { hour: 'Hour', day: 'Day', month: 'Month', year: 'Year' }, HAN = { hour: '時', day: '日', month: '月', year: '年' };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  window.SPGo.pillarKeys = function (hasHour) { return (hasHour ? PILLAR_ORDER.withHour : PILLAR_ORDER.noHour).slice(); };
  window.SPGo.pillarCaption = function (key) { return CAP[key] || key; };
  window.SPGo.pillarHan = function (key) { return HAN[key] || ''; };
  window.SPGo.pillars = function (o) {
    o = o || {};
    var hasHour = !!o.hour, gl = o.gloss || function (t) { return el('div', 'han sp-han', t); };
    var root = el('div', 'sp-pillars'), row = el('div', 'sp-pillars-row');
    function cap(txt, han) { var c = el('div', 'sp-cap'); if (han) { c.appendChild(el('span', 'han', han)); c.appendChild(document.createTextNode(' ')); } c.appendChild(document.createTextNode(txt)); return c; }
    window.SPGo.pillarKeys(hasHour).forEach(function (k) {
      if (!o[k]) return;
      var b = el('div', 'sp-pillar'); b.appendChild(cap(CAP[k], o.capHan ? HAN[k] : '')); b.appendChild(gl(o[k])); row.appendChild(b);
    });
    root.appendChild(row);
    if (!hasHour && o.twelveDO) {
      var d = el('div', o.compact ? 'sp-pillar sp-pillar--12do' : 'sp-pillar sp-12do'), g = gl(o.twelveDO), h = g.querySelector ? g.querySelector('.han') : null;
      d.appendChild(cap('12DO', ''));
      if (h) { if (!h.style.color) { h.style.color = 'var(--color-message)'; h.classList.add('glow-crisp'); } h.style.fontFamily = 'var(--font-han-2)'; }   // 12DO is secondary: light blue unless a colour rule already painted it
      d.appendChild(g);
      if (o.compact) row.appendChild(d); else root.appendChild(d);
    }
    if (o.clock && window.SPGo.clock) root.appendChild(window.SPGo.clock());
    return root;
  };
})();
