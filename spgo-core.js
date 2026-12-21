/* ==========================================================================================================
   spgo-core.css  -  SPGo SHARED LOOKS          (lives in repo: Go5.SHARED   -   ONE copy for ALL apps)
   WHAT IT IS : every shared look: fonts, buttons (.sp-btn, glowing .sp-tappable), header, footer, settings box,
                pop-ups, date picker, hour buttons, randomness row, page background + dimming (--page-dim), screens.
   LOADED BY  : each app's index.html with one <link> line. Never paste a copy of it into an app.
   WORKS WITH : spgo-extras.js (builds the pieces these looks dress), the .txt files in Go5.SHARED (colours, words).
   TO CHANGE  : colours and sizes that are meant to be adjusted -> ui.txt.   Anything else -> this file.
                An app may add its own small <style> only for what exists in that app alone.
   NOTE       : this note is only a comment. It does nothing and can be left as it is.
   ========================================================================================================== */
@import url('https://fonts.googleapis.com/css2?family=Quattrocento+Sans:wght@400;700&family=EB+Garamond:wght@400;500&family=Love+Ya+Like+A+Sister&family=New+Tegomin&family=Satisfy&display=swap');   /* Quattrocento Sans = UI instructional text, EB Garamond = UI status text (must stay the first rule) */
/* Global touch feedback — every button gets a press feel */
button:active, a.card:active, [onclick]:active {
  opacity: 0.75 !important;
  transform: scale(0.96) !important;
  transition: opacity 0.08s, transform 0.08s !important;
}

/* Profile pic top-right */
#profile-corner {
  position: fixed;
  top: calc(var(--space-edge) + 34px + var(--space-in-block));            /* the right-hand menu: exit (top), profile, screenshot camera — equal gaps (see .sp-exit / .sp-cam) */
  right: calc(var(--space-edge) - 8px);   /* 50 px box: its centre line = the centre line of exit / camera */
  width: 50px;          /* fixed box: picture + code label centred in it, exit/camera share its centre line */
  z-index: 9999;
  display: none;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
#profile-corner img {
  box-sizing: border-box;
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(0,191,255,0.5);
  box-shadow: 0 0 10px rgba(0,191,255,0.3);
}
#profile-corner img.flower-pic {
  border-radius: 0;
  border: none;
  background: transparent;
  object-fit: contain;
  box-shadow: none;
  filter: drop-shadow(0 0 6px rgba(0,191,255,0.7)) drop-shadow(0 0 14px rgba(0,191,255,0.4));
  width: 42px;
  height: 42px;
}
#profile-corner-code {
  font-family: 'Cinzel', serif;
  font-size: 9px;
  letter-spacing: 0.08em;
  color: rgba(0,191,255,0.7);
  margin-top: 3px;
  max-width: 50px;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Logout popup */
#logout-popup {
  position: fixed;
  top: calc(var(--space-edge) + 34px + var(--space-in-block));
  right: var(--space-edge);
  z-index: 9999;
  background: rgba(0,0,60,0.97);
  border: 1px solid rgba(0,191,255,0.35);
  border-radius: 12px;
  padding: 14px 18px;
  display: none;
  flex-direction: column;
  gap: 10px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.5);
  min-width: 160px;
}
#logout-popup button {
  background: none;
  border: 1px solid rgba(255,80,80,0.5);
  color: rgba(255,150,150,0.9);
  font-family: 'Cinzel', serif;
  font-size: 12px;
  letter-spacing: 0.1em;
  padding: 10px 14px;
  border-radius: 8px;
  cursor: pointer;
  text-align: left;
}
#logout-popup button:active { opacity: 0.7; }

/* ============================================================
   RESET & VARIABLES
   ============================================================ */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }

:root {
  /* ── Base palette ── */
  --navy: #000073;
  --navy-dark: #00004a;
  --sky: #00BFFF;
  --white: #ffffff;
  --dim: rgba(255,255,255,0.12);
  --dim2: rgba(255,255,255,0.06);
  --border: rgba(0,191,255,0.25);
  --border-dim: rgba(255,255,255,0.08);
  --text: #ffffff;
  --text-mid: rgba(255,255,255,0.5);
  --text-dim: rgba(255,255,255,0.35);
  --red: #ff0000;
  --green: #00cc44;
  --gold: #FFD700;
  --pink: #F3ABB6;
  --purple: #E0B0FF;
  --grey-text: #D0D2CF;

  /* ── Design tokens: node type colours ── */
  --color-hub-bg:        #000073;
  --color-hub-border:    #00BFFF;
  --color-hub-glow:      rgba(0,191,255,0.5);
  --color-portal-bg:     #0CDD08;
  --color-portal-border: #09AA05;
  --color-portal-glow:   rgba(12,221,8,0.5);
  --color-ext-bg:        #E0B0FF;
  --color-ext-border:    #8833CC;
  --color-ext-glow:      rgba(136,51,204,0.5);
  --color-tool-bg:       #00BFFF;
  --color-tool-border:   #0090CC;
  --color-tool-glow:     rgba(0,191,255,0.6);
  --color-screen-bg:     #E8E8FF;
  --color-screen-border: #4455AA;
  --color-screen-glow:   rgba(68,85,170,0.45);

  /* ── Design tokens: result box (same shade as the main-screen cards) ── */
  --color-result-bg:     var(--dim);
  --color-result-border: var(--border);

  /* ── Design tokens: typography ── */
  --font-name1:          'Cinzel', serif;
  --font-name2:          'Grey Qo', cursive;
  --color-name2:         #e0b0ff;
  --font-oracle:         'Corinthia', cursive;

  /* ── THREE TEXT ROLES (apply the class; never restyle these locally) ──
     1. UI instructional text  .sp-hint    "Tap anywhere outside to close", "Swipe left to see more"…   Quattrocento Sans 12px, light grey, centred, 12px below the pop-up (.sp-warn = same text in red, for warnings)
     2. Handwritten content    .sp-hand    questions, saved questions, advice, personal messages…       Corinthia #00E5FF, line-height 1.5, no bold/italic
     3. UI status text         .sp-status  Loading…, Saving…, No results found, Something went wrong…  EB Garamond 18px #CCFF00 (screen-owning: --status-screen-size), line-height 1.4          */
  --hint-font:           'Quattrocento Sans', system-ui, sans-serif;   /* UI instructional text font — change it here (and add the font to the @import on line 1) */
  --status-font:         'EB Garamond', Georgia, serif;   /* UI status text font */
  --hand-font:           var(--font-oracle);               /* handwritten content font */
  --hint-size: 12px;     --hint-color: #B0B2C6;     /* lighter than the original #888888 so it reads on navy */
  --hand-color: #00E5FF; --hand-line: 1.5;
  --status-size: 18px;   --status-color: #CCFF00;     /* inline status text (errors, empty states) */
  --status-screen-size: 20px;    /* status text that owns the screen (Loading…, Scanning hours…, busy) */
  --font-hv:             'New Tegomin', serif;   /* ALL Han Viet text */
  --color-hv:            #9900ff;
  --font-pinyin:         'New Tegomin', serif;   /* ALL pinyin text */
  --color-pinyin:        #980000;
  --font-opinion:        'Love Ya Like A Sister', cursive;   /* the owner's own opinions / comments */
  --color-opinion:       #ff007f;
  --font-han:            'Klee One', 'Ma Shan Zheng', 'KaiTi', 'Kaiti SC', 'STKaiti', cursive;   /* all Chinese text */
  --color-gloss-hv:      #9900ff;   /* Han Viet line under Chinese */
  --color-gloss-en:      rgba(255,255,255,0.38);   /* English line under Chinese */
  --font-han-2:          'Iansui', 'Klee One', 'KaiTi', 'Kaiti SC', 'STKaiti', cursive;   /* 2nd Chinese font (e.g. 12DO) */
  --color-message:       #00E5FF;                  /* light blue of messages / info text (pop-up messages, 12DO...) */
  --color-warning:       #ff3b3b;                  /* bright warning red */
  --color-ext-name1:     #9900ff;
  --color-light-bg:      #f0efe9;                  /* light boxes / light buttons (not pure white) */
  --color-light-text:    var(--navy);              /* text on light boxes / buttons */
  --color-today:         var(--color-screen-border);   /* "Today" highlight: muted blue close to the background */
  --brand-glow:          203,255,192;              /* portal logo glow = #CBFFC0 (r,g,b). GYO overrides it locally. */

  /* ── Design tokens: bottom-edge gap (stamp / footer) — same on every screen ── */
  --stamp-gap:           12px;

  /* ── Design tokens: button geometry ── */
  --btn-radius:          10px;
  --btn-border-linked:   2.5px;
  --btn-border-default:  1.5px;
  --btn-bevel:           linear-gradient(180deg,
                           rgba(255,255,255,0.22) 0%,
                           rgba(255,255,255,0.05) 45%,
                           rgba(0,0,0,0.15) 100%);
}

html, body {
  font-family: 'Crimson Pro', Georgia, serif;
  background: var(--navy);
  color: var(--text);
  min-height: 100dvh;
  overflow-x: hidden;
  font-size: 16px;
}

/* ============================================================
   SCREEN SYSTEM
   ============================================================ */
.screen {
  display: none;
  flex-direction: column;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
  min-height: 100vh;
  min-height: 100dvh;
  padding: 0 20px 60px;
  background: radial-gradient(ellipse at 50% 20%, rgba(0,191,255,0.12) 0%, transparent 65%),
              linear-gradient(180deg, var(--navy) 0%, var(--navy-dark) 100%);
  animation: fadeIn 0.35s ease;
}
.screen.active { display: flex; }
/* Screens that end with the shared footer: the footer owns the bottom spacing,
   so the last line sits --stamp-gap above the bottom edge (same as the splash). */
.screen:has(> .portal-footer:last-child) { padding-bottom: 0; }

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes verifyPulse {
  0%,100% { opacity:0.7; transform:scale(1); filter:drop-shadow(0 0 14px rgba(0,191,255,0.5)); }
  50%      { opacity:1;   transform:scale(1.08); filter:drop-shadow(0 0 28px rgba(0,191,255,0.9)); }
}
@keyframes verifyDots {
  0%  { content:'Verifying'; }
  25% { content:'Verifying.'; }
  50% { content:'Verifying..'; }
  75% { content:'Verifying...'; }
}
#verify-text::after {
  content:'';
  animation: dotsAnim 1.2s steps(4,end) infinite;
}
@keyframes dotsAnim {
  0%  { content:''; }
  25% { content:'.'; }
  50% { content:'..'; }
  75% { content:'...'; }
}

/* ============================================================
   SHARED COMPONENTS
   ============================================================ */
.site-label {
  font-family: 'Cinzel', serif;
  font-size: 13px;
  letter-spacing: 0.2em;
  color: rgba(255,255,255,0.4);
  margin: 32px 0 20px;
  text-align: center;
}

.logo-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 12px;
}
.logo-wrap img {
  width: 80px;
  height: 80px;
  object-fit: contain;
  margin-bottom: 14px;
  filter: drop-shadow(0 0 18px rgba(0,191,255,0.5));
}
.logo-title {
  font-family: 'Cinzel', serif;
  font-size: 22px;
  letter-spacing: 0.2em;
  color: var(--sky);
  font-weight: 600;
}
.logo-sub {
  font-family: 'Cinzel', serif;
  font-size: 12px;
  letter-spacing: 0.15em;
  color: rgba(255,255,255,0.4);
  margin-top: 8px;
  text-align: center;
}

.screen-title {
  font-family: 'Cinzel', serif;
  font-size: 14px;
  letter-spacing: 0.15em;
  color: rgba(255,255,255,0.7);
  text-transform: uppercase;
  text-align: center;
  margin-bottom: 28px;
}

/* CARDS */
.cards {
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.card {
  background: var(--dim);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: background 0.25s, border-color 0.25s, transform 0.15s;
  -webkit-user-select: none;
  user-select: none;
  text-decoration: none;
  color: inherit;
}
.card:active { transform: scale(0.97); background: rgba(0,191,255,0.12); border-color: var(--sky); }
.card.grayed { opacity: 0.35; pointer-events: none; }
.card.external { cursor: pointer; }

.card-icon {
  width: 48px;
  flex-shrink: 0;
  text-align: center;
}
.card-icon img {
  width: 42px;
  height: 42px;
  object-fit: contain;
  display: block;
  margin: 0 auto;
}
.card-text { flex: 1; }
.card-title {
  font-family: 'Cinzel', serif;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--sky);
  margin-bottom: 3px;
}
.card-desc { font-size: 13px; color: rgba(255,255,255,0.5); }
.card-desc2 { font-size: 12px; color: var(--sky); margin-top: 4px; opacity: 0.7; }
.card-arrow { color: var(--sky); font-size: 20px; flex-shrink: 0; }
/* ── Node-type card colours — edit here to change globally ── */
.card-alias  { font-family: var(--font-name2); font-weight: 400; font-size: 16px; color: var(--color-name2); }
.oracle-text { font-family: var(--font-oracle); }
/* the three text roles (see :root) */
.sp-hint   { font-family: var(--hint-font); font-size: var(--hint-size); font-weight: 400; font-style: normal; line-height: 1.4; letter-spacing: 0; color: var(--hint-color); text-align: center; margin: 12px 0 0; text-transform: none; }
.sp-hint.sp-warn { color: var(--color-warning); }   /* a warning (often starts with ⚠️): same text, red */
.sp-hand   { font-family: var(--hand-font); font-weight: 400; font-style: normal; line-height: var(--hand-line); letter-spacing: 0; color: var(--hand-color); }
.sp-status { font-family: var(--status-font); font-size: var(--status-size); font-weight: 400; font-style: normal; line-height: 1.4; letter-spacing: 0; color: var(--status-color); }
.card.card-hub    { background: var(--color-hub-bg);    border-color: var(--color-hub-border);    box-shadow: 0 2px 12px var(--color-hub-glow); }
.card.card-portal { background: var(--color-portal-bg); border-color: var(--color-portal-border); box-shadow: 0 2px 12px var(--color-portal-glow); }
.card.card-ext    { background: var(--color-ext-bg);    border-color: var(--color-ext-border);    box-shadow: 0 2px 12px var(--color-ext-glow); }
.card.card-tool   { background: var(--color-tool-bg);   border-color: var(--color-tool-border);   box-shadow: 0 2px 12px var(--color-tool-glow); }
.card.card-screen { background: var(--color-screen-bg); border-color: var(--color-screen-border); box-shadow: 0 2px 12px var(--color-screen-glow); }
.card.card-hub    .card-title, .card.card-portal .card-title, .card.card-tool .card-title { color: #ffffff; }
.card.card-screen .card-title  { color: #000073; }
.card.card-screen .card-arrow  { color: rgba(0,0,115,0.6); }
.card.card-screen .card-desc   { color: rgba(0,0,80,0.75); }
.card.card-ext    .card-title   { color: var(--color-ext-name1); }
.card.card-hub    .card-arrow, .card.card-portal .card-arrow, .card.card-tool .card-arrow { color: rgba(255,255,255,0.7); }
.card.card-ext    .card-arrow   { color: var(--color-ext-border); }
.card.card-hub    .card-desc, .card.card-portal .card-desc, .card.card-tool .card-desc    { color: rgba(255,255,255,0.75); }
.card.card-ext    .card-desc    { color: rgba(80,0,120,0.85); }
.card.card-hub    .card-icon img, .card.card-portal .card-icon img, .card.card-tool .card-icon img { filter: brightness(1.1); }

/* CHINESE TEXT + GLOSS — universal.
   <div class="han-gloss"><div class="han">丙午</div><div class="han-gloss-hv">Bính Ngọ</div><div class="han-gloss-en">Bingwu</div></div>
   Skip any gloss line that is empty. Font and colours come from the --font-han / --color-gloss-* tokens in :root. */
.han { font-family: var(--font-han); }
.han2 { font-family: var(--font-han-2); }
/* WARNING TEXT — important notices. Put the warning sign in its own span so it is never italic. */
.warning-text { font-family: var(--hint-font); font-size: var(--hint-size); font-weight: 400; font-style: normal; line-height: 1.4; letter-spacing: 0; color: var(--color-warning); text-align: center; text-shadow: none; }   /* = .sp-hint.sp-warn */
/* CRISP GLOW — tight, strong glow right at the edge of the letters (coloured text on a dark background).
   .glow-crisp for coloured text, .glow-crisp-dark for black text (stronger white halo). */
.glow-crisp      { text-shadow: 0 0 1px #fff, 0 0 3px rgba(255,255,255,0.95), 0 0 6px rgba(255,255,255,0.45); }
.glow-crisp-dark { text-shadow: 0 0 1px #fff, 0 0 2px #fff, 0 0 4px #fff, 0 0 8px rgba(255,255,255,0.5); }

/* LIGHT BOX / LIGHT BUTTON — pop-ups and option buttons. Colours come from --color-light-bg / --color-light-text. */
.light-box { background: var(--color-light-bg) !important; color: var(--color-light-text) !important; color-scheme: light; }
.btn-light {
  -webkit-appearance: none; appearance: none; color-scheme: light;
  width: 100%; padding: 14px 12px; border-radius: 12px;
  font-family: 'Crimson Pro', serif; font-size: 19px; font-weight: 600;
  background: var(--color-light-bg) !important; color: var(--color-light-text) !important;
  border: 1px solid rgba(0,0,115,0.25); box-shadow: 0 2px 8px rgba(0,0,0,0.25); cursor: pointer;
}
.btn-light:disabled { opacity: 0.4; cursor: not-allowed; }

/* APP BRAND — title (Chinese-style font), logo, sub-title. Same order and fonts on EVERY screen.
   <div class="brand brand--md"><div class="brand-title">Kosame DSS</div><img class="brand-logo" src="…"><div class="brand-sub">DS (iii) Ajisai</div></div>
   Sizes: brand--lg (splash), brand--md (login, main), brand--sm (inner screens). Logo glow colour: --brand-glow (r,g,b) in :root, #CBFFC0 for portals. */
.brand { display: flex; flex-direction: column; align-items: center; text-align: center; width: 100%; }
.brand-title { font-family: 'Cinzel', var(--font-han); font-size: 30px; line-height: 1.15; color: var(--hdr-name-color, #f5f0e8); text-shadow: 0 0 8px rgba(255,245,80,0.8); }
.brand-logo {
  width: auto; object-fit: contain; height: 110px; margin: 12px 0 10px;
  filter: drop-shadow(0 0 8px rgba(var(--brand-glow),0.95)) drop-shadow(0 0 28px rgba(var(--brand-glow),0.55)) drop-shadow(0 0 60px rgba(var(--brand-glow),0.25));
}
.brand-sub { font-family: 'Cinzel', serif; font-size: 12px; letter-spacing: 0.2em; color: #e0b0ff; }
.brand--lg .brand-title { font-size: 48px; text-shadow: 0 0 8px rgba(255,245,80,0.9), 0 0 30px rgba(255,243,100,0.6); }
.brand--lg .brand-logo  { height: 190px; margin: 20px 0 16px; }
.brand--lg .brand-sub   { font-size: 14px; }
.brand--sm .brand-title { font-size: 16px; }
.brand--sm .brand-logo  { height: 37px; margin: 6px 0 4px; }
.brand--sm .brand-sub   { font-size: 8px; }

.han-gloss { display: flex; flex-direction: column; align-items: center; gap: 1px; text-align: center; line-height: 1.25; }
.han-gloss-hv { font-family: var(--font-hv); font-size: 12px; color: var(--color-gloss-hv); }
.han-gloss-en { font-family: 'Crimson Pro', serif; font-size: 11px; color: var(--color-gloss-en); }

/* RESULT BOX — universal container for result lists/panels.
   Same shade as .card (main-screen buttons). Edit the --color-result-* tokens in :root to change it everywhere. */
.result-box {
  background: var(--color-result-bg);
  border: 1px solid var(--color-result-border);
  border-radius: 16px;
  padding: 14px 18px;
}

/* INNER SCREEN HEADER */
.inner-header {
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 0 0 16px;      /* no top space of its own: the screen edge rule gives it */
  margin-bottom: 24px;
}
.back-btn {
  background: none;
  border: none;
  color: var(--sky);
  font-size: 26px;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  line-height: 1;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 6px;
}
.back-btn-label {
  font-family: 'Cinzel', serif;
  font-size: 10px;
  letter-spacing: 0.08em;
  color: rgba(0,191,255,0.75);
  text-transform: uppercase;
  white-space: nowrap;
  line-height: 1;
}
.inner-title {
  font-family: 'Cinzel', serif;
  font-size: 20px;
  letter-spacing: 0.15em;
  color: rgba(255,255,255,0.9);
  text-transform: uppercase;
  width: 100%;
  text-align: center;
}

/* SECTION DIVIDER */
.section-divider {
  width: 100%;
  max-width: 420px;
  height: 1px;
  background: rgba(255,255,255,0.08);
  margin: 8px 0;
}
/* Major divider — clear break between big parts of a screen */
.section-divider--major { background: rgba(255,255,255,0.2); margin: 24px 0; }

/* COLLAPSIBLE TOOLS SECTION */
.tools-section {
  width: 100%;
  max-width: 420px;
}
.tools-toggle {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 10px 0;
  -webkit-user-select: none;
  user-select: none;
}
.tools-toggle-label {
  font-family: 'Cinzel', serif;
  font-size: 12px;
  letter-spacing: 0.15em;
  color: var(--sky);
  opacity: 0.7;
  text-transform: uppercase;
}
.tools-toggle-arrow {
  color: var(--sky);
  font-size: 14px;
  opacity: 0.7;
  transition: transform 0.2s;
}
.tools-toggle-arrow.open { transform: rotate(90deg); }
.tools-inner {
  display: none;
  flex-direction: column;
  gap: 14px;
  padding-top: 8px;
}
.tools-inner.open { display: flex; }

/* VISIT COUNTER */
.visit-counter {
  margin-top: 60px;
  text-align: center;
}
.visit-label {
  font-family: 'Cinzel', serif;
  font-size: 12px;
  letter-spacing: 0.15em;
  color: rgba(255,255,255,0.35);
}
.visit-num {
  font-size: 22px;
  color: rgba(255,255,255,0.6);
  display: block;
  margin-top: 4px;
}

/* USER BADGE */
.user-badge {
  font-family: 'Cinzel', serif;
  font-size: 12px;
  letter-spacing: 0.1em;
  color: rgba(255,255,255,0.5);
  background: rgba(0,191,255,0.1);
  border: 1px solid rgba(0,191,255,0.25);
  border-radius: 20px;
  padding: 6px 14px;
  margin-bottom: 28px;
  margin-top: 8px;
}

/* BUTTONS */
.btn-primary {
  width: 75%;
  height: 56px;
  border-radius: 12px;
  background: var(--sky);
  color: var(--navy);
  border: none;
  font-family: 'Cinzel', serif;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.1em;
  cursor: pointer;
  transition: opacity 0.15s, transform 0.1s;
}
.btn-primary:hover { opacity: 0.9; }
.btn-primary:active { transform: scale(0.98); opacity: 0.8; }
.btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }

.btn-secondary {
  width: 75%;
  padding: 14px;
  border-radius: 10px;
  border: 1px solid rgba(0,191,255,0.3);
  background: transparent;
  color: rgba(255,255,255,0.4);
  font-family: 'Cinzel', serif;
  font-size: 12px;
  letter-spacing: 0.15em;
  cursor: pointer;
  margin-top: 12px;
  transition: border-color 0.2s, color 0.2s;
}
.btn-secondary:hover { border-color: var(--sky); color: rgba(255,255,255,0.7); }

/* FORM ELEMENTS */
.dropdown-wrap {
  width: 100%;
  max-width: 420px;
  margin-bottom: 16px;
}
.dropdown-label {
  font-family: 'Roboto', 'Crimson Pro', sans-serif;
  font-size: 12px;
  color: rgba(255,255,255,0.35);
  margin-bottom: 6px;
  display: block;
  text-align: center;
  letter-spacing: 0.05em;
}
.dropdown-wrap select, .search-input {
  width: 100%;
  height: 54px;
  border-radius: 10px;
  border: 2px solid rgba(0,191,255,0.3);
  background: rgba(0,0,0,0.35);
  color: var(--white);
  font-size: 14px;
  font-family: 'Crimson Pro', serif;
  padding: 0 16px;
  outline: none;
  appearance: none;
  cursor: pointer;
  transition: border-color 0.2s;
}
.dropdown-wrap select:focus, .search-input:focus { border-color: var(--sky); }
.dropdown-wrap .chevron {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--sky);
  pointer-events: none;
  font-size: 14px;
}
.dropdown-wrap { position: relative; }

/* RESULT IMAGE DISPLAY */
.chart-result {
  width: 100%;
  max-width: 420px;
  margin-top: 20px;
  text-align: center;
  display: none;
}
.chart-result.active { display: block; }
.chart-result img {
  width: 100%;
  border-radius: 12px;
  border: 1px solid var(--border);
}
.chart-na {
  padding: 40px;
  background: var(--dim2);
  border: 1px solid var(--border-dim);
  border-radius: 12px;
  color: var(--text-mid);
  font-family: 'Cinzel', serif;
  font-size: 13px;
  letter-spacing: 0.1em;
}

/* ============================================================
   SCREEN 0 — LOGIN
   ============================================================ */
#screen-B0-login .id-input {
  width: 100%;
  max-width: 420px;
  padding: 14px 16px;
  border: 2px solid rgba(0,191,255,0.3);
  border-radius: 12px;
  font-size: 16px;
  font-family: 'Cinzel', serif;
  letter-spacing: 0.1em;
  background: rgba(0,0,0,0.3);
  color: white;
  outline: none;
  text-align: center;
  text-transform: uppercase;
  display: none;
  margin-top: 14px;
}
#screen-B0-login .id-input::placeholder { color: rgba(255,255,255,0.25); }
#screen-B0-login .id-input:focus { border-color: var(--sky); }
#btn-go-id {
  width: 100%;
  max-width: 420px;
  padding: 14px;
  background: var(--sky);
  color: var(--navy);
  border: none;
  border-radius: 12px;
  font-family: 'Cinzel', serif;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.1em;
  cursor: pointer;
  display: none;
  margin-top: 10px;
}
.login-note {
  font-size: 13px;
  color: var(--text-mid);
  text-align: center;
  margin-top: 24px;
  max-width: 320px;
  line-height: 1.7;
}

/* ============================================================
   UNIVERSAL LOADING STATE — SPGo Super Portal Design System
   All loading/status text across the portal is "UI status text" (class sp-status / sp-loading):
   - Font: Inter Regular 13px, normal style (no italic / bold), line-height 1.4, colour #CCFF00
   - Animation: haircutPulse 1.2s ease-in-out infinite
   - Wording: short, sentence case: "Loading…", "Saving…", "No results found.", "Something went wrong."
   - Apply class "sp-loading" to any loading text element
   - Apply class "sp-loading-img" to any logo image shown while loading
   The verifying screen also follows this pattern.
   ============================================================ */
.sp-loading {
  font-family: var(--status-font) !important;
  font-style: normal !important; font-weight: 400 !important;
  font-size: var(--status-screen-size) !important; line-height: 1.2 !important; letter-spacing: 0 !important;
  color: var(--status-color) !important;
  animation: haircutPulse 1.2s ease-in-out infinite !important;
  text-align: center;
}
.sp-loading-img {
  animation: haircutGlowBlob 1.6s ease-in-out infinite !important;
}

@keyframes haircutGlowBlob {
  0%,100% { filter: drop-shadow(0 0 6px rgba(204,255,0,0.9)) drop-shadow(0 0 20px rgba(204,255,0,0.5)); transform: scale(1); }
  50%      { filter: drop-shadow(0 0 18px rgba(204,255,0,1)) drop-shadow(0 0 40px rgba(204,255,0,0.7)); transform: scale(1.07); }
}
@keyframes haircutPulse {
  0%,100% { opacity: 1; }
  50%      { opacity: 0.3; }
}

/* FLOATING "MORE BELOW" ARROW — added automatically by spgo-extras.js on any page longer than the screen.
   Glow colour = --brand-glow (#CBFFC0 for portals). */
.sp-more {
  position: fixed; right: var(--space-edge); bottom: 90px; z-index: 9990; width: 46px; height: 46px; border-radius: 50%;
  border: 1px solid rgba(var(--brand-glow),0.6); background: rgba(0,0,40,0.6) !important; color: rgb(var(--brand-glow)) !important;
  box-shadow: 0 0 12px rgba(var(--brand-glow),0.5);
  display: none; align-items: center; justify-content: center; cursor: pointer;
  -webkit-appearance: none; appearance: none; animation: spNudge 1.3s ease-in-out infinite;
}
.sp-more svg { width: 26px; height: 26px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
@keyframes spNudge { 0%,100% { transform: translateY(0); } 50% { transform: translateY(9px); } }

/* SPLASH IMAGE POOL (spgo-extras.js: SPGo.splash) */
.sp-splash-bg { background-size: cover; background-repeat: no-repeat; background-position: 50% 50%; background-color: #00004a; opacity: 0; transition: opacity 0.9s ease; }
.sp-splash-bg.sp-ready { opacity: 1; }
.sp-splash-bg.sp-pan { animation: spPan var(--sp-pan-dur, 30s) linear infinite alternate; }
@keyframes spPan { from { background-position: var(--sp-pos-from, 0% 50%); } to { background-position: var(--sp-pos-to, 100% 50%); } }
@media (prefers-reduced-motion: reduce) { .sp-splash-bg.sp-pan { animation: none; } }
/* Dimmed splash image behind an inner screen: give the screen class "sp-has-bg" and, as its first children,
   <div class="sp-page-bg"></div><div class="sp-page-bg-dim"></div> */
body { isolation: isolate; }
.screen.sp-has-bg { background: transparent; }
.sp-page-bg, .sp-page-bg-dim { position: fixed; inset: 0; z-index: -1; pointer-events: none; }
.sp-page-bg { background-size: cover; background-position: center; background-color: #00004a; }
.sp-page-bg-dim { background: rgba(0,0,40,var(--page-dim, 0.78)); }   /* ui.txt:  --page-dim | 0  = no dimming at all (test for blurry pictures) */

/* BUSY OVERLAY — universal "something is running" screen: dims the page, centred glowing text with running dots.
   Markup (once per page):  <div id="x" class="sp-busy"><div class="sp-busy-text">Searching</div></div>
   Show / hide by adding / removing the class "show". Glow colour = --brand-glow (#CBFFC0 for portals). Do not type the dots. */
.sp-busy { display: none; position: fixed; inset: 0; z-index: 99996; background: rgba(0,0,30,0.78); align-items: center; justify-content: center; flex-direction: column; }
.sp-busy.show { display: flex; }
.sp-busy-text {
  font-family: var(--status-font); font-style: normal; font-weight: 400; font-size: var(--status-screen-size); line-height: 1.2; letter-spacing: 0;
  color: var(--status-color);
  animation: spBusyPulse 1.4s ease-in-out infinite;
}
.sp-busy-text::after { content: ''; display: inline-block; width: 1.3em; text-align: left; animation: dotsAnim 1.2s steps(4,end) infinite; }
@keyframes spBusyPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.55; } }
.fcs-container { border-radius:12px; overflow:hidden; border:1px solid rgba(255,255,255,0.12); margin-bottom:16px; background:rgba(255,255,255,0.04); }
.fcs-section-label { font-family:'Cinzel',serif; font-size:13px; letter-spacing:0.15em; color:#ffffff; text-transform:uppercase; text-align:center; margin-bottom:12px; padding-top:8px; border-top:1px solid rgba(255,255,255,0.1); }
.fcs-row { display:flex; flex-direction:row; align-items:stretch; gap:0; margin-bottom:0; border-radius:0; overflow:hidden; border:none; border-bottom:1px solid rgba(255,255,255,0.06); background:transparent; }
.fcs-row:last-child { border-bottom:none; }
.fcs-emoji-box { width:64px; min-width:64px; background:transparent; display:flex; align-items:center; justify-content:center; flex-wrap:wrap; padding:8px; gap:2px; font-size:18px; line-height:1.3; border-right:1px solid rgba(255,255,255,0.07); }
.fcs-mr-box { flex:1; background:transparent; padding:12px 14px; display:flex; flex-direction:column; justify-content:center; gap:3px; }
.fcs-cn { font-family:'Noto Serif TC',serif; font-size:15px; font-weight:700; color:#ff6666; line-height:1.3; }
.fcs-vn { font-family:'Noto Serif TC',serif; font-size:13px; color:#cc88ff; line-height:1.3; }
.fcs-en { font-family:'Roboto',sans-serif; font-size:12px; color:#ffffff; opacity:0.85; line-height:1.3; }
.fcs-check-box { width:32px; min-width:32px; background:rgba(0,0,0,0.2); display:flex; align-items:center; justify-content:center; font-size:16px; color:#00cc44; }

/* ============================================================
   PORTAL FOOTER
   ============================================================ */
.portal-footer {
  width: 100%;
  max-width: 420px;
  text-align: center;
  padding: 28px 16px calc(var(--stamp-gap) + env(safe-area-inset-bottom, 0px));
  margin-top: auto;
  border-top: 1px solid rgba(255,255,255,0.08);
}
.footer-credit {
  font-family: 'Cinzel', serif;
  font-size: 10px;
  letter-spacing: 0.12em;
  color: rgba(255,255,255,0.3);
  margin-bottom: 5px;
}
.footer-copy {
  font-family: 'Cinzel', serif;
  font-size: 9px;
  letter-spacing: 0.1em;
  color: rgba(255,255,255,0.18);
}

/* ============================================================
   VERSION STAMP  ("Last Updated: …")
   Filled automatically by spgo-core.js from document.lastModified.
   Usage: <div class="version-stamp"></div>
     inside .portal-footer          → last line of the footer
     + class version-stamp--abs     → pinned --stamp-gap above the bottom of a position:relative container (splash)
     + class version-stamp--inline  → right-aligned inside a flex header bar
   ============================================================ */
.version-stamp {
  font-family: 'Cinzel', serif;
  font-size: 10px;
  letter-spacing: 0.08em;
  color: rgba(255,255,255,0.45);
  text-align: center;
  margin-top: 6px;
  pointer-events: none;
}
.version-stamp--abs {
  position: absolute;
  left: 0;
  right: 0;
  margin-top: 0;
  bottom: calc(var(--stamp-gap) + env(safe-area-inset-bottom, 0px));
}
.version-stamp--inline {
  margin: 0 0 0 auto;
  font-size: 9px;
  text-align: right;
}

/* ── Hour button (shared design, built by SPGo.hourButton in spgo-extras.js) ──
   🐭 子 (animal emoji + the Chinese hour) · Han Viet · English · time range · extra line (🌅 sunrise...).  Every hour button in every app looks like this.
   An app may only change colours (--sp-hour-top-fg / --sp-hour-bot-fg, background, border) — never the layout or the size. */
/* LAYOUT: the button is cut in two ways.  LEFT 4/5 (.sp-hour-main) = upper HALF (animal, Chinese hour, Han Viet / English) + lower HALF (time, extra line), each content centred.
   RIGHT 1/5 (.sp-hour-side) = small marks (🍀 ♟️ 🎲 ...) stacked from the bottom up.  An app that colours the two halves puts the colour change exactly on the middle line (50%). */
.sp-btn.sp-hour { height: 144px; display: flex; flex-direction: row; align-items: stretch; justify-content: flex-start; padding: 0; gap: 0; text-align: center; border-radius: 12px; overflow: visible; min-width: 0; }
.sp-hour-main { width: 80%; min-width: 0; display: flex; flex-direction: column; }
.sp-hour-up { padding-top: 3px; box-sizing: border-box; }
.sp-hour-up, .sp-hour-low { height: 50%; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.sp-hour-side { width: 20%; display: flex; flex-direction: column-reverse; align-items: center; justify-content: flex-start; gap: 3px; padding: 0 0 7px; line-height: 1; }
.sp-hour-mark { font-size: 14px; line-height: 1; }
.sp-hour-top { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0; line-height: 1; }   /* row 1: animal emoji, row 2: Chinese character */
.sp-hour-animal { font-size: 16px; line-height: 18px; height: 18px; color: #fff; opacity: 1; filter: none; }
.sp-hour-han { font-family: var(--font-han); font-size: 26px; line-height: 1.1; color: var(--sp-hour-top-fg, #f5f0e8); }
.sp-hour-gloss { font-family: 'Crimson Pro', serif; font-size: 11px; line-height: 1.3; white-space: nowrap; margin-top: 2px; }
.sp-hour-gloss .hv { font-family: var(--font-hv); color: var(--sp-hour-top-fg, var(--color-gloss-hv)); }
.sp-hour-gloss .en { color: var(--sp-hour-top-fg, var(--color-gloss-en)); }
.sp-hour-time { font-family: 'Crimson Pro', serif; font-size: clamp(9px, 2.6vw, 11px); line-height: 1.25; margin-top: 0; white-space: nowrap; color: var(--sp-hour-bot-fg, var(--color-gloss-hv)); }
.sp-hour-extra { font-family: 'Crimson Pro', serif; font-size: 11px; line-height: 1.25; min-height: 18px; white-space: nowrap; color: var(--sp-hour-bot-fg, var(--color-gloss-en)); }
.sp-hour-emo { color: #fff; opacity: 1; filter: none; font-size: 13px; line-height: 1.2; }   /* sunrise / noon / sunset... emojis are never dimmed */
.sp-hour-emo-txt { color: inherit; }
.sp-hour-grid { display: grid; grid-template-columns: repeat(3, 1fr); column-gap: 10px; row-gap: 32px; width: 100%; }   /* 3 x 4; the row gap always has room for a note under a button */
/* compact version, for hour buttons inside a pop-up (no note line under the buttons): add class "compact" */
.sp-hour-grid.compact { row-gap: 12px; }

/* ── STANDARD SPACE BETWEEN SECTIONS (blocks) ──
   A screen is built from blocks: header = 1 block, date info = 1 block, hour content = 1 block, QMDJ = 1 block ...
   ONE value is used for the space above, below, left and right of every block. Change it here and every screen follows.
   <div class="sp-blocks"> <div>block</div> <div>block</div> ... </div>     (put it right after the header)
   A block that has several parts (a title + a box) is <div class="sp-block"> : the parts inside use the smaller --space-in-block. */
:root { --space-edge: 20px; --space-block: 24px; --space-in-block: 12px; --space-block-x: var(--space-edge); }
/* EDGE RULE (like page margins in Word): the distance from the top / left / right edge of the screen to the FIRST item is ALWAYS --space-edge,
   on every screen of every app. Set here ONLY. Apps never write their own top / side padding for a screen; a header, a back row or a block
   adds NO top space of its own. Everything that floats at an edge (exit, profile, camera ...) takes its distance from --space-edge too. */
.sp-blocks { position: relative; z-index: 1; width: 100%; max-width: 420px; box-sizing: border-box; padding: var(--space-block) 0; display: flex; flex-direction: column; align-items: center; gap: var(--space-block); }
.sp-blocks > * { margin-top: 0 !important; margin-bottom: 0 !important; }   /* the standard space is the ONLY space between blocks: a block never adds its own margin */
.sp-header:has(+ .sp-blocks) { margin-bottom: 0; }   /* the space between the header and the first block is the same standard space */
.screen:not(.sp-edge-free):not([id$="-splash"]) { padding-top: var(--space-edge) !important; padding-left: var(--space-edge) !important; padding-right: var(--space-edge) !important; }   /* sp-edge-free = full-screen canvases only (structure map, directory list). The splash is full-screen too: its controls and credit line are placed from --space-edge themselves. */   /* left / right edge = the same standard space */
/* a stack inside a block-list (same gap, no outer padding): <div class="sp-stack"> ... </div> */
.sp-stack { width: 100%; display: flex; flex-direction: column; align-items: center; gap: var(--space-block); }
.sp-stack > * { margin-top: 0 !important; margin-bottom: 0 !important; }
.sp-block { width: 100%; display: flex; flex-direction: column; align-items: center; gap: var(--space-in-block); }

/* ── FOLD LINE (expand / collapse a part of a screen) ──
   Not a button box: a divider LINE with a triangle in the middle. The triangle is what is pressed. The text above it is an instruction (note style).
   <div class="sp-fold"><div class="sp-note">Expand to view …</div><button class="sp-fold-btn" aria-expanded="false"><span class="sp-fold-line"></span><svg class="sp-fold-tri" viewBox="0 0 24 24"><path d="M5 8l7 8 7-8z"/></svg><span class="sp-fold-line"></span></button></div> */
.sp-fold { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.sp-fold .sp-hint { margin: 0; }
.sp-fold-btn { width: 100%; display: flex; align-items: center; gap: 12px; padding: 4px 0; background: none; border: none; box-shadow: none; cursor: pointer; -webkit-appearance: none; appearance: none; -webkit-tap-highlight-color: transparent; }
.sp-fold-line { flex: 1; height: 1px; background: rgba(255,255,255,0.28); }
.sp-fold-tri { flex: none; width: 30px; height: 30px; fill: var(--sky, #00B4FF); transition: transform 0.25s ease; filter: drop-shadow(0 0 4px rgba(0,229,255,0.8)); animation: spFoldPulse 2.4s ease-in-out infinite; }
.sp-fold-btn[aria-expanded="true"] .sp-fold-tri { transform: rotate(180deg); }
@keyframes spFoldPulse { 0%, 100% { filter: drop-shadow(0 0 2px rgba(0,229,255,0.4)); } 50% { filter: drop-shadow(0 0 9px rgba(0,229,255,1)); } }
@media (hover: hover) { .sp-fold-btn:hover .sp-fold-tri { animation: none; filter: drop-shadow(0 0 10px rgba(0,229,255,1)); } }
@media (prefers-reduced-motion: reduce) { .sp-fold-tri { animation: none; } }

/* ── DIGITAL CLOCK (real time, colon blinks once a second): SPGo.clock() in spgo-extras.js ── information, so no box */
.sp-clock { font-family: 'Orbitron', 'Share Tech Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace; font-weight: 700; font-size: 23px; line-height: 1; letter-spacing: 0.08em; color: var(--status-color, #CCFF00); text-shadow: 0 0 10px rgba(0,229,255,0.55); font-variant-numeric: tabular-nums; display: inline-flex; align-items: center; }
.sp-clock-colon { animation: spClockBlink 1s steps(1, end) infinite; margin: 0 0.04em; position: relative; top: -0.04em; }
@keyframes spClockBlink { 0% { opacity: 1; } 50% { opacity: 0.12; } }
@media (prefers-reduced-motion: reduce) { .sp-clock-colon { animation: none; } }

/* ── RULE: INFORMATION IS NEVER BOXED ──
   Dates, Chinese labels (Year / Month / Day / 12DO / Hour...), headings and values are plain text on the screen: no box, no border, no shade.
   Only pressable things look like buttons (.sp-btn); content that really needs a frame uses .result-box / .light-box. */

/* ── Note under / above buttons and lists (shared): ONE style for every small explanatory note ──
   Use  <p class="sp-note">…</p>.  An app may only change the colour through  --note-color  (never font / size). */
.sp-note { font-family: 'Crimson Pro', serif; font-size: 14px; line-height: 1.5; letter-spacing: 0.02em; font-style: normal; font-weight: 400; text-align: center; color: var(--note-color, var(--text-mid)); }

/* ── Section title + "more below" hint (shared): the title of a section that is opened by scrolling / continuing down ──
   <div class="sp-section-title">…</div><svg class="sp-chevrons" viewBox="0 0 24 24"><path d="m7 6 5 5 5-5"/><path d="m7 13 5 5 5-5"/></svg> */
.sp-section-title { font-family: var(--hint-font); font-size: var(--hint-size); font-weight: 400; font-style: normal; letter-spacing: 0; line-height: 1.4; color: var(--hint-color); text-align: center; max-width: 340px; margin: 0 auto 4px; text-wrap: balance; }   /* these titles are instructions ("Scroll down for more") = UI instructional text */
.sp-chevrons { width: 26px; height: 26px; display: block; margin: 0 auto 12px; fill: none; stroke: var(--chev-color, rgba(0,191,255,0.9)); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; animation: spChev 1.8s ease-in-out infinite; }
@keyframes spChev { 0%, 100% { transform: translateY(0); opacity: 0.55; } 50% { transform: translateY(4px); opacity: 1; } }

/* Result source caption — never italic */
#kw-result-source { font-style: normal; }


/* ── Good / bad stars (shared: Kosame hours, later apps) ──
   good = always blue, bad = always red; the OK mark (no bad stars) = blue box with white text */
:root { --color-good: #5aa9ff; --color-bad: #ff5a5a; --color-ok-bg: #0000ff; --color-ok-text: #ffffff; }
.star-good { color: var(--color-good); }
.star-bad  { color: var(--color-bad); }
.star-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 0; width: 100%; text-align: left; }
.star-col { min-width: 0; padding: 4px 12px; font-family: 'Crimson Pro', var(--font-han), serif; font-size: 19px; line-height: 1.5; overflow-wrap: anywhere; }   /* Latin = Crimson Pro, every Chinese character = the Chinese font */
/* NO line between the two columns, ever (information is never boxed / divided by visible lines) */
.star-col .star-line { min-height: 1.5em; }   /* an empty line keeps the height of a full line, so the two columns stay aligned */
.star-cols.is-ok { background: var(--color-ok-bg); border-radius: 10px; }
.star-cols.is-ok .star-col, .star-cols.is-ok .star-good, .star-cols.is-ok .star-bad { color: var(--color-ok-text); }


/* ============================================================
   PRESSABLE BUTTONS — one standard for every app
   Standard look = GYO number buttons: soft glow + slight pop on hover / press.
   Put class "sp-btn" on any pressable button (also applied below to .btn-light / .btn-primary / .btn-secondary).
   Colours: --btn-bg / --btn-fg / --btn-border / --btn-glow (r,g,b) — an app may OVERRIDE them in its own <style>
   and must mark the override with a comment saying: OVERRIDE of the shared pressable-button rule. Otherwise the shared look applies.
   Add class "sp-btn--invite" for a button that glows and pops by itself (inviting a choice).
   ============================================================ */
:root {
  --btn-bg:      linear-gradient(145deg, #1b2a8f, #0b1466);   /* standard: dark navy */
  --btn-fg:      #ffffff;
  --btn-border:  rgba(0,191,255,0.55);
  --btn-glow:    0,191,255;                                    /* r,g,b of the glow */
  --btn-pop:     1.06;                                         /* size on hover / press */
  --btn-positive-bg:   #ccff00;                                /* "positive" buttons (lime, as the GYO upper tier) */
  --btn-positive-fg:   #000073;
  --btn-positive-glow: 204,255,0;
}
.sp-btn, .btn-light, .btn-primary, .btn-secondary {
  transition: transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.25s ease, filter 0.25s ease;
  box-shadow: 0 4px 6px rgba(0,0,0,0.3), 0 0 9px 1px rgba(var(--btn-glow),0.28), inset 0 1px 0 rgba(255,255,255,0.25);   /* soft idle glow */
}
.sp-btn {
  -webkit-appearance: none; appearance: none; cursor: pointer;
  background: var(--btn-bg); color: var(--btn-fg); border: 1.5px solid var(--btn-border); border-radius: var(--btn-radius);
}
.sp-btn:disabled, .btn-light:disabled, .btn-primary:disabled, .btn-secondary:disabled { opacity: 0.4; cursor: not-allowed; transform: none; box-shadow: none; }
@media (hover: hover) {
  .sp-btn:not(:disabled):hover, .btn-light:not(:disabled):hover, .btn-primary:not(:disabled):hover, .btn-secondary:not(:disabled):hover {
    transform: scale(var(--btn-pop)) translateY(-2px); position: relative; z-index: 5; filter: brightness(1.12);
    box-shadow: 0 0 12px 4px rgba(var(--btn-glow),0.7), 0 0 28px 8px rgba(var(--btn-glow),0.3);
  }
}
/* pressed = same as hover, so a touch screen shows it too (beats the global button:active rule at the top of this file) */
.sp-btn:not(:disabled):active, .btn-light:not(:disabled):active, .btn-primary:not(:disabled):active, .btn-secondary:not(:disabled):active {
  transform: scale(var(--btn-pop)) translateY(-2px) !important; opacity: 1 !important; filter: brightness(1.12);
  box-shadow: 0 0 12px 4px rgba(var(--btn-glow),0.7), 0 0 28px 8px rgba(var(--btn-glow),0.3);
}
/* inviting: glows and breathes without being touched */
.sp-btn--invite:not(:disabled) { animation: spInvite 2.4s ease-in-out infinite; box-shadow: 0 0 12px 4px rgba(var(--btn-glow),0.7), 0 0 28px 8px rgba(var(--btn-glow),0.3); }   /* still glows if the phone has animations switched off */
@keyframes spInvite {
  0%, 100% { transform: scale(1);                            box-shadow: 0 0 8px 2px rgba(var(--btn-glow),0.55), 0 0 20px 6px rgba(var(--btn-glow),0.22); }
  50%      { transform: scale(calc(1 + (var(--btn-pop) - 1) * 0.6)); box-shadow: 0 0 14px 5px rgba(var(--btn-glow),0.8),  0 0 32px 10px rgba(var(--btn-glow),0.35); }
}

/* ============================================================
   POP-UP (shared) — dark overlay + light card with an X at the top right
   <div class="sp-pop"><div class="sp-pop-card light-box"><button class="sp-pop-x">✕</button><div class="sp-pop-title"></div><div class="sp-pop-text"></div></div></div>
   Show with style.display = 'flex'. Close by the X or by tapping the dark area (add the listener in JS, not onclick).
   ============================================================ */
.sp-pop { display: none; position: fixed; inset: 0; z-index: 99997; background: rgba(0,0,30,0.82); align-items: center; justify-content: center; flex-direction: column; padding: var(--space-edge); }
.sp-pop-card { position: relative; border-radius: 14px; width: 100%; max-width: 420px; max-height: 80vh; overflow-y: auto; padding: 30px 20px 22px; box-shadow: 0 10px 40px rgba(0,0,0,0.5); }
.sp-pop-x, .ks-pop-x { position: absolute; top: 8px; right: 10px; width: 34px; height: 34px; padding: 0; display: flex; align-items: center; justify-content: center;
  border: 1.5px solid rgba(255,255,255,0.7); background: #111111 !important; color: #ffffff !important; font-size: 18px; line-height: 1; cursor: pointer; border-radius: 50%; }
/* POP-UP CLOSE BUTTON RULE: every pop-up that has a close button uses THIS one — black circle, white ✕, never red, never coloured. A pop-up that closes by tapping outside
   may drop the button, but then must say so in a note ("Tap outside to close"). */
.sp-pop-title { font-family: 'Cinzel', serif; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(0,0,115,0.6); margin-bottom: 12px; padding-right: 30px; }
.sp-pop-text { font-family: 'Crimson Pro', serif; font-size: 19px; line-height: 1.6; white-space: pre-wrap; color: var(--color-light-text); }
/* TRANSPARENT pop-up (for button pick-lists): add class "sp-pop-clear" to .sp-pop and DON'T put "light-box" on the card.
   The screen underneath stays visible, only dimmed; the card has no background, border or shadow. */
.sp-pop.sp-pop-clear { background: rgba(0,0,30,0.78); -webkit-backdrop-filter: blur(2px); backdrop-filter: blur(2px); }
.sp-pop-clear .sp-pop-card { background: transparent; box-shadow: none; border: none; }
.sp-pop-clear .sp-pop-title { color: rgba(255,255,255,0.8); text-align: center; padding-right: 0; }

/* ============================================================
   DATE PICKER (shared, built by SPGo.datePicker in spgo-extras.js)
   Layout: [📅 calendar button] [Day] [Month] [Year]; the 📅 opens a monthly calendar pop-up.
   ============================================================ */
.sp-dp { width: 100%; max-width: 420px; }
.sp-dp-label { font-family: 'Cinzel', serif; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(255,255,255,0.35); display: block; margin-bottom: 8px; }
.sp-dp-row { display: flex; gap: 10px; width: 100%; margin-bottom: 22px; }
/* The calendar icon is an IMAGE that is itself the button: no box, no border, no background.
   It signals "pressable" by a slow soft glow pulse; it pops up when hovered and presses in when tapped. */
.sp-dp-row .sp-dp-icon { flex: none; width: 54px; padding: 0; margin: 0; background: none; border: none; box-shadow: none; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 30px; -webkit-appearance: none; appearance: none; -webkit-tap-highlight-color: transparent; }
.sp-dp-icon img { width: 48px; height: 48px; object-fit: contain; display: block; animation: spDpPulse 2.6s ease-in-out infinite; transition: transform 0.18s ease; }
@keyframes spDpPulse { 0%, 100% { transform: scale(1); filter: drop-shadow(0 0 2px rgba(0,229,255,0.35)); } 50% { transform: scale(1.07); filter: drop-shadow(0 0 9px rgba(0,229,255,0.95)); } }
@media (hover: hover) { .sp-dp-icon:hover img { animation: none; transform: scale(1.15); filter: drop-shadow(0 0 10px rgba(0,229,255,1)); } }
.sp-dp-icon:active img { animation: none; transform: scale(0.92); filter: drop-shadow(0 0 4px rgba(0,229,255,0.8)); }
@media (prefers-reduced-motion: reduce) { .sp-dp-icon img { animation: none; filter: drop-shadow(0 0 5px rgba(0,229,255,0.7)); } }
.sp-dp-row select { min-width: 0; border-radius: 10px; border: 1px solid rgba(0,191,255,0.3); background: rgba(0,0,0,0.35); color: #ffffff; font-family: 'Crimson Pro', serif; font-size: 18px; padding: 12px 8px; outline: none; }
.sp-dp-row select option { background: #000073; color: #ffffff; }
.sp-dp-day { flex: 2; } .sp-dp-month { flex: 4; } .sp-dp-year { flex: 3; }
.sp-cal-card { position: relative; width: 100%; max-width: 360px; border-radius: 14px; padding: 46px 12px 14px; box-shadow: 0 10px 40px rgba(0,0,0,0.5); }
.sp-cal-head { display: flex; align-items: center; gap: 2px; margin-bottom: 10px; }
.sp-cal-title { flex: 1; text-align: center; font-family: 'Cinzel', serif; font-size: 15px; font-weight: 600; letter-spacing: 0.08em; }
.sp-cal-nav { width: 34px; height: 36px; border: none; background: none; color: var(--color-light-text); display: flex; align-items: center; justify-content: center; cursor: pointer; border-radius: 8px; }
.sp-cal-nav svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.sp-cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }
.sp-cal-wd { font-family: 'Cinzel', serif; font-size: 10px; text-align: center; color: rgba(0,0,115,0.55); padding: 4px 0; }
.sp-cal-day { aspect-ratio: 1; border-radius: 10px; border: 1px solid transparent; background: none; color: var(--color-light-text); font-family: 'Crimson Pro', serif; font-size: 18px; cursor: pointer; -webkit-appearance: none; appearance: none; }
.sp-cal-empty { aspect-ratio: 1; }
.sp-cal-foot { display: flex; justify-content: center; margin-top: 12px; }
.sp-cal-today { padding: 8px 26px; border-radius: 10px; border: 1.5px solid var(--navy); background: none; color: var(--navy); font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; letter-spacing: 0.1em; cursor: pointer; }
.sp-cal-day.today { background: var(--color-today) !important; color: #fff !important; font-weight: 700; }
.sp-cal-day.sel { border: 2px solid var(--navy); font-weight: 700; }

/* ============================================================
   HEADER — the part below the "‹ [previous page]" button, same on every screen of every app
   <div class="sp-header">
     <div class="sp-header-name">Kami 髪</div>
     <img class="sp-header-logo" src="…">
     <div class="sp-header-sub">DS (iii) Ajisai</div>
   </div>
   The whole header is 1/5 of the screen height (--hdr-height); the logo takes whatever height is left.
   Fonts / sizes / colours are variables, set in /Go5.SHARED/header.txt (read by SPGo.config in spgo-extras.js).
   ============================================================ */
:root {
  --hdr-height:      min(20svh, 190px);          /* whole header: 1/5 of the screen (OnePlus 13 ≈ 180px) */
  --hdr-gap:         12px;                       /* the standard space before and after the logo (= --space-in-block) */
  --hdr-pad-top:     0px;                        /* a header adds no top space of its own: the screen edge rule (--space-edge) does */                       /* standard space between the top edge of the screen / the section above and the app name */
  --hdr-name-font:   'Cinzel', var(--font-han);   /* Latin letters = Cinzel, Chinese characters = the Chinese font (a title may mix both) */
  --hdr-name-size:   22px;
  --hdr-name-color:  #f5f0e8;
  --hdr-sub-font:    'Cinzel', serif;
  --hdr-sub-size:    10px;
  --hdr-sub-color:   #e0b0ff;
  --hdr-sub-spacing: 0.2em;
  --hdr-logo-base:   110px;                      /* picture height at scale 1 */
  --hdr-logo-min:    40px;
}
/* THE HEADER HAS NO FIXED HEIGHT ANY MORE. Title and sub-title have one fixed size (--hdr-name-size, --hdr-sub-size) and are never scaled.
   The PICTURE is the only thing that scales: height = --hdr-logo-base x scale (scale | N in Header_SubApp.txt, or the 5th part of a page line). No upper limit of 1/5 of the screen:
   a picture to pray to can be as big as you like (it is only held inside the screen width). A part that is empty (or only a dash) is not built, so it takes no space; the gap between the parts present is always --hdr-gap. */
.sp-header { --hdr-logo-h: calc(var(--hdr-logo-base, 110px) * var(--hdr-logo-scale, 1));
  width: 100%; height: auto; min-height: 0; gap: var(--hdr-gap);
  padding-top: var(--hdr-pad-top); display: flex; flex-direction: column; align-items: center; justify-content: flex-start; text-align: center; box-sizing: border-box; overflow: visible; position: relative; z-index: 1; margin-bottom: 16px; }   /* overflow visible + above its neighbours: the logo glow is never cut by the header */
.sp-header-name { flex: none; font-family: var(--hdr-name-font); font-size: var(--hdr-name-size); line-height: 1.25; color: var(--hdr-name-color); text-shadow: 0 0 8px rgba(255,245,80,0.8); }
.sp-header-sub  { flex: none; font-family: var(--hdr-sub-font); font-size: var(--hdr-sub-size); line-height: 1.5; letter-spacing: var(--hdr-sub-spacing); color: var(--hdr-sub-color); }
.sp-header-logo {
  flex: none; width: auto; max-width: 100%; object-fit: contain;
  height: var(--hdr-logo-h);
  filter: drop-shadow(0 0 8px rgba(var(--brand-glow),0.95)) drop-shadow(0 0 28px rgba(var(--brand-glow),0.55)) drop-shadow(0 0 60px rgba(var(--brand-glow),0.25));
}

/* ============================================================
   FOOTER — same on every screen of every app; filled by SPGo.footer in spgo-extras.js
   <div class="sp-footer" data-stat="visits_kami"></div>
   Order: access count of THIS app · divider · system logo (random from footer-logos.txt) · credit · copyright · Last Updated
   Fonts / sizes / colours: variables set in /Go5.SHARED/footer.txt. Texts: footer.txt. Logos: footer-logos.txt.
   ============================================================ */
:root {
  --ftr-font:        'Cinzel', serif;
  --ftr-count-size:  11px;
  --ftr-count-color: rgba(255,255,255,0.55);
  --ftr-credit-size: 10px;
  --ftr-credit-color: rgba(255,255,255,0.3);
  --ftr-copy-size:   9px;
  --ftr-copy-color:  rgba(255,255,255,0.18);
  --ftr-logo-height: 44px;
}
.sp-footer { width: 100%; max-width: 420px; text-align: center; margin: auto auto 0; /* centred even when the page is wider than 420px */ padding: 18px 16px calc(var(--stamp-gap) + env(safe-area-inset-bottom, 0px)); font-family: var(--ftr-font); }
.sp-footer-count  { font-size: var(--ftr-count-size); letter-spacing: 0.12em; color: var(--ftr-count-color); }
.sp-footer-divider { height: 1px; background: rgba(255,255,255,0.12); margin: 14px 0; }
.sp-footer-logo   { height: var(--ftr-logo-height); width: auto; max-width: 70%; object-fit: contain; margin-bottom: 8px; opacity: 0.9; }
.sp-footer-credit { font-size: var(--ftr-credit-size); letter-spacing: 0.12em; color: var(--ftr-credit-color); margin-bottom: 5px; }
.sp-footer-copy   { font-size: var(--ftr-copy-size); letter-spacing: 0.1em; color: var(--ftr-copy-color); }
.screen:has(> .sp-footer:last-child) { padding-bottom: 0; }
.sp-footer-updated { font-size: 10px; letter-spacing: 0.08em; color: rgba(255,255,255,0.45); margin-top: 6px; }

/* ============================================================
   BUTTON COLOUR RULE (all apps)
   RED is reserved for ONE button: the ✕ Exit (.sp-exit, top right, floating) = "close the whole site".
   Every other button — close ✕ on pop-ups, back, clear, camera, full-screen, scroll arrow — is NEVER red: use the dull black / white look
   (black #111 with a white ✕ / white outline) or the normal .sp-btn look. Warnings in text may be red; buttons may not.
   ============================================================ */

/* ============================================================
   RIGHT-HAND MENU (automatic on every page, built by spgo-extras.js), top to bottom with equal gaps:
     ✕ Exit (red)  ·  profile picture (#profile-corner)  ·  📷 Screenshot (camera)
   plus, bottom-left, the full-screen toggle (.sp-fs, browser only). Positions are worked out by spgo-extras.js (placeRail).
   ============================================================ */
:root { color-scheme: only light; }   /* "only light" = the page opts out of the phone browser's night mode / force dark, which re-colours light buttons (cream -> olive, lime -> dark green) */
.sp-exit, .sp-cam, .sp-fs { position: fixed; z-index: 9991; display: flex; align-items: center; justify-content: center; cursor: pointer; -webkit-appearance: none; appearance: none; padding: 0; }
.sp-exit, .sp-cam { width: 34px; height: 34px; border-radius: 50%; }
.sp-exit { top: var(--space-edge); right: var(--space-edge); border: 1.5px solid rgba(255,255,255,0.7); background: #d62828 !important; color: #ffffff !important; box-shadow: 0 0 10px rgba(255,60,60,0.55); }
.sp-cam  { top: calc(var(--space-edge) + 34px + var(--space-in-block) + 92px); right: var(--space-edge); display: none; border: 1.5px solid rgba(0,191,255,0.7); background: rgba(0,0,60,0.75) !important; color: #00BFFF !important; box-shadow: 0 0 10px rgba(0,191,255,0.35); }
.sp-rf   { position: fixed; left: var(--space-edge); bottom: calc(var(--space-edge) + 38px + 8px + env(safe-area-inset-bottom, 0px)); z-index: 9991; width: 38px; height: 38px; padding: 0; border-radius: 10px; border: 1px solid rgba(255,255,255,0.25); background: rgba(0,0,40,0.55) !important; color: rgba(255,255,255,0.75) !important; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.sp-rf.spin svg { animation: spRfSpin 0.8s linear infinite; }
@keyframes spRfSpin { to { transform: rotate(360deg); } }
.sp-fs   { left: var(--space-edge); bottom: calc(var(--space-edge) + env(safe-area-inset-bottom, 0px)); width: 38px; height: 38px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.25); background: rgba(0,0,40,0.55) !important; color: rgba(255,255,255,0.75) !important; display: none; }
.sp-exit svg, .sp-cam svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.sp-fs svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.sp-exit-text { font-family: 'Crimson Pro', serif; font-size: 18px; line-height: 1.5; color: var(--color-light-text); text-align: center; margin-bottom: 18px; }
.sp-exit-btns { display: flex; gap: 10px; }
.sp-exit-btns button { flex: 1; padding: 12px 8px; font-family: 'Cinzel', serif; font-size: 13px; letter-spacing: 0.08em; border-radius: 10px; cursor: pointer; }

/* ORACLE-TEXT POP-UP (shared): the same hand-written font and colour as the question on GYO's result card (--font-oracle, #00E5FF).
   Put class "sp-oracle-card" next to "light-box" on the pop-up card.  Chinese lines keep the Chinese font (class "han" on the paragraph).
   The card turns dark navy so the cyan letters stay readable.  Add the font once in <head>: family=Corinthia */
.sp-oracle-card.light-box { background: var(--navy-dark) !important; color: #00E5FF !important; border: 1px solid rgba(0,229,255,0.35); }
.sp-oracle-card .sp-pop-title, .sp-oracle-card .ks-pop-title, .sp-oracle-card .ks-pop-sub, .sp-oracle-card .km-pop-sub { color: rgba(0,229,255,0.6); }
.sp-oracle-card .sp-pop-text, .sp-oracle-card .ks-pop-text { font-family: var(--hand-font), 'Crimson Pro', serif; font-size: 28px; line-height: var(--hand-line); letter-spacing: 0; font-style: normal; font-weight: 400; color: var(--hand-color); }
.sp-oracle-card .ks-pop-text.han { font-family: var(--font-han); font-size: 21px; line-height: 1.6; color: #00E5FF; }
/* a message (not advice) shown in an oracle pop-up: add class sp-status to the title / text = UI status text */
.sp-oracle-card .sp-pop-title.sp-status, .sp-oracle-card .sp-pop-text.sp-status { font-family: var(--status-font); font-size: var(--status-size); font-weight: 400; font-style: normal; line-height: 1.4; letter-spacing: 0; color: var(--status-color); }
.sp-oracle-card .ks-pop-sep { background: rgba(0,229,255,0.25); }

/* ============================================================
   FORM + CHOICE PARTS (shared) — used by new apps (Dice Roller, 24JQ, Fortune Wheel …)
   .sp-label  : small caps label above a field or a group of choices        <div class="sp-label">How many dice?</div>
   .sp-input  : one-line text field;  <textarea class="sp-input"> : multi-line field (same look)
   .sp-choice : a pressable choice tile ( = .sp-btn ).  Put  is-on  on the chosen one. Round version: .sp-choice--round
                <button class="sp-btn sp-choice is-on">…</button>   <div class="sp-choice-row"> groups them in a centred row
   An app only changes colours through the --btn-* tokens, never the shape.
   ============================================================ */
.sp-label { font-family: 'Cinzel', serif; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(255,255,255,0.55); text-align: center; width: 100%; margin: 0; }
.sp-input { width: 100%; box-sizing: border-box; padding: 12px 14px; font-family: 'Crimson Pro', serif; font-size: 16px; line-height: 1.5; color: #ffffff; -webkit-text-fill-color: #ffffff; background: rgba(0,0,0,0.35); border: 1px solid rgba(0,191,255,0.3); border-radius: 10px; outline: none; color-scheme: dark; box-shadow: none; }
.sp-input::placeholder { color: rgba(255,255,255,0.35); -webkit-text-fill-color: rgba(255,255,255,0.35); }
.sp-input:focus { border-color: var(--sky); }
.sp-input:-webkit-autofill { -webkit-text-fill-color: #ffffff; box-shadow: inset 0 0 0 1000px rgba(0,0,60,0.95); }
textarea.sp-input { resize: none; }
.sp-choice-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; width: 100%; }
.sp-choice { padding: 10px 14px; font-family: 'Cinzel', serif; font-size: 12px; letter-spacing: 0.08em; opacity: 0.55; }
.sp-choice.is-on { opacity: 1; --btn-bg: rgba(0,191,255,0.2); --btn-border: var(--sky); --btn-glow: 0,191,255; }
.sp-choice--round { width: 40px; height: 40px; padding: 0; border-radius: 50%; font-size: 15px; font-weight: 600; letter-spacing: 0; }
.sp-choice--tile { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; max-width: 110px; }
.sp-choice--tile img { width: 56px; height: 56px; object-fit: contain; transition: transform 0.2s; }
.sp-choice--tile.is-on img { transform: scale(1.12); }

/* ── SPLASH PLAYER (bottom right of a splash that has pictures): ⏮ replay / previous, ⏯ pause, ⏭ next + a one-line note ── */
.sp-splash-ctl { position: absolute; right: calc(var(--space-edge) - 10px); bottom: calc(var(--space-edge) - 10px + env(safe-area-inset-bottom, 0px));   /* 40 px box, 20 px symbol: the SYMBOL sits at the edge value */ z-index: 6; display: flex; flex-direction: column; align-items: center; }   /* stacked, above the footer */
.sp-splash-btns { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.sp-splash-btn { width: 40px; height: 40px; padding: 0; background: none; border: none; box-shadow: none; filter: none; color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; -webkit-tap-highlight-color: transparent; }   /* plain white sign: no circle, no background */
.sp-splash-btn svg { width: 20px; height: 20px; fill: #fff; stroke: #fff; stroke-width: 2.4; stroke-linejoin: round; stroke-linecap: round; filter: drop-shadow(0 1px 3px rgba(0,0,40,0.8)); }
.sp-splash-btn--info { font-size: 20px; line-height: 1; filter: drop-shadow(0 1px 3px rgba(0,0,40,0.8)); }
.sp-splash-info { position: absolute; top: calc(var(--space-edge) - 10px + env(safe-area-inset-top, 0px)); left: calc(var(--space-edge) - 10px); z-index: 6; }   /* ℹ️ of the splash: top left */

/* ── DATE PICKER buttons + grids (SPGo.datePicker): Day / Month / Year are buttons that open a grid of buttons ── */
.sp-dp-btn { flex: 1; min-width: 0; padding: 12px 6px; font-family: 'Crimson Pro', serif; font-size: 18px; letter-spacing: 0; text-align: center; }
.sp-dp-day { flex: 2; } .sp-dp-month { flex: 3; } .sp-dp-year { flex: 3; }
.sp-dp-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; width: 100%; }
.sp-dp-grid--4 { grid-template-columns: repeat(4, 1fr); }
.sp-dp-cell { display: flex; flex-direction: column; align-items: center; gap: 2px; min-height: 44px; }
.sp-dp-pick { width: 100%; height: 44px; padding: 0; border-radius: 10px; font-family: 'Crimson Pro', serif; font-size: 17px; letter-spacing: 0; }
.sp-dp-pick.is-now { background: var(--status-color); border-color: var(--status-color); color: #00004a; --btn-bg: var(--status-color); --btn-border: var(--status-color); --btn-glow: 204,255,0; opacity: 1; }   /* CURRENT (today / this month / this year) = the status colour, everywhere */
.sp-dp-pick:disabled { opacity: 0.16; filter: grayscale(1); text-decoration: line-through; box-shadow: none; }
.sp-dp-note { margin: 0; font-size: 10px; line-height: 1; }
.sp-dp-scroll--years { max-height: calc(5 * 44px + 4 * 8px + 18px); overflow-y: auto; padding: 4px; }
.sp-dp-refrow { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; padding: 0 4px; height: 26px; margin-bottom: 2px; }   /* same 5 columns as the years: the icon floats above the 5th year button of the first row */
.sp-dp-refresh { grid-column: 5; justify-self: center; width: 28px; height: 26px; padding: 0; border: none; background: none; box-shadow: none; color: rgba(255,255,255,0.8); cursor: pointer; display: flex; align-items: center; justify-content: center; -webkit-tap-highlight-color: transparent; }
.sp-dp-refresh svg, .sp-rf svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.sp-dp-refresh:disabled { opacity: 0.35; }
.sp-dp-status { text-align: center; margin: 0 0 10px; }
.sp-dp-more { text-align: center; margin-top: 6px; }
.sp-dp-more .sp-chevrons { margin-bottom: 0; }
.sp-dp-pop .sp-pop-card { padding-top: 40px; }

/* ── HEADERS (see spgo-extras.js section 9) ──
   Dormant App Header = #sp-app-logo (the app logo, about the size of the profile picture, floating at the top centre, tap = app home).
   Full App Header (.sp-apphdr-full) = login page, loading screens (.sp-loading) and busy overlays (.sp-busy): centred in the UPPER HALF of the screen,
   the status text on the middle line, so the space top edge→header equals the space header→status.
   Page header = Sub-App Header: .sp-header inside a page, filled from Header_SubApp.txt. */
#sp-app-logo { position: fixed; top: var(--space-edge); left: 50%; transform: translateX(-50%); height: 36px; width: auto; max-width: 120px; object-fit: contain; z-index: 9000; cursor: pointer; display: none;
  filter: drop-shadow(0 0 6px rgba(var(--brand-glow),0.9)) drop-shadow(0 0 16px rgba(var(--brand-glow),0.45)); -webkit-tap-highlight-color: transparent; }
.screen.sp-apphdr-host { position: relative; }
.sp-apphdr-full { position: absolute; top: 0; left: 0; right: 0; height: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; text-align: center; pointer-events: none; }
.sp-apphdr-logo { height: min(20vh, 150px); width: auto; max-width: 70%; object-fit: contain;
  filter: drop-shadow(0 0 8px rgba(var(--brand-glow),0.95)) drop-shadow(0 0 28px rgba(var(--brand-glow),0.55)); }
.screen.sp-apphdr-host:has(> .sp-apphdr-full) { padding-bottom: 0; justify-content: center; }
.sp-apphdr-full ~ .sp-loading-img { display: none; }
.sp-header-logo.sp-header-logo--r { height: auto; width: min(100%, calc(var(--hdr-logo-h) * var(--hdr-ratio))); }   /* set by the script when the picture's shape is known: as high as the scale says, but never wider than the screen */
.sp-header-logo--empty { display: flex; align-items: center; justify-content: center; width: var(--hdr-logo-h); min-width: 40px; color: rgba(255,255,255,0.35); font-size: 28px; filter: none; }

/* ── SPLASH CREDIT (centre-bottom, above the player): text after the | in splashes.txt, changes with the picture ── */
.sp-splash-credit { position: absolute; left: 50%; bottom: calc(var(--space-edge) + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); z-index: 6; width: max-content; max-width: calc(100% - 110px); margin: 0; text-align: center; font-size: 12px; text-shadow: 0 1px 4px rgba(0,0,40,0.9); pointer-events: none; }

/* splash name / logo / sub-line wait for Header_App.txt (spgo-extras.js adds html.sp-brand-ready), so the built-in text in a page never shows first */
html:not(.sp-brand-ready) .screen[id$="-splash"] .brand { visibility: hidden; }

/* ── RANDOMNESS picker (SPGo.random, spgo-extras.js section 14) ── */
.sp-rng-line { margin: 0; text-align: center; }
.sp-rng-l1 { margin: 0; line-height: 1.2; }
.sp-rng-l2 { margin: 2px 0 0; }
.sp-rng-lbl { color: rgba(255,255,255,0.75); }   /* neutral: only the chosen method (the button) is in the CURRENT colour */
.sp-rng-cur { display: inline-flex; align-items: center; justify-content: center; min-width: 28px; height: 28px; padding: 0 3px; margin: 0 2px; font-size: 22px; line-height: 1; vertical-align: middle; background: none; border: none; box-shadow: none; cursor: pointer; -webkit-tap-highlight-color: transparent; animation: spRngGlow 5s ease-in-out infinite; }   /* pressable = a calm glow in the CURRENT colour (no frame, no background) */
@keyframes spRngGlow { 0%, 100% { filter: drop-shadow(0 0 2px rgba(204,255,0,0.55)); } 50% { filter: drop-shadow(0 0 5px rgba(204,255,0,0.8)); } }
@media (prefers-reduced-motion: reduce) { .sp-rng-cur { animation: none; filter: drop-shadow(0 0 3px rgba(204,255,0,0.7)); } }
.sp-rng-opts { gap: 18px; margin-top: 16px; padding-bottom: 14px; }
.sp-rng-opt { position: relative; flex: 1; max-width: 110px; display: flex; }
.sp-rng-tile { flex: 1; max-width: none; width: 100%; padding-bottom: 14px; }
.sp-rng-icon { font-size: 22px; }
.sp-rng-desc { font-family: 'Quattrocento Sans', sans-serif; font-size: 11px; letter-spacing: 0; opacity: 0.8; text-align: center; }
.sp-rng-info { position: absolute; right: 0; bottom: 0; transform: translate(50%, 50%); width: 30px; height: 30px; padding: 0; border: none; background: none; font-size: 17px; line-height: 30px; cursor: pointer; z-index: 2; -webkit-tap-highlight-color: transparent; }
.sp-rng-btn { padding: 12px 16px; font-family: 'Cinzel', serif; font-size: 12px; letter-spacing: 0.08em; width: 100%; text-align: center; }
.sp-rng-link { display: block; box-sizing: border-box; text-decoration: none; margin: 8px 0 12px; }
.sp-rng-check { display: flex; align-items: center; gap: 10px; cursor: pointer; margin-bottom: 14px; }
.sp-rng-check input { width: 18px; height: 18px; flex-shrink: 0; }
.sp-rng-warn { font-size: 30px; text-align: center; margin-bottom: 8px; }
.sp-rng-pop .sp-pop-text { margin-bottom: 10px; }
.sp-pop-choices { display: flex; flex-direction: column; align-items: center; gap: 8px; margin-top: 16px; }
.sp-pop-choices .sp-btn { width: 100%; }


/* ── INFO BOX (SPGo.info, every ℹ️ message): light grey, Inter, navy text; ℹ️ top left, ✕ top right closes it. Colours / font: ui.txt (--info-bg, --info-color, --info-font) ── */
.sp-info-card.light-box { background: var(--info-bg, #e4e7ee) !important; color: var(--info-color, #000073) !important; font-family: var(--info-font, 'Inter', sans-serif); padding: 44px 22px 24px; border: none; }
.sp-info-i { position: absolute; top: 9px; left: 12px; font-size: 20px; line-height: 34px; }
.sp-info-card .sp-pop-x { color: var(--info-color, #000073); }
.sp-info-title { font-family: var(--info-font, 'Inter', sans-serif); font-weight: 600; font-size: 16px; line-height: 1.35; color: var(--info-color, #000073); margin-bottom: 10px; }
.sp-info-text { font-family: var(--info-font, 'Inter', sans-serif); font-weight: 400; font-size: 14.5px; line-height: 1.6; color: var(--info-color, #000073); margin-bottom: 8px; }
.sp-info-text:last-child { margin-bottom: 0; }

/* ── PROFILE MENU (Profile / Settings / Log out, built by spgo-extras.js for every app) and its pop-ups ── */
.sp-set-line { display: flex; align-items: center; gap: 10px; width: 100%; }
.sp-set-refresh { flex: 1; display: flex; align-items: center; justify-content: center; gap: 10px; }
.sp-set-ico svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; display: block; }
.sp-set-refresh.spin .sp-set-ico svg { animation: spRfSpin 0.8s linear infinite; }
.sp-set-info { width: 38px; height: 38px; flex: 0 0 auto; padding: 0; background: none; border: none; font-size: 20px; cursor: pointer; }

/* ── APP TRAIL (top centre): the apps you came through (small, tap = back there) › the app you are in (the dormant App Header logo) ── */
#sp-trail { position: fixed; top: var(--space-edge); left: 50%; transform: translateX(-50%); z-index: 9000; display: none; align-items: center; gap: 8px; max-width: calc(100vw - 150px); }
#sp-trail #sp-app-logo { position: static; transform: none; display: block; flex: 0 1 auto; min-width: 0; }
.sp-trail-p { height: 24px; width: auto; max-width: 70px; object-fit: contain; opacity: 0.85; cursor: pointer; flex: 0 1 auto; min-width: 0; -webkit-tap-highlight-color: transparent; }
.sp-trail-sep { color: rgba(255,255,255,0.55); font-size: 18px; line-height: 1; flex: 0 0 auto; }
.sp-set-refresh { padding: 12px 16px; min-height: 44px; font-family: 'Cinzel', serif; font-size: 12px; letter-spacing: 0.08em; }
.sp-pop-choices .sp-btn { padding: 12px 16px; min-height: 44px; }
.sp-trail-sep { font-family: Arial, sans-serif; font-size: 22px; }

.sp-info-sep { height: 1px; background: var(--info-color, #000073); opacity: 0.18; margin: 12px 0; }
.sp-footer--compact { padding-top: 14px; }
.sp-footer-logo--compact { height: var(--ftr-compact-logo-height, 30px); width: auto; max-width: 50%; object-fit: contain; opacity: 0.9; margin: 0 auto 4px; display: block; cursor: pointer; }
.sp-footer-logo { cursor: pointer; }
.sp-footer-compact-label { font-family: var(--ftr-font, 'Cinzel', serif); font-size: var(--ftr-compact-size, 10px); letter-spacing: 0.2em; color: rgba(255,255,255,0.75); text-shadow: 0 1px 4px rgba(0,0,0,0.6); }
.screen[id$="-splash"] .sp-footer { display: none !important; }

/* CURRENT date button (Today, this year…): status colour as BACKGROUND, dark text — the same everywhere (also the date-picker .is-now) */
.sp-btn.is-current, .sp-btn.is-current:not(:disabled) { background: var(--status-color) !important; border-color: var(--status-color) !important; color: #00004a !important; font-weight: 700; --btn-bg: var(--status-color); --btn-border: var(--status-color); --btn-glow: 204,255,0; }
.sp-cal-day.today { background: var(--status-color) !important; color: #00004a !important; font-weight: 700; }

.sp-latin { font-family: var(--hdr-latin-font, 'Cinzel', serif); }   /* Latin letters inside a title (the Chinese letters keep --hdr-name-font) */

/* The two standard sizes of a text button (the LOOK is always .sp-btn): main action (Draw Lots, Look Up…) and ordinary button */
.sp-btn--main { font-family: 'Cinzel', serif; font-size: 16px; font-weight: 700; letter-spacing: 0.1em; padding: 14px 0; width: 66%; max-width: 277px; }
.sp-btn--std  { font-family: 'Cinzel', serif; font-size: 12px; letter-spacing: 0.08em; padding: 12px 14px; }
.sp-rng-line { margin-bottom: 14px; }


/* ── Text roles (one class each, every app; regular weight; they beat the plain font of the info box) ── */
.sp-hv      { font-family: var(--font-hv) !important;      color: var(--color-hv) !important;      font-weight: 400 !important; }   /* Han Viet */
.sp-py      { font-family: var(--font-pinyin) !important;  color: var(--color-pinyin) !important;  font-weight: 400 !important; }   /* pinyin */
.sp-opinion { font-family: var(--font-opinion) !important; color: var(--color-opinion) !important; font-weight: 400 !important; }   /* the owner's opinion / comment */

/* ── Tappable list row: no button, just a quiet ⓘ at the right end + a soft press highlight ── */
/* sp-tappable = "this is pressable, but it is not a button": a gentle glow in the standard button colour (--btn-glow, the blue of the button border).
   Use it on a star name, an emoji, an icon, a short text. Never draw a frame / background around it. */
.sp-tappable { cursor: pointer; filter: drop-shadow(0 0 4px rgba(var(--btn-glow, 0,191,255), 0.75)); -webkit-tap-highlight-color: rgba(var(--btn-glow, 0,191,255), 0.15); transition: filter .2s, transform .1s; user-select: none; -webkit-user-select: none; }
.sp-tappable:hover { filter: drop-shadow(0 0 7px rgba(var(--btn-glow, 0,191,255), 1)); }
.sp-tappable:active { transform: scale(0.92); }
.sp-tappable--icon { font-size: 17px; line-height: 1; background: none; border: none; padding: 4px; }   /* emoji used as a button: bigger */

/* ── Star info box ── */
.sp-star-name { font-family: var(--font-han); font-size: 20px; line-height: 1.35; color: var(--info-color, #000073); margin-bottom: 8px; }
.sp-star-row { font-size: 16px; line-height: 1.5; min-height: 1.5em; margin-bottom: 4px; color: var(--info-color, #000073); }
.sp-star-soraline { display: flex; align-items: flex-end; gap: 3px; margin: 12px 0 28px; }
.sp-star-sora { display: block; width: 44px; }
.sp-star-sora:not(.is-off) img { border-radius: 50%; animation: spStarGlow 4s ease-in-out infinite; }
.sp-star-lock { font-size: 12px; line-height: 1; opacity: .8; }
.sp-star-dash { color: var(--info-dash, #8a8a99) !important; font-family: inherit !important; }
@keyframes spStarGlow { 0%,100% { box-shadow: 0 0 5px 1px rgba(204,255,0,.45); } 50% { box-shadow: 0 0 11px 3px rgba(204,255,0,.8); } }
.sp-star-sora img { width: 40px; height: 40px; display: block; }
.sp-star-sora.is-off { opacity: 0.25; pointer-events: none; filter: grayscale(1); }
.sp-star-note { font-size: 13.5px; line-height: 1.6; color: var(--info-color, #000073); }

/* ── ℹ️ in the top-left corner: the standard place for the info button of a single-screen app and of the first page of an app (like the splash). ── */
.sp-info-corner { position: fixed; left: calc(var(--space-edge) - 7px); top: calc(var(--space-edge) - 7px + env(safe-area-inset-top, 0px));   /* 38 px box, 24 px symbol: the SYMBOL sits at the edge value */ z-index: 9991; width: 38px; height: 38px; padding: 0; border: none; background: none; font-size: 24px; line-height: 1; cursor: pointer; filter: drop-shadow(0 1px 3px rgba(0,0,30,0.8)); }

/* ── Tooltip (hover over an icon-only button) ── */
.sp-tip { position: fixed; z-index: 100000; pointer-events: none; max-width: 240px; padding: 6px 10px; border-radius: 8px; background: rgba(0,0,50,0.94); border: 1px solid rgba(0,191,255,0.55); color: #e8f4ff; font-family: 'Inter', sans-serif; font-size: 12.5px; line-height: 1.35; box-shadow: 0 2px 10px rgba(0,0,0,0.5); }

/* ── Floating instruction (info-box look, does not block the screen) ── */
.sp-ghost { position: fixed; left: 50%; bottom: 28%; transform: translateX(-50%); z-index: 9990; width: min(88vw, 400px); pointer-events: none; }
.sp-ghost .sp-info-card { pointer-events: auto; max-width: none; }
.sp-ghost-dont { display: flex; align-items: center; gap: 6px; margin-top: 12px; font-size: 13px; cursor: pointer; }
.sp-info-text { line-height: 1.5; }
/* ── the app's own logo in the bottom-right corner of every info box ── */
.sp-info-card.has-logo { padding-bottom: 62px !important; }
.sp-info-card .sp-info-logo { position: absolute; right: 14px; bottom: 10px; height: 38px; width: auto; margin: 0 !important; pointer-events: none; }
/* ── star info: column C name in Satisfy, relative to the lines above ── */
.sp-star { font-size: 16px; }
.sp-satisfy { font-family: 'Satisfy', cursive !important; font-size: 1.4em !important; line-height: 1.3 !important; font-weight: 400 !important; }

/* Settings: second button (Version info) */
.sp-set-line + .sp-set-line { margin-top: 10px; }
.sp-pop.sp-info-pop { z-index: 99999; }   /* the info box always opens above the menu / settings box */

.sp-star-row.sp-star-c { margin-top: 18px; }

/* COPY PAIR (every result screen: [Copy Result 📷] [Copy Result 📄]): two columns, same width, same height, one line */
.sp-copy-pair { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 100%; max-width: 420px; align-items: start; }
.sp-copy-pair .sp-copy-cell { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; }
.sp-copy-pair .sp-btn { width: 100%; height: 46px; padding: 0 8px; font-size: 11px; letter-spacing: 0.08em; white-space: nowrap; display: flex; align-items: center; justify-content: center; }
.sp-set-line .sp-btn { height: 46px; box-sizing: border-box; }

/* Header: a field that is empty or only a dash is not built at all; a header with nothing in it takes no space */
html.sp-has-trail .sp-header { --hdr-pad-top: calc(36px + var(--hdr-gap)); }   /* the floating app logo (36 px, at the screen edge) is the first item of every page: a page header starts BELOW it, never under it */
.sp-header--empty { display: block !important; height: calc(36px + var(--hdr-gap)) !important; min-height: 0 !important; margin-bottom: 0 !important; visibility: hidden; pointer-events: none; }   /* a page with no header text / picture: no visible header, BUT the zone under the floating app logo (36 px + gap) stays free, so the first item never slides under the logo */
.sp-header--noname .sp-header-logo { margin-top: 0; }
/* Nested inside another app (iframe): the host already shows the title, picture and sub-title */
html.sp-embedded .sp-header { display: none !important; }
.sp-info-link { display: block; box-sizing: border-box; text-decoration: none; text-align: center; margin: 12px 0 4px; }

/* RANDOMNESS ROW: [⚛️] [📡] [🔐] [ℹ️], aligned left, directly under the question. Chosen = glowing in the current colour, the other two dimmed. */
.sp-rng-line { text-align: left; margin: 0; }
.sp-rng-row { display: flex; align-items: center; justify-content: flex-start; gap: 6px; }
.sp-rng-pick { display: inline-flex; align-items: center; justify-content: center; min-width: 38px; height: 38px; padding: 0 4px; font-size: 22px; line-height: 1; background: none; border: none; box-shadow: none; cursor: pointer; -webkit-tap-highlight-color: transparent; opacity: 0.35; transition: opacity .2s; }
.sp-rng-pick.is-on { opacity: 1; animation: spRngGlow 5s ease-in-out infinite; }
.sp-rng-help { opacity: 0.85; font-size: 19px; }
@media (prefers-reduced-motion: reduce) { .sp-rng-pick.is-on { animation: none; filter: drop-shadow(0 0 3px rgba(204,255,0,0.7)); } }


/* ── DATE PILLARS (Chinese date labels): SPGo.pillars() in spgo-extras.js owns the ORDER; these classes own the LOOK. One set for every app. ──
   Information, not a button: no box, no border, no shade. Han size 28 px, gap 8 px, 12DO 36 px on its own row (or same size in the row when compact), 12DO light blue unless a colour rule painted it. */
.sp-pillars { width: 100%; display: flex; flex-direction: column; align-items: center; gap: var(--space-in-block); }
.sp-pillars-row { display: flex; gap: 8px; width: 100%; }
.sp-pillar { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 6px 2px 4px; }
.sp-12do { flex: none; }
.sp-cap { font-family: 'Cinzel', serif; font-size: 9px; letter-spacing: 0.15em; text-transform: uppercase; color: rgba(255,255,255,0.35); }
.sp-pillars .han, .sp-han { font-size: 28px; color: #f5f0e8; text-shadow: 0 0 6px rgba(255,255,255,0.35); }
.sp-pillars .han.glow-crisp { text-shadow: 0 0 1px #fff, 0 0 3px rgba(255,255,255,0.95), 0 0 6px rgba(255,255,255,0.45); }
.sp-pillars .sp-12do .han { font-size: 36px; }
.sp-pillars .sp-clock { margin-top: calc(var(--space-block) - var(--space-in-block)); }   /* standard section spacing between the pillars and the clock */

/* SPLASH = exactly one window, never a scroll bar: while a splash is on screen the page cannot scroll, so the credit line and the playback buttons always stay at their edge distance. */
.screen[id$="-splash"] { height: 100vh; height: 100dvh; max-height: 100dvh; overflow: hidden; }
html:has(.screen.active[id$="-splash"]), html:has(.screen.active[id$="-splash"]) body { overflow: hidden; }


/* ── VISIBILITY PICKER (who may see a field): one row of 4 equal small buttons, the chosen one is-on.  <div class="sp-vis"><button class="sp-btn sp-choice sp-vis-btn is-on">🌐 Everyone</button> ... </div>
   Used by the Contact Book. Same look as the choice tiles (sp-btn sp-choice); only the size is smaller so that four fit in one row at 412 px. ── */
.sp-vis { display: flex; gap: 6px; width: 100%; }
.sp-vis-btn { flex: 1; min-width: 0; padding: 9px 2px; font-family: 'Cinzel', serif; font-size: 10px; letter-spacing: 0.02em; line-height: 1.25; }
