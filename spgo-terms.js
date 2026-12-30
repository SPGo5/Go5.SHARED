/* ==========================================================================================================
   spgo-terms.js  -  SPGo SHARED MODULE   (repo Go5.SHARED; loaded by spgo-extras.js, never by an app)
   WHAT IT IS : Vedic terms (planets, signs, houses), symbols, sign lords, key|link files, the Info Box of a term, star info, text colour rules, the More-Details link.
   ORDER      : after kit   (the list and the order are in spgo-extras.js)
   TO CHANGE  : words -> Fuki-*.txt, textcolors.txt; behaviour -> this file.
   NOTE       : the names this module lends to other modules and borrows from them are listed right below. Nothing else is shared.
   ========================================================================================================== */
(function () {
  'use strict';
  window.SPGo = window.SPGo || {};
  var KIT = (window.SPGo.__k = window.SPGo.__k || {});     // the private bag where modules lend each other a few names
  // ── borrowed from other modules ──
  function mkEl() { return KIT.mkEl.apply(this, arguments); }
  function uiLoad() { return KIT.uiLoad.apply(this, arguments); }
  function say() { return KIT.say.apply(this, arguments); }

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
      if (e.kind === 'class' || e.kind === 'label') return;     // classes and wording labels are not symbols to put in front of a name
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
    return Promise.all([window.SPGo.vedicLoad(kind), window.SPGo.symbolsLoad(), window.SPGo.signLordsLoad(), window.SPGo.links(), window.SPGo.vedicLoad('planets')]).then(function (res) {   // planets are loaded too: the Lord / Bhava Karaka inside the box are pressable planets
      var r = vedicRow(kind, label); if (!r) return null;
      var links = res[3], node = mkEl('div', 'sp-planet sp-vinfo'), shown, nm;
      if (kind === 'houses') shown = window.SPGo.houseSym(label).replace(/^.*?(\uD83C\uDFE1\d{1,2}).*$/, '$1'); else shown = window.SPGo.sym(label);
      nm = mkEl('span', 'sp-impact sp-planet-name');
      if (r.img) { var im = mkEl('img', 'sp-planet-img'); im.alt = ''; im.src = r.img; nm.appendChild(im); }
      nm.appendChild(document.createTextNode(shown)); node.appendChild(nm);
      if (r.sa || (r.ro && kind !== 'houses')) node.appendChild(mkEl('span', 'sp-sa', (kind === 'houses' ? r.sa : (r.sa + ' ' + r.ro).trim())));   // houses: the 3rd column is the Bhava Karaka (planets), not a spelling
      if (kind === 'houses' && r.ro) {                             // Bhava Karaka: Jupiter, Sun …  (each planet pressable); the words come from Fuki-Symbols.txt  (label | karaka | | Bhava Karaka)
        var kl = mkEl('span', 'sp-vinfo-line'), ke = symOf('label', 'karaka'); kl.appendChild(document.createTextNode((ke ? ke.name : 'Bhava Karaka') + ': '));
        r.ro.split(/\s*(?:,|&|\band\b)\s*/i).filter(Boolean).forEach(function (pl, i) { if (i) kl.appendChild(document.createTextNode(', ')); kl.appendChild(window.SPGo.planetLink(pl.charAt(0).toUpperCase() + pl.slice(1).toLowerCase())); });
        node.appendChild(kl);
      }
      if (kind === 'signs') {
        if (r.x) node.appendChild(mkEl('span', 'sp-vinfo-line', r.x));
        var ls = window.SPGo.signLords(label);
        if (ls.length) { var ll = mkEl('span', 'sp-vinfo-line', ls.length > 1 ? 'Lords: ' : 'Lord: '); ls.forEach(function (l, i) { if (i) ll.appendChild(document.createTextNode(', ')); ll.appendChild(window.SPGo.planetLink(l)); }); node.appendChild(ll); }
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
})();
