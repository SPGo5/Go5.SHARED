/* ==========================================================================================================
   spgo-screenshot.js  -  SPGo SHARED MODULE   (repo Go5.SHARED; loaded by spgo-extras.js, never by an app)
   WHAT IT IS : SPGo.screenshot(): the saved picture of the screen on show.
   ORDER      : after kit   (the list and the order are in spgo-extras.js)
   TO CHANGE  : this file.
   NOTE       : the names this module lends to other modules and borrows from them are listed right below. Nothing else is shared.
   ========================================================================================================== */
(function () {
  'use strict';
  window.SPGo = window.SPGo || {};
  var KIT = (window.SPGo.__k = window.SPGo.__k || {});     // the private bag where modules lend each other a few names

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
        if (document.documentElement.classList.contains('sp-compact')) { var cc3 = p.querySelector('#profile-corner-code, div'); if (cc3 && !p.querySelector('img[style*="display: none"]')) cc3.remove(); }   // phone: only the picture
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

})();
