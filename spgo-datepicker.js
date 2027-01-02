/* ==========================================================================================================
   spgo-datepicker.js  -  SPGo SHARED MODULE   (repo Go5.SHARED; loaded by spgo-extras.js, never by an app)
   WHAT IT IS : SPGo.datePicker() (Day / Month / Year + calendar pop-up) and the hour buttons.
   ORDER      : after kit   (the list and the order are in spgo-extras.js)
   TO CHANGE  : words -> ui.txt, hours.txt; behaviour -> this file.
   NOTE       : the names this module lends to other modules and borrows from them are listed right below. Nothing else is shared.
   ========================================================================================================== */
(function () {
  'use strict';
  window.SPGo = window.SPGo || {};
  var KIT = (window.SPGo.__k = window.SPGo.__k || {});     // the private bag where modules lend each other a few names
  // ── lent to other modules ──
  KIT.txtLines = txtLines;
  KIT.keycapWatch = keycapWatch;

  // ── 6. Date picker: [📅] [Day] [Month] [Year] buttons — each opens a grid of buttons (no drop-downs) + monthly calendar pop-up. Look: .sp-dp / .sp-cal in spgo-core.css ──
  // var dp = SPGo.datePicker({ mount: element, label: 'Or pick another date:', onPick: function (y, m, d) {…},
  //                            selected: function () { return {y, m, d} or null }, weekStart: 1,
  //                            yearOnly: true   -> only the Year button: choose a year and onLookup(y) runs AT ONCE (no 🔍 icon; used by Fuki). A picker with Y/M/D keeps its 🔍.
//                            onLookup: function (y, m, d) {…}   -> a 🔍 icon button at the end of the row (the ONLY look-up control; dp.busy(true/false) greys it while searching),
  //                            years: { mode: 'current' | 'center', center: 1984, min: 1900, max: 2099,
  //                                     available: function (force) { return Promise → [years that exist] }, cacheKey: 'x', note: 'n.a.y' } })
  //   onPick   = a day chosen in the calendar.     dp.get() = {y,m,d}.     dp.set(y,m,d)     dp.close()
  //   years.mode 'current' (default): the Year grid starts with this year (top left, lime) and goes back to years.min; scroll for more.
  //                  FUTURE years (the data reaches next year or later): next year is leftmost of its row, this year right beside it; the row above ends with next year +1;
  //                  the default view shows that row first, scroll up for the rest.
  //   years.mode 'center': years.min … years.max, opened with years.center in the middle of the 5x5 window (used by 2Hs: 1984, 1900–2099).
  //   years.available (optional): years not in the returned list are disabled with the note under them. The answer is saved (localStorage, cacheKey), asked again at most once a day
  //   and at once when the ⟳ button above the year grid is pressed ("Checking for available years. Please wait…").
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var ARROWS = {
    yy_l: '<path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/>', m_l: '<path d="m15 18-6-6 6-6"/>',
    m_r: '<path d="m9 18 6-6-6-6"/>', yy_r: '<path d="m6 17 5-5-5-5"/><path d="m13 17 5-5-5-5"/>'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ARROWS[k] + '</svg>'; }
  var SYNC_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 10.5a8 8 0 0 1 13.6-3.6L20 8.8"/><path d="M20 4.5v4.3h-4.3"/><path d="M19.5 13.5a8 8 0 0 1-13.6 3.6L4 15.2"/><path d="M4 19.5v-4.3h4.3"/></svg>';
  // The years that have data (one tab per year in the spreadsheet, via the backend action kosameYears). Use:  years: SPGo.yearsOpt()
  window.SPGo.yearsOpt = function (kind) {
    // kind: 'kosame' (default, spreadsheet KOSAME_SHEET_ID) · 'hours' (Jikan, HOURS_SHEET_ID) · 'kami' (no backend: from 2022 to next year) · 'botanY' | 'botanM' | 'botanD3' | 'botanD5' | 'botanH' (DSS Botan charts, action botanYears&chart=Y|M|D3|D5|H)
    if (kind === 'kami') return { mode: 'current', min: 2022, max: new Date().getFullYear() + 1, note: 'n.a.y' };
    var bt = /^botan(Y|M|D3|D5|H)$/.exec(kind || ''), act = kind === 'hours' ? 'hoursYears' : bt ? 'botanYears&chart=' + bt[1] : 'kosameYears', key = kind === 'hours' ? 'hours' : bt ? kind : 'kosame';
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
    function yearTop() { var t = yMax; if (yMode === 'current' && avail) avail.forEach(function (y) { if (y > t) t = y; }); return t; }   // the newest year that can be shown (data may reach next year)
    function yearList() {
      var a = [], y, top = yearTop();
      if (yMode === 'center') { for (y = yMin; y <= yMax; y++) a.push(y); } else { for (y = top; y >= yMin; y--) a.push(y); }
      return a;
    }
    function futurePad() { var top = yearTop(); return (yMode === 'current' && top > thisYear) ? (5 - ((top - (thisYear + 1)) % 5)) % 5 : 0; }   // future years exist: next year starts a row (leftmost), this year right beside it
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
        else pad = futurePad();                                                        // current mode with future years: blank cells in front so that next year is leftmost of its row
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
        scrollYears(tgt);
      }
    }
    function scrollYears(tgt) {
      gScroll.scrollTop = 0;
      if (!tgt) return;
      var ce = tgt.parentNode, rowH = ce.offsetHeight + 8;
      if (yMode === 'current' && yearTop() > thisYear && vy === thisYear) {                  // default view with future years: first row = the future years ending at next year +1, second row = next year, this year, …
        var nx = gGrid.querySelector('[data-v="' + (thisYear + 1) + '"]');
        if (nx) { gScroll.scrollTop = Math.max(0, nx.parentNode.getBoundingClientRect().top - gScroll.getBoundingClientRect().top - rowH); return; }
      }
      gScroll.scrollTop = Math.max(0, ce.getBoundingClientRect().top - gScroll.getBoundingClientRect().top - 2 * rowH);   // the chosen / centre year in the middle row of the 5 rows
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
        if (gp.style.display === 'flex' && curField === 'y') { var keep = gScroll.scrollTop; drawGrid('y'); gScroll.scrollTop = keep; if (!touched) scrollYears(gGrid.querySelector('.is-on') || gGrid.querySelector('.is-now')); }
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
    var ckT = ck ? ck + '_t' : '', lastAsk = 0;
    if (ckT) { try { lastAsk = parseInt(localStorage.getItem(ckT) || '0', 10) || 0; } catch (e) {} }
    if (YO.available && (!avail || Date.now() - lastAsk > 864e5)) { if (ckT) { try { localStorage.setItem(ckT, String(Date.now())); } catch (e) {} } loadYears(false); }   // first time ever, then at most once a day (a new year tab appears by itself); the ⟳ button asks at once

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
  // ── 13. Chinese calendar lists, ONE copy for every app ──
  // SPGo.solarTermList()  -> Promise of the 24 solar terms [{ no, zh, m, d }] (no 1 = 立春 ... 24 = 大寒; m/d = the AVERAGE Gregorian month/day; the exact date and time of a year come from the 24JQs lookup)
  //                          from Go5.SHARED/solar-terms.txt.   The 12 JIE terms (odd numbers) start the 12 solar months: month n (1 = 寅 ... 12 = 丑) starts with term 2n-1.
  // SPGo.solarTermText(t) -> "about 4 Feb".        SPGo.solarTermBuiltin() -> the same list at once (used until the txt has loaded).
  // SPGo.baguaList()      -> Promise of the 8 trigrams [{ dir, zh, en }] (NW 乾, N 坎, NE 艮, E 震, SE 巽, S 離, SW 坤, W 兌) from Go5.SHARED/bagua.txt.   SPGo.baguaBuiltin() -> at once.
  var TERMS_BUILTIN = [[1,'立春',2,4],[2,'雨水',2,19],[3,'驚蟄',3,5],[4,'春分',3,20],[5,'清明',4,5],[6,'穀雨',4,20],[7,'立夏',5,5],[8,'小滿',5,21],[9,'芒種',6,5],[10,'夏至',6,21],[11,'小暑',7,7],[12,'大暑',7,22],
    [13,'立秋',8,7],[14,'處暑',8,23],[15,'白露',9,7],[16,'秋分',9,23],[17,'寒露',10,8],[18,'霜降',10,23],[19,'立冬',11,7],[20,'小雪',11,22],[21,'大雪',12,7],[22,'冬至',12,21],[23,'小寒',1,5],[24,'大寒',1,20]];
  var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  window.SPGo.solarTermBuiltin = function () { return TERMS_BUILTIN.map(function (r) { return { no: r[0], zh: r[1], m: r[2], d: r[3] }; }); };
  window.SPGo.solarTermList = function () {
    return window.__spTxt('/Go5.SHARED/solar-terms.txt').then(function (t) {
      var rows = txtLines(t == null ? '' : t).filter(function (p) { return p[0] && p[1] && p[2] && p[3]; }).map(function (p) { return { no: parseInt(p[0], 10), zh: p[1], m: parseInt(p[2], 10), d: parseInt(p[3], 10) }; });
      return rows.length === 24 ? rows : window.SPGo.solarTermBuiltin();
    });
  };
  window.SPGo.solarTermText = function (t) { return 'about ' + t.d + ' ' + MON3[t.m - 1]; };
  var BAGUA_BUILTIN = [['NW', '乾', 'Heaven'], ['N', '坎', 'Water'], ['NE', '艮', 'Mountain'], ['E', '震', 'Thunder'], ['SE', '巽', 'Wind'], ['S', '離', 'Fire'], ['SW', '坤', 'Earth'], ['W', '兌', 'Lake']];
  window.SPGo.baguaBuiltin = function () { return BAGUA_BUILTIN.map(function (r) { return { dir: r[0], zh: r[1], en: r[2] }; }); };
  window.SPGo.baguaList = function () {
    return window.__spTxt('/Go5.SHARED/bagua.txt').then(function (t) {
      var rows = txtLines(t == null ? '' : t).filter(function (p) { return p[0] && p[1]; }).map(function (p) { return { dir: p[0], zh: p[1], en: p[2] || '' }; });
      return rows.length === 8 ? rows : window.SPGo.baguaBuiltin();
    });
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
})();
