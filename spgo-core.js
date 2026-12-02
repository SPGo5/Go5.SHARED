/* Global touch feedback — every button gets a press feel */
button:active, a.card:active, [onclick]:active {
  opacity: 0.75 !important;
  transform: scale(0.96) !important;
  transition: opacity 0.08s, transform 0.08s !important;
}

/* Profile pic top-right */
#profile-corner {
  position: fixed;
  top: 12px;
  right: 14px;
  z-index: 9999;
  display: none;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
#profile-corner img {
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
  top: 60px;
  right: 10px;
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
  --font-han:            'Klee One', 'Ma Shan Zheng', 'KaiTi', 'Kaiti SC', 'STKaiti', cursive;   /* all Chinese text */
  --color-gloss-hv:      rgba(255,255,255,0.55);   /* Han Viet line under Chinese */
  --color-gloss-en:      rgba(255,255,255,0.38);   /* English line under Chinese */
  --font-han-2:          'Iansui', 'Klee One', 'KaiTi', 'Kaiti SC', 'STKaiti', cursive;   /* 2nd Chinese font (e.g. 12DO) */
  --color-warning:       #ff3b3b;                  /* bright warning red */
  --color-ext-name1:     #9900ff;
  --color-light-bg:      #f0efe9;                  /* light boxes / light buttons (not pure white) */
  --color-light-text:    var(--navy);              /* text on light boxes / buttons */
  --color-today:         var(--color-screen-border);   /* "Today" highlight: muted blue close to the background */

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
.warning-text { color: var(--color-warning); font-weight: 600; text-shadow: 0 0 8px rgba(255,59,59,0.45); }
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
   Sizes: brand--lg (splash), brand--md (login, main), brand--sm (inner screens). Logo glow colour: set --brand-glow (r,g,b) on :root. */
.brand { display: flex; flex-direction: column; align-items: center; text-align: center; width: 100%; }
.brand-title { font-family: var(--font-han); font-size: 30px; line-height: 1.15; color: #f5f0e8; text-shadow: 0 0 8px rgba(255,245,80,0.8); }
.brand-logo {
  width: auto; object-fit: contain; height: 110px; margin: 12px 0 10px;
  filter: drop-shadow(0 0 8px rgba(var(--brand-glow,204,255,0),0.95)) drop-shadow(0 0 28px rgba(var(--brand-glow,204,255,0),0.55)) drop-shadow(0 0 60px rgba(var(--brand-glow,204,255,0),0.25));
}
.brand-sub { font-family: 'Cinzel', serif; font-size: 12px; letter-spacing: 0.2em; color: #e0b0ff; }
.brand--lg .brand-title { font-size: 48px; text-shadow: 0 0 8px rgba(255,245,80,0.9), 0 0 30px rgba(255,243,100,0.6); }
.brand--lg .brand-logo  { height: 190px; margin: 20px 0 16px; }
.brand--lg .brand-sub   { font-size: 14px; }
.brand--sm .brand-title { font-size: 24px; }
.brand--sm .brand-logo  { height: 56px; margin: 8px 0 6px; }
.brand--sm .brand-sub   { font-size: 10px; }

.han-gloss { display: flex; flex-direction: column; align-items: center; gap: 1px; text-align: center; line-height: 1.25; }
.han-gloss-hv { font-family: 'Crimson Pro', serif; font-size: 12px; color: var(--color-gloss-hv); }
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
  padding: 20px 0 16px;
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
   All loading/status text across the portal must use:
   - Font: Crimson Pro, italic
   - Color: #ccff00 (lime) while loading, rgba(255,255,255,0.5) on error
   - Animation: haircutPulse 1.2s ease-in-out infinite
   - Text: "Loading…" (never "Loading your charts...", "Searching...", etc.)
   - Apply class "sp-loading" to any loading text element
   - Apply class "sp-loading-img" to any logo image shown while loading
   The verifying screen also follows this pattern.
   ============================================================ */
.sp-loading {
  font-family: 'Crimson Pro', serif !important;
  font-style: italic !important;
  font-size: 15px !important;
  color: #ccff00 !important;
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

/* Result source caption — never italic */
#kw-result-source { font-style: normal; }
