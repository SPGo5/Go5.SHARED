/* ==========================================================================================================
   spgo-header.js  -  SPGo SHARED MODULE   (repo Go5.SHARED; loaded by spgo-extras.js, never by an app)
   WHAT IT IS : the headers (SPGo.header): app header, page headers, glow guard.
   ORDER      : after kit, nav, menu   (the list and the order are in spgo-extras.js)
   TO CHANGE  : texts -> Header_App.txt, Header_SubApp.txt; behaviour -> this file.
   NOTE       : the names this module lends to other modules and borrows from them are listed right below. Nothing else is shared.
   ========================================================================================================== */
(function () {
  'use strict';
  window.SPGo = window.SPGo || {};
  var KIT = (window.SPGo.__k = window.SPGo.__k || {});     // the private bag where modules lend each other a few names
  // ── borrowed from other modules ──
  function readTxt() { return KIT.readTxt.apply(this, arguments); }
  function clean() { return KIT.clean.apply(this, arguments); }
  function trailRender() { return KIT.trailRender.apply(this, arguments); }

  // ── 9. HEADERS ──
  // APP HEADER  (Header_App.txt:  name | …   logo | https://…png   sub | …   logo-scale | 1)
  //   • dormant: only the app logo, small, floating at the top centre of every page (tap = the app's home page)
  //   • full (logo + name + sub-line) on the login page, and on every loading / busy screen: centred in the upper half, the status text on the middle line
  //   • a sub-line can have 2+ lines: type \n (backslash and the letter n) where the line breaks:   sub | DS (iii) Ajisai\nVA (i) Fuki   (works in Header_SubApp.txt too)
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
  // sub-line: type \n (backslash + n) inside the text for a new line   e.g.  DS (iii) Ajisai\nVA (i) Fuki
  function subText(el, t) {
    el.textContent = ''; String(t).split(/\\n/).forEach(function (part, i) { if (i) el.appendChild(document.createElement('br')); el.appendChild(document.createTextNode(part.trim())); });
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
    if (sub) { var sb = document.createElement('div'); sb.className = 'sp-header-sub'; subText(sb, sub); el.appendChild(sb); }
    watchGlow(el);
  }
  function screenOf(el) { var e = el; while (e && !(e.classList && e.classList.contains('screen'))) e = e.parentElement; return e; }
  var appHdr = { name: '', logo: '', sub: '' };
  // full App Header inside a loading screen / busy overlay (centred in the upper half; the status text sits on the middle line)
  function addFullHeader(host) {
    if (!host || host.querySelector(':scope > .sp-apphdr-full')) return;
    var d = document.createElement('div'); d.className = 'sp-apphdr-full';
    d.innerHTML = '<div class="sp-header-name"></div>' + (appHdr.logo ? '<img class="sp-apphdr-logo" alt="">' : '') + '<div class="sp-header-sub"></div>';
    mixText(d.querySelector('.sp-header-name'), appHdr.name); subText(d.querySelector('.sp-header-sub'), appHdr.sub);
    if (appHdr.logo) d.querySelector('img').src = clean(appHdr.logo);
    host.classList.add('sp-apphdr-host'); host.insertBefore(d, host.firstChild);
  }
  function dormantLogo() {
    var el = document.getElementById('sp-app-logo'), box = document.getElementById('sp-trail');
    if (!appHdr.logo) { if (box) box.style.display = 'none'; return; }
    if (!box) { box = document.createElement('div'); box.id = 'sp-trail'; document.body.appendChild(box); }
    if (!el) {
      el = document.createElement('img'); el.id = 'sp-app-logo'; el.alt = 'Home'; el.setAttribute('role', 'button');
      el.addEventListener('click', function () { if (KIT.guardCfg && KIT.guardCfg.home && typeof window.goTo === 'function') window.goTo(KIT.guardCfg.home); });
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
      if (u && appHdr.sub) subText(u, appHdr.sub);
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
})();
