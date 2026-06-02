// src/index.ts
import { fileURLToPath } from "node:url";
import { dirname, isAbsolute, join as join2, resolve } from "node:path";
import { mkdirSync } from "node:fs";
import { z } from "zod";

// src/templates/theme.ts
var THEMES = {
  // Default — matches the neon trading-bootcamp aesthetic: ink-black ground,
  // hot-pink → cyan accents, chrome + gold for the hero and premium badges.
  "neon-dark": {
    id: "neon-dark",
    bg: "#05070d",
    bg2: "#0a0f1c",
    surface: "rgba(13,18,33,0.72)",
    surfaceBorder: "rgba(120,140,200,0.18)",
    text: "#f4f7ff",
    textDim: "#aab4cf",
    accentA: "#ff2e87",
    // hot pink/magenta
    accentB: "#19c3ff",
    // electric cyan
    accentC: "#7a5cff",
    // violet
    gold: "#ffcf4d",
    headlineGradient: "linear-gradient(92deg,#ff2e87 0%,#ff5ea8 35%,#19c3ff 100%)",
    chromeGradient: "linear-gradient(180deg,#ffffff 0%,#e9eefc 38%,#9fb0cf 55%,#ffffff 72%,#c7d2ec 100%)"
  },
  // Electric violet — SaaS / launch energy.
  "violet-surge": {
    id: "violet-surge",
    bg: "#070512",
    bg2: "#120a26",
    surface: "rgba(22,14,44,0.72)",
    surfaceBorder: "rgba(150,120,255,0.20)",
    text: "#f6f3ff",
    textDim: "#b7add9",
    accentA: "#b14bff",
    accentB: "#2ad7ff",
    accentC: "#ff5ec7",
    gold: "#ffd24d",
    headlineGradient: "linear-gradient(92deg,#b14bff 0%,#ff5ec7 45%,#2ad7ff 100%)",
    chromeGradient: "linear-gradient(180deg,#ffffff 0%,#efe9ff 38%,#b3a8d8 55%,#ffffff 72%,#d4ccf0 100%)"
  },
  // Emerald fintech — money/markets without the pink.
  "emerald-cash": {
    id: "emerald-cash",
    bg: "#04090a",
    bg2: "#06151a",
    surface: "rgba(8,24,28,0.72)",
    surfaceBorder: "rgba(80,200,180,0.18)",
    text: "#effdf7",
    textDim: "#9fc8bd",
    accentA: "#00e08a",
    accentB: "#22d3ee",
    accentC: "#a7f34d",
    gold: "#ffd24d",
    headlineGradient: "linear-gradient(92deg,#00e08a 0%,#22d3ee 60%,#a7f34d 100%)",
    chromeGradient: "linear-gradient(180deg,#ffffff 0%,#e7faf1 38%,#9fc8bd 55%,#ffffff 72%,#cdeee0 100%)"
  },
  // Ember — crypto / high-energy red-orange.
  "ember-pro": {
    id: "ember-pro",
    bg: "#0a0604",
    bg2: "#1a0c06",
    surface: "rgba(30,14,8,0.74)",
    surfaceBorder: "rgba(255,150,90,0.20)",
    text: "#fff4ec",
    textDim: "#d6b3a1",
    accentA: "#ff5a1f",
    accentB: "#ffb020",
    accentC: "#ff2e6a",
    gold: "#ffce54",
    headlineGradient: "linear-gradient(92deg,#ff2e6a 0%,#ff5a1f 50%,#ffb020 100%)",
    chromeGradient: "linear-gradient(180deg,#ffffff 0%,#fdeee2 38%,#d6b3a1 55%,#ffffff 72%,#f0d8c8 100%)"
  }
};
var DEFAULT_THEME = "neon-dark";
function resolveTheme(id) {
  return THEMES[id ?? DEFAULT_THEME] ?? THEMES[DEFAULT_THEME];
}
var SIZE_PRESETS = {
  "2:3": { width: 1080, height: 1620 },
  // default — same proportions as the sample
  "social-portrait": { width: 1080, height: 1350 },
  // 4:5 IG feed
  "4:5": { width: 1080, height: 1350 },
  story: { width: 1080, height: 1920 },
  // 9:16 IG/WA status
  "9:16": { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
  "1:1": { width: 1080, height: 1080 },
  a4: { width: 2480, height: 3508 },
  // 300 dpi print
  letter: { width: 2550, height: 3300 }
};
var DEFAULT_SIZE = "2:3";
function resolveSize(opts) {
  if (opts.width && opts.height) return { width: opts.width, height: opts.height };
  return SIZE_PRESETS[opts.size ?? DEFAULT_SIZE] ?? SIZE_PRESETS[DEFAULT_SIZE];
}
var ESC = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};
function esc(s) {
  if (s === void 0 || s === null) return "";
  return String(s).replace(/[&<>"']/g, (c) => ESC[c]);
}

// src/templates/icons.ts
var PATHS = {
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  dollar: '<line x1="12" y1="2" x2="12" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  candle: '<rect x="9" y="6" width="6" height="9" rx="1"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="15" x2="12" y2="22"/>',
  "chart-up": '<path d="M3 17l6-6 4 4 7-8"/><path d="M14 7h7v7" stroke-linecap="round"/>',
  chart: '<line x1="3" y1="21" x2="21" y2="21"/><rect x="5" y="11" width="3" height="7"/><rect x="11" y="6" width="3" height="12"/><rect x="17" y="14" width="3" height="4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  clipboard: '<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2"/>',
  layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9"/><line x1="12" y1="8" x2="12" y2="21"/><path d="M12 8S10 2 7 4s5 4 5 4zM12 8s2-6 5-4-5 4-5 4z"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  bed: '<path d="M3 7v12"/><path d="M3 12h18"/><path d="M21 12V8a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v4"/><path d="M21 19v-3"/>',
  food: '<path d="M4 3v7a3 3 0 0 0 6 0V3"/><line x1="7" y1="10" x2="7" y2="21"/><path d="M17 3c-1.5 0-3 1.5-3 5s1.5 5 3 5v8"/>',
  wifi: '<path d="M5 12.5a10 10 0 0 1 14 0"/><path d="M8.5 16a5 5 0 0 1 7 0"/><line x1="12" y1="19.5" x2="12" y2="19.5"/>',
  lock: '<rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  video: '<rect x="2" y="6" width="14" height="12" rx="2"/><polygon points="16 9 22 6 22 18 16 15"/>',
  pin: '<path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21v-1a6 6 0 0 1 12 0v1"/><path d="M16 5a3.5 3.5 0 0 1 0 7"/><path d="M17 21v-1a6 6 0 0 0-3-5"/>',
  certificate: '<rect x="3" y="4" width="18" height="13" rx="2"/><circle cx="12" cy="17" r="3"/><path d="M10.5 19.5 9 23l3-1.5L15 23l-1.5-3.5"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="3" y1="12" x2="21" y2="12"/>',
  star: '<polygon points="12 2 15 9 22 9.5 17 14.5 18.5 21.5 12 17.5 5.5 21.5 7 14.5 2 9.5 9 9"/>',
  zap: '<polygon points="13 2 4 14 11 14 11 22 20 10 13 10 13 2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/><line x1="12" y1="14" x2="12" y2="18"/><path d="M8 21h8M9 21v-3h6v3"/>',
  rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M9 11a8 8 0 0 1 8-8 8 8 0 0 1-8 8z"/><path d="M12 8a6 6 0 0 1 4 4l-4 3-3-3z"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-1 5 3 3 0 0 0 1 5 3 3 0 0 0 3 3 2.5 2.5 0 0 0 3-2.5V6.5A2.5 2.5 0 0 0 9 4z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 1 5 3 3 0 0 1-1 5 3 3 0 0 1-3 3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'
};
var ICON_NAMES = Object.keys(PATHS);
function icon(name, px = 28, stroke = 2) {
  const body = PATHS[name ?? ""] ?? PATHS.sparkle;
  return `<svg viewBox="0 0 24 24" width="${px}" height="${px}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

// src/templates/event-promo.ts
var accentVar = {
  A: "var(--a)",
  B: "var(--b)",
  C: "var(--c)",
  gold: "var(--gold)"
};
function headlineLine(text, style = "gradient") {
  const cls = style === "chrome" ? "hl-chrome" : style === "cyan" ? "hl-cyan" : style === "pink" ? "hl-pink" : style === "violet" ? "hl-violet" : style === "plain" ? "hl-plain" : "hl-grad";
  return `<span class="hl ${cls}">${esc(text)}</span>`;
}
function checklist(items) {
  if (!items?.length) return "";
  return `<ul class="checklist">${items.map(
    (t) => `<li><span class="ck">${icon("check", 15, 3)}</span><span>${esc(t)}</span></li>`
  ).join("")}</ul>`;
}
function brandBlock(b) {
  if (!b || !b.logo && !b.name) return "";
  const inner = b.logo ? `<img src="${esc(b.logo)}" alt="${esc(b.name ?? "brand")}"/>` : `<span>${esc(b.name)}</span>`;
  return `<div class="brand-chip">${inner}</div>`;
}
function badgeBlock(badge) {
  if (!badge?.lines?.length) return "";
  const lines = badge.lines.map((l) => `<div class="bdg-line">${esc(l)}</div>`).join("");
  return `<div class="badge"><div class="badge-ring"><div class="badge-inner">${lines}${badge.sub ? `<div class="bdg-sub">${esc(badge.sub)}</div>` : ""}</div></div></div>`;
}
function datesBlock(dates) {
  if (!dates?.items?.length) return "";
  const cells = dates.items.map(
    (d, i) => `${i > 0 ? '<div class="date-div"></div>' : ""}<div class="date-cell"><div class="date-day">${esc(d.day)}</div>${d.month ? `<div class="date-mon">${esc(d.month)}</div>` : ""}${d.note ? `<div class="date-note">${esc(d.note)}</div>` : ""}</div>`
  ).join("");
  const panel = dates.panel ? `<div class="panel glass">${dates.panel.title ? `<div class="panel-title">${esc(dates.panel.title)}</div>` : ""}${dates.panel.pill ? `<div class="panel-pill">${esc(dates.panel.pill)}</div>` : ""}${dates.panel.note ? `<div class="panel-note">${icon(dates.panel.icon ?? "pin", 18, 2)}<span>${esc(
    dates.panel.note
  )}</span></div>` : ""}</div>` : "";
  return `<div class="dates-row"><div class="dates glass">${cells}</div>${panel}</div>`;
}
function columnsBlock(cols) {
  if (!cols?.length) return "";
  const items = cols.map((c) => {
    const col = accentVar[c.iconColor ?? "A"];
    const photo = c.photo ? `<div class="col-photo"><img src="${esc(c.photo)}"/></div>` : "";
    return `<div class="col glass" style="--col:${col}"><div class="col-head"><span class="col-ic">${icon(c.icon ?? "star", 26, 2.2)}</span><div><div class="col-title">${esc(c.title)}</div>${c.subtitle ? `<div class="col-sub">${esc(c.subtitle)}</div>` : ""}</div></div>` + photo + checklist(c.items) + `</div>`;
  }).join("");
  return `<div class="cols cols-${cols.length}">${items}</div>`;
}
function sectionTitle(title) {
  if (!title) return "";
  return `<div class="sec-title"><span>${esc(title)}</span></div>`;
}
function iconGridBlock(grid) {
  if (!grid?.items?.length) return "";
  const cells = grid.items.map(
    (it) => `<div class="ig-cell glass"><span class="ig-ic">${icon(it.icon ?? "sparkle", 30, 2)}</span><div class="ig-label">${esc(it.label)}</div></div>`
  ).join("");
  return `<div class="icon-grid">${cells}</div>`;
}
function cardsBlock(cards) {
  if (!cards?.length) return "";
  const items = cards.map((c) => {
    const photo = c.photo ? `<div class="card-photo"><img src="${esc(c.photo)}"/></div>` : "";
    const head = c.title ? `<div class="card-title">${c.icon ? `<span class="card-ic">${icon(c.icon, 24, 2.2)}</span>` : ""}${esc(c.title)}</div>` : "";
    const note = c.note ? `<div class="card-note">${esc(c.note)}</div>` : "";
    return `<div class="card glass${c.highlight ? " card-hi" : ""}${c.variant === "gift" ? " card-gift" : ""}">${head}${photo}${checklist(c.items)}${note}</div>`;
  }).join("");
  return `<div class="cards cards-${cards.length}">${items}</div>`;
}
function ctaBlock(cta) {
  if (!cta?.title) return "";
  const side = cta.sideTitle || cta.sideSub ? `<div class="cta-side">${cta.sideTitle ? `<div class="cta-side-t">${esc(cta.sideTitle)}</div>` : ""}${cta.sideSub ? `<div class="cta-side-s">${esc(cta.sideSub)}</div>` : ""}</div>` : "";
  return `<div class="cta glass"><div class="cta-main">${cta.kicker ? `<div class="cta-kicker">${esc(cta.kicker)}</div>` : ""}<div class="cta-title">${esc(cta.title)}</div></div>${side}</div>`;
}
function footerStripBlock(strip) {
  if (!strip?.items?.length) return "";
  const cells = strip.items.map(
    (it, i) => `${i > 0 ? '<div class="fs-div"></div>' : ""}<div class="fs-cell"><span class="fs-ic">${icon(it.icon ?? "check", 22, 2.2)}</span><div class="fs-text"><div class="fs-label">${esc(it.label)}</div>${it.sub ? `<div class="fs-sub">${esc(it.sub)}</div>` : ""}</div></div>`
  ).join("");
  return `<div class="footer-strip glass">${cells}</div>`;
}
function footerBlock(f) {
  if (!f || !f.logo && !f.name && !f.tagline) return "";
  const brand = f.logo ? `<img class="ft-logo" src="${esc(f.logo)}"/>` : f.name ? `<div class="ft-name">${esc(f.name)}</div>` : "";
  return `<div class="footer">${brand}${f.tagline ? `<div class="ft-tag">${esc(f.tagline)}</div>` : ""}</div>`;
}
function renderEventPromo(data, theme, size) {
  const headline = data.headline.lines.map((l) => headlineLine(l.text, l.style)).join("");
  const css = buildCss(theme, size);
  const body = `<div class="poster"><div class="bg"></div><div class="content"><header class="hero"><div class="hero-top">${brandBlock(data.brand)}${badgeBlock(data.badge)}</div><h1 class="headline">${headline}</h1>${data.tagline ? `<div class="tagline">${esc(data.tagline)}</div>` : ""}</header>` + datesBlock(data.dates) + columnsBlock(data.columns) + sectionTitle(data.sectionTitle) + iconGridBlock(data.iconGrid) + cardsBlock(data.cards) + ctaBlock(data.cta) + footerStripBlock(data.footerStrip) + footerBlock(data.footer) + `</div></div>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/>
<style>${css}</style></head><body>${body}</body></html>`;
}
function buildCss(t, size) {
  const u = (size.width / 1080).toFixed(4);
  return `
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@600;700;800;900&family=Inter:wght@400;500;600;700;800;900&display=swap');
:root{
  --a:${t.accentA}; --b:${t.accentB}; --c:${t.accentC}; --gold:${t.gold};
  --bg:${t.bg}; --bg2:${t.bg2}; --surface:${t.surface}; --border:${t.surfaceBorder};
  --text:${t.text}; --dim:${t.textDim};
  --grad:${t.headlineGradient}; --chrome:${t.chromeGradient};
  --u:${u};
}
*{margin:0;padding:0;box-sizing:border-box;-webkit-font-smoothing:antialiased;}
html,body{width:${size.width}px;height:${size.height}px;background:var(--bg);}
body{font-family:'Inter',system-ui,Arial,sans-serif;color:var(--text);overflow:hidden;}
.poster{position:relative;width:${size.width}px;height:${size.height}px;overflow:hidden;
  background:radial-gradient(120% 80% at 50% -10%, var(--bg2) 0%, var(--bg) 55%);}
.bg{position:absolute;inset:0;pointer-events:none;
  background:
    radial-gradient(40% 28% at 12% 6%, color-mix(in srgb,var(--a) 38%,transparent) 0%, transparent 70%),
    radial-gradient(42% 30% at 90% 10%, color-mix(in srgb,var(--b) 34%,transparent) 0%, transparent 72%),
    radial-gradient(50% 30% at 50% 102%, color-mix(in srgb,var(--c) 26%,transparent) 0%, transparent 75%),
    repeating-linear-gradient(90deg, rgba(255,255,255,.025) 0 1px, transparent 1px calc(46px*var(--u))),
    repeating-linear-gradient(0deg, rgba(255,255,255,.022) 0 1px, transparent 1px calc(46px*var(--u)));}
.bg::after{content:'';position:absolute;inset:0;opacity:.5;
  background:
    repeating-linear-gradient(90deg, transparent 0 calc(20px*var(--u)),
      color-mix(in srgb,var(--b) 16%,transparent) calc(20px*var(--u)) calc(26px*var(--u)),
      transparent calc(26px*var(--u)) calc(62px*var(--u)));
  -webkit-mask-image:linear-gradient(180deg, rgba(0,0,0,.6) 0%, transparent 30%, transparent 70%, rgba(0,0,0,.5) 100%);
          mask-image:linear-gradient(180deg, rgba(0,0,0,.6) 0%, transparent 30%, transparent 70%, rgba(0,0,0,.5) 100%);}
.content{position:relative;z-index:2;padding:calc(54px*var(--u)) calc(48px*var(--u));
  display:flex;flex-direction:column;gap:calc(26px*var(--u));height:100%;}
.glass{background:var(--surface);border:1px solid var(--border);border-radius:calc(22px*var(--u));
  box-shadow:0 calc(8px*var(--u)) calc(40px*var(--u)) rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.05);
  backdrop-filter:blur(6px);}

/* hero */
.hero{display:flex;flex-direction:column;gap:calc(10px*var(--u));}
.hero-top{display:flex;justify-content:space-between;align-items:flex-start;min-height:calc(70px*var(--u));}
.brand-chip{background:#fff;border-radius:calc(14px*var(--u));padding:calc(12px*var(--u)) calc(24px*var(--u));
  display:flex;align-items:center;box-shadow:0 calc(6px*var(--u)) calc(24px*var(--u)) rgba(0,0,0,.5);}
.brand-chip img{height:calc(46px*var(--u));display:block;}
.brand-chip span{font-family:'Archivo';font-weight:900;color:#0a0a0a;font-size:calc(34px*var(--u));letter-spacing:.04em;}
.badge{flex:0 0 auto;}
.badge-ring{width:calc(168px*var(--u));height:calc(168px*var(--u));border-radius:50%;
  background:conic-gradient(from 210deg, var(--gold), #fff4cc, var(--gold), #b8860b, var(--gold));
  padding:calc(5px*var(--u));box-shadow:0 0 calc(38px*var(--u)) color-mix(in srgb,var(--gold) 55%,transparent);}
.badge-inner{width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 50% 35%, #1a1407, #0a0a0a);
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(2px*var(--u));
  border:calc(2px*var(--u)) solid rgba(255,210,90,.4);}
.bdg-line{font-family:'Archivo';font-weight:900;color:var(--gold);font-size:calc(26px*var(--u));
  line-height:1;text-shadow:0 0 calc(12px*var(--u)) color-mix(in srgb,var(--gold) 60%,transparent);}
.bdg-sub{font-family:'Archivo';font-weight:800;color:#fff;font-size:calc(13px*var(--u));letter-spacing:.12em;margin-top:calc(4px*var(--u));}

.headline{display:flex;flex-direction:column;line-height:.86;margin-top:calc(4px*var(--u));}
.hl{font-family:'Anton','Archivo';font-weight:900;text-transform:uppercase;letter-spacing:.005em;
  font-size:calc(150px*var(--u));}
.hl-grad{background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 calc(3px*var(--u)) calc(20px*var(--u)) color-mix(in srgb,var(--a) 45%,transparent));}
.hl-chrome{background:var(--chrome);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 calc(4px*var(--u)) calc(8px*var(--u)) rgba(0,0,0,.6));}
.hl-cyan{color:var(--b);text-shadow:0 0 calc(26px*var(--u)) color-mix(in srgb,var(--b) 65%,transparent);}
.hl-pink{color:var(--a);text-shadow:0 0 calc(26px*var(--u)) color-mix(in srgb,var(--a) 65%,transparent);}
.hl-violet{color:var(--c);text-shadow:0 0 calc(26px*var(--u)) color-mix(in srgb,var(--c) 65%,transparent);}
.hl-plain{color:var(--text);}
.tagline{font-family:'Archivo';font-weight:800;font-size:calc(30px*var(--u));color:var(--dim);
  letter-spacing:.02em;margin-top:calc(8px*var(--u));text-transform:uppercase;}
.tagline b,.tagline strong{color:var(--gold);}

/* dates */
.dates-row{display:flex;gap:calc(22px*var(--u));}
.dates{flex:1;display:flex;align-items:center;justify-content:space-around;padding:calc(26px*var(--u)) calc(20px*var(--u));}
.date-cell{display:flex;flex-direction:column;align-items:center;}
.date-day{font-family:'Anton';font-size:calc(86px*var(--u));line-height:.9;
  background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;}
.date-mon{font-family:'Archivo';font-weight:800;font-size:calc(20px*var(--u));color:var(--text);letter-spacing:.06em;}
.date-note{font-family:'Inter';font-weight:600;font-size:calc(15px*var(--u));color:var(--dim);}
.date-div{width:calc(2px*var(--u));align-self:stretch;margin:calc(8px*var(--u)) 0;
  background:linear-gradient(180deg,transparent,var(--border),transparent);}
.panel{flex:1;display:flex;flex-direction:column;justify-content:center;gap:calc(10px*var(--u));padding:calc(26px*var(--u));}
.panel-title{font-family:'Anton';font-size:calc(46px*var(--u));color:var(--gold);line-height:1;
  text-shadow:0 0 calc(20px*var(--u)) color-mix(in srgb,var(--gold) 45%,transparent);}
.panel-pill{align-self:flex-start;background:var(--grad);color:#fff;font-family:'Archivo';font-weight:900;
  font-size:calc(24px*var(--u));padding:calc(7px*var(--u)) calc(22px*var(--u));border-radius:calc(10px*var(--u));letter-spacing:.05em;}
.panel-note{display:flex;align-items:center;gap:calc(10px*var(--u));color:var(--text);font-weight:700;font-size:calc(19px*var(--u));}
.panel-note svg{color:var(--gold);flex:0 0 auto;}

/* feature columns */
.cols{display:grid;gap:calc(22px*var(--u));}
.cols-2{grid-template-columns:1fr 1fr;}
.cols-3{grid-template-columns:1fr 1fr 1fr;}
.col{padding:calc(24px*var(--u));display:flex;flex-direction:column;gap:calc(14px*var(--u));border-color:color-mix(in srgb,var(--col) 30%,var(--border));}
.col-head{display:flex;align-items:center;gap:calc(14px*var(--u));}
.col-ic{color:var(--col);display:flex;filter:drop-shadow(0 0 calc(12px*var(--u)) color-mix(in srgb,var(--col) 60%,transparent));}
.col-title{font-family:'Archivo';font-weight:900;font-size:calc(36px*var(--u));color:var(--text);text-transform:uppercase;line-height:1;}
.col-sub{font-family:'Inter';font-weight:600;font-size:calc(16px*var(--u));color:var(--dim);letter-spacing:.04em;text-transform:uppercase;}
.col-photo{border-radius:calc(14px*var(--u));overflow:hidden;height:calc(150px*var(--u));}
.col-photo img{width:100%;height:100%;object-fit:cover;display:block;}

/* checklist */
.checklist{list-style:none;display:flex;flex-direction:column;gap:calc(9px*var(--u));}
.checklist li{display:flex;gap:calc(11px*var(--u));align-items:flex-start;font-size:calc(19px*var(--u));font-weight:600;color:var(--text);line-height:1.25;}
.ck{flex:0 0 auto;width:calc(24px*var(--u));height:calc(24px*var(--u));border-radius:50%;display:flex;align-items:center;justify-content:center;margin-top:calc(1px*var(--u));
  background:var(--grad);color:#fff;}

/* section title */
.sec-title{display:flex;justify-content:center;margin-top:calc(4px*var(--u));}
.sec-title span{font-family:'Archivo';font-weight:900;text-transform:uppercase;font-size:calc(34px*var(--u));
  letter-spacing:.04em;color:var(--gold);padding:calc(10px*var(--u)) calc(40px*var(--u));border-radius:calc(40px*var(--u));
  background:var(--surface);border:1px solid color-mix(in srgb,var(--gold) 40%,var(--border));
  box-shadow:0 0 calc(30px*var(--u)) color-mix(in srgb,var(--gold) 25%,transparent);}

/* icon grid */
.icon-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:calc(16px*var(--u));}
.ig-cell{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:calc(10px*var(--u));
  padding:calc(20px*var(--u)) calc(10px*var(--u));text-align:center;min-height:calc(132px*var(--u));}
.ig-ic{color:var(--a);display:flex;filter:drop-shadow(0 0 calc(10px*var(--u)) color-mix(in srgb,var(--a) 55%,transparent));}
.ig-cell:nth-child(5n+2) .ig-ic{color:var(--b);}
.ig-cell:nth-child(5n+3) .ig-ic{color:var(--c);}
.ig-cell:nth-child(5n+4) .ig-ic{color:var(--gold);}
.ig-label{font-family:'Archivo';font-weight:800;font-size:calc(14px*var(--u));text-transform:uppercase;color:var(--text);line-height:1.15;letter-spacing:.02em;}

/* info cards */
.cards{display:grid;gap:calc(22px*var(--u));}
.cards-2{grid-template-columns:1fr 1fr;}
.cards-3{grid-template-columns:1fr 1fr 1fr;}
.card{padding:calc(24px*var(--u));display:flex;flex-direction:column;gap:calc(13px*var(--u));}
.card-hi{border-color:color-mix(in srgb,var(--gold) 45%,var(--border));box-shadow:0 0 calc(34px*var(--u)) color-mix(in srgb,var(--gold) 20%,transparent),inset 0 1px 0 rgba(255,255,255,.06);}
.card-gift{border-color:color-mix(in srgb,var(--a) 45%,var(--border));}
.card-title{font-family:'Archivo';font-weight:900;text-transform:uppercase;font-size:calc(28px*var(--u));color:var(--text);
  display:flex;align-items:center;gap:calc(10px*var(--u));line-height:1.05;}
.card-ic{color:var(--gold);display:flex;}
.card-gift .card-ic{color:var(--a);}
.card-photo{border-radius:calc(12px*var(--u));overflow:hidden;height:calc(120px*var(--u));}
.card-photo img{width:100%;height:100%;object-fit:cover;display:block;}
.card-note{font-size:calc(13px*var(--u));color:var(--dim);font-style:italic;}

/* CTA band */
.cta{display:flex;align-items:center;justify-content:space-between;gap:calc(24px*var(--u));padding:calc(30px*var(--u)) calc(36px*var(--u));
  border-color:color-mix(in srgb,var(--a) 35%,var(--border));
  background:linear-gradient(100deg, color-mix(in srgb,var(--a) 16%,var(--surface)), color-mix(in srgb,var(--b) 14%,var(--surface)));}
.cta-kicker{font-family:'Archivo';font-weight:800;font-size:calc(26px*var(--u));color:var(--text);text-transform:uppercase;letter-spacing:.02em;}
.cta-title{font-family:'Anton';font-size:calc(72px*var(--u));line-height:.92;
  background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;}
.cta-side{flex:0 0 auto;text-align:center;background:var(--bg);border:1px solid color-mix(in srgb,var(--a) 50%,var(--border));
  border-radius:calc(16px*var(--u));padding:calc(18px*var(--u)) calc(30px*var(--u));box-shadow:0 0 calc(28px*var(--u)) color-mix(in srgb,var(--a) 30%,transparent);}
.cta-side-t{font-family:'Anton';font-size:calc(40px*var(--u));color:var(--a);line-height:1;text-shadow:0 0 calc(18px*var(--u)) color-mix(in srgb,var(--a) 55%,transparent);}
.cta-side-s{font-family:'Archivo';font-weight:800;font-size:calc(20px*var(--u));color:var(--text);letter-spacing:.06em;margin-top:calc(4px*var(--u));}

/* footer strip */
.footer-strip{display:flex;align-items:center;justify-content:space-between;padding:calc(20px*var(--u)) calc(26px*var(--u));}
.fs-cell{display:flex;align-items:center;gap:calc(12px*var(--u));flex:1;justify-content:center;}
.fs-ic{color:var(--b);display:flex;flex:0 0 auto;}
.fs-cell:nth-child(4n+3) .fs-ic{color:var(--a);}
.fs-label{font-family:'Archivo';font-weight:900;font-size:calc(17px*var(--u));text-transform:uppercase;color:var(--text);line-height:1.05;}
.fs-sub{font-size:calc(13px*var(--u));color:var(--dim);font-weight:600;}
.fs-div{width:calc(2px*var(--u));height:calc(40px*var(--u));background:linear-gradient(180deg,transparent,var(--border),transparent);}

/* footer brand */
.footer{margin-top:auto;display:flex;flex-direction:column;align-items:center;gap:calc(6px*var(--u));padding-top:calc(8px*var(--u));}
.ft-logo{height:calc(52px*var(--u));}
.ft-name{font-family:'Archivo';font-weight:900;font-size:calc(48px*var(--u));letter-spacing:.06em;color:var(--text);}
.ft-tag{font-family:'Archivo';font-weight:700;font-size:calc(18px*var(--u));letter-spacing:.34em;color:var(--gold);text-transform:uppercase;}
`;
}

// src/render.ts
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { homedir, platform } from "node:os";
var COMMON_ARGS = [
  "--no-sandbox",
  "--disable-setuid-sandbox",
  "--disable-dev-shm-usage",
  "--hide-scrollbars",
  "--force-color-profile=srgb",
  "--disable-lcd-text"
];
function childDirs(parent) {
  try {
    return readdirSync(parent, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => join(parent, d.name)).sort();
  } catch {
    return [];
  }
}
function findBrowser(override) {
  const env = override || process.env.POSTER_BROWSER || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (env && existsSync(env)) return env;
  const os = platform();
  const home = homedir();
  const candidates = [];
  if (os === "win32") {
    const pf = process.env["PROGRAMFILES"] || "C:\\Program Files";
    const pf86 = process.env["PROGRAMFILES(X86)"] || "C:\\Program Files (x86)";
    const local = process.env["LOCALAPPDATA"] || join(home, "AppData", "Local");
    candidates.push(
      join(pf, "Google\\Chrome\\Application\\chrome.exe"),
      join(pf86, "Google\\Chrome\\Application\\chrome.exe"),
      join(local, "Google\\Chrome\\Application\\chrome.exe"),
      join(pf, "Microsoft\\Edge\\Application\\msedge.exe"),
      join(pf86, "Microsoft\\Edge\\Application\\msedge.exe")
    );
    for (const dir of childDirs(join(local, "ms-playwright")))
      if (dir.includes("chromium")) candidates.push(join(dir, "chrome-win", "chrome.exe"));
    for (const dir of childDirs(join(home, ".cache\\puppeteer\\chrome")))
      candidates.push(join(dir, "chrome-win64", "chrome.exe"));
  } else if (os === "darwin") {
    candidates.push(
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
      "/Applications/Chromium.app/Contents/MacOS/Chromium"
    );
    for (const dir of childDirs(join(home, "Library/Caches/ms-playwright")))
      if (dir.includes("chromium"))
        candidates.push(join(dir, "chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium"));
  } else {
    candidates.push(
      "/usr/bin/google-chrome",
      "/usr/bin/google-chrome-stable",
      "/usr/bin/chromium",
      "/usr/bin/chromium-browser",
      "/snap/bin/chromium",
      "/usr/bin/microsoft-edge"
    );
    for (const dir of childDirs(join(home, ".cache/ms-playwright")))
      if (dir.includes("chromium")) candidates.push(join(dir, "chrome-linux", "chrome"));
  }
  return candidates.find((p) => existsSync(p)) ?? null;
}
var INSTALL_HINT = "No Chrome / Edge / Chromium found. Install one of: Google Chrome, Microsoft Edge (preinstalled on Windows), or run `npx playwright install chromium`. Alternatively set the POSTER_BROWSER env var (or the plugin `browserPath` config) to a chrome/edge binary. The render engine reuses an existing browser \u2014 it never downloads one.";
var MIME = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif"
};
function toImageSrc(ref) {
  if (!ref) return "";
  if (/^(https?:|data:)/i.test(ref)) return ref;
  try {
    const buf = readFileSync(ref);
    const ext = ref.slice(ref.lastIndexOf(".")).toLowerCase();
    const mime = MIME[ext] || "image/png";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return "";
  }
}
async function renderHtmlToPng(req) {
  const exe = findBrowser(req.browserPath);
  if (!exe) return { ok: false, error: "no-browser", installHint: INSTALL_HINT };
  let puppeteer;
  try {
    puppeteer = (await import("puppeteer-core")).default ?? await import("puppeteer-core");
  } catch (e) {
    return {
      ok: false,
      error: `puppeteer-core not available: ${e.message}. Run \`npm install\` in the plugin folder.`
    };
  }
  const scale = req.scale ?? 2;
  const headless = req.headless ?? "new";
  const launchOpts = { executablePath: exe, args: [...COMMON_ARGS] };
  if (headless === "old") {
    launchOpts.headless = true;
    launchOpts.ignoreDefaultArgs = ["--headless=new"];
    launchOpts.args.push("--headless=old");
  } else {
    launchOpts.headless = true;
  }
  let browser;
  try {
    browser = await puppeteer.launch(launchOpts);
    const page = await browser.newPage();
    await page.setViewport({ width: req.width, height: req.height, deviceScaleFactor: scale });
    await page.setContent(req.html, { waitUntil: "networkidle0", timeout: req.timeoutMs ?? 8e3 });
    await page.evaluate(async () => {
      try {
        await document.fonts.ready;
      } catch {
      }
    });
    if (req.fit !== false) {
      await page.evaluate(async (targetH) => {
        const root = document.documentElement;
        const poster = document.querySelector(".poster");
        const content = document.querySelector(".content");
        if (!poster || !content) return;
        const baseU = parseFloat(getComputedStyle(root).getPropertyValue("--u")) || 1;
        let u = baseU;
        for (let i = 0; i < 2; i++) {
          poster.style.height = "auto";
          const natural = content.scrollHeight;
          poster.style.height = "";
          if (natural <= targetH + 1) break;
          u = u * (targetH / natural) * 0.985;
          root.style.setProperty("--u", String(u));
          await new Promise((r) => requestAnimationFrame(() => r(null)));
        }
      }, req.height);
    }
    await page.screenshot({
      path: req.outPath,
      type: "png",
      clip: { x: 0, y: 0, width: req.width, height: req.height }
    });
    return {
      ok: true,
      path: req.outPath,
      width: req.width * scale,
      height: req.height * scale,
      browser: exe
    };
  } catch (e) {
    return { ok: false, error: `render failed: ${e.message}`, browser: exe };
  } finally {
    await browser?.close().catch(() => {
    });
  }
}

// src/system-prompt.ts
var POSTER_SYSTEM_PROMPT = `# Poster Studio \u2014 promotional poster generator

You turn a content brief + the operator's photos/logos into a finished poster
PNG. The engine renders HTML/CSS through a headless browser, so you get real
gradient headlines, neon glows, glass cards, icon grids and CTA bands \u2014 the
"neon-dark event/marketing" look.

## What the tool generates vs. what YOU must supply
- GENERATED from CSS: background art, typography, gradient/chrome headlines,
  date strip, glass feature cards, the icon grid (inline-SVG icon set), CTA
  band, footer bar, theme colours.
- SUPPLIED BY THE OPERATOR (you pass file paths or URLs): photographs (venue,
  product, people) and brand LOGOS. The tool composites them \u2014 it does NOT
  generate or invent photos or logos. If the operator hasn't given you an
  image, leave that field out; the block renders cleanly without it.

## Tools
- poster_create \u2014 the flagship "event-promo" template. Pass a structured
  content object (headline lines, dates, feature columns, icon grid, info
  cards, CTA, footer). Every block is OPTIONAL. Best for marketing/event/launch
  posters in this style.
- poster_render_html \u2014 escape hatch. You provide a complete HTML document
  (any CSS) and a size; the tool renders it to PNG. Use when the layout differs
  from the template. Reference local images as file paths \u2014 they are inlined.
- poster_guide \u2014 returns this prompt + the live capability list (themes, size
  presets, icon names, the full content schema).

## Headline styles (per line)
gradient (accent A\u2192B), chrome (metallic silver), cyan, pink, violet, plain.
The sample "TRADING / BOOTCAMP" look = one 'chrome' line + one 'gradient' line.

## Themes
neon-dark (default), violet-surge, emerald-cash, ember-pro.

## Sizes
2:3 (default, 1080\xD71620 \u2014 same proportions as a social/event poster),
social-portrait/4:5, story/9:16, square, a4, letter \u2014 or pass width+height.

## The loop (ALWAYS do this)
1. Draft the content object and call poster_create (or poster_render_html).
2. Open the returned PNG with analyze_image and CRITIQUE it: is text readable,
   do blocks overflow, do the operator's photos sit well, is the hierarchy
   right? The renderer does NOT auto-shrink overflowing text \u2014 keep headlines
   short and limit list items per card.
3. Refine the content/theme/size and re-render until it's right, THEN present
   the file to the operator (present_file) and report done.

## Practical limits (avoid overflow)
- Headline: \u22643 lines, short words (they are huge).
- Icon grid: 5 per row reads best; 5 or 10 items ideal.
- Feature columns: 2 (offline/online style) or 3; \u22645 checklist items each.
- Info cards: 2\u20133; keep titles to ~3 words.
Prefer a taller size (story/a4) when you have a lot of content.`;

// src/index.ts
var __dirname = dirname(fileURLToPath(import.meta.url));
var PLUGIN_ROOT = resolve(__dirname, "..");
var TOOLSET = "poster-studio";
function resolveEnv(cfg) {
  return {
    outDir: cfg?.outputDir || process.env.POSTER_OUTPUT_DIR || join2(PLUGIN_ROOT, "output"),
    browserPath: cfg?.browserPath || process.env.POSTER_BROWSER || void 0,
    headless: cfg?.headless || process.env.POSTER_HEADLESS || "new"
  };
}
function resolveOut(userDir, root) {
  if (!userDir) return root;
  return isAbsolute(userDir) ? resolve(userDir) : resolve(root, userDir);
}
function outPath(dir, name) {
  mkdirSync(dir, { recursive: true });
  const safe = (name?.replace(/[^a-z0-9_-]+/gi, "-").replace(/^-+|-+$/g, "") || `poster-${Date.now()}`).slice(0, 80);
  return join2(dir, safe.endsWith(".png") ? safe : `${safe}.png`);
}
function resolveAssets(d) {
  const data = JSON.parse(JSON.stringify(d));
  if (data.brand?.logo) data.brand.logo = toImageSrc(data.brand.logo);
  if (data.footer?.logo) data.footer.logo = toImageSrc(data.footer.logo);
  data.columns?.forEach((c) => {
    if (c.photo) c.photo = toImageSrc(c.photo);
  });
  data.cards?.forEach((c) => {
    if (c.photo) c.photo = toImageSrc(c.photo);
  });
  return data;
}
var headlineLine2 = z.object({
  text: z.string(),
  style: z.enum(["gradient", "chrome", "cyan", "pink", "violet", "plain"]).optional()
});
var eventPromoSchema = z.object({
  brand: z.object({ logo: z.string().optional(), name: z.string().optional() }).optional(),
  badge: z.object({ lines: z.array(z.string()), sub: z.string().optional() }).optional(),
  headline: z.object({ lines: z.array(headlineLine2).min(1) }),
  tagline: z.string().optional(),
  dates: z.object({
    items: z.array(
      z.object({ day: z.string(), month: z.string().optional(), note: z.string().optional() })
    ),
    panel: z.object({
      title: z.string().optional(),
      pill: z.string().optional(),
      note: z.string().optional(),
      icon: z.string().optional()
    }).optional()
  }).optional(),
  columns: z.array(
    z.object({
      icon: z.string().optional(),
      iconColor: z.enum(["A", "B", "C", "gold"]).optional(),
      title: z.string(),
      subtitle: z.string().optional(),
      photo: z.string().optional(),
      items: z.array(z.string()).optional()
    })
  ).optional(),
  sectionTitle: z.string().optional(),
  iconGrid: z.object({ items: z.array(z.object({ icon: z.string().optional(), label: z.string() })) }).optional(),
  cards: z.array(
    z.object({
      title: z.string().optional(),
      icon: z.string().optional(),
      photo: z.string().optional(),
      items: z.array(z.string()).optional(),
      note: z.string().optional(),
      highlight: z.boolean().optional(),
      variant: z.enum(["list", "gift"]).optional()
    })
  ).optional(),
  cta: z.object({
    kicker: z.string().optional(),
    title: z.string(),
    sideTitle: z.string().optional(),
    sideSub: z.string().optional()
  }).optional(),
  footerStrip: z.object({
    items: z.array(
      z.object({ icon: z.string().optional(), label: z.string(), sub: z.string().optional() })
    )
  }).optional(),
  footer: z.object({ logo: z.string().optional(), name: z.string().optional(), tagline: z.string().optional() }).optional()
});
var sizeFields = {
  theme: z.enum(["neon-dark", "violet-surge", "emerald-cash", "ember-pro"]).optional(),
  size: z.enum(["2:3", "social-portrait", "4:5", "story", "9:16", "square", "1:1", "a4", "letter"]).optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  scale: z.number().optional(),
  outputDir: z.string().optional(),
  name: z.string().optional()
};
var createSchemaOverride = {
  type: "object",
  properties: {
    content: {
      type: "object",
      description: "Poster content. ALL blocks optional except headline. Omit a block to skip it. Photos/logos: pass an absolute file path or http(s) URL \u2014 the tool inlines them; it never generates imagery.",
      properties: {
        brand: { type: "object", properties: { logo: { type: "string" }, name: { type: "string" } } },
        badge: {
          type: "object",
          description: 'Corner circular gold badge, e.g. ["3 HARI","2 MALAM"] + sub "INTENSIF".',
          properties: { lines: { type: "array", items: { type: "string" } }, sub: { type: "string" } }
        },
        headline: {
          type: "object",
          description: "Hero title, 1\u20133 short lines. Each line picks a style.",
          properties: {
            lines: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  text: { type: "string" },
                  style: {
                    type: "string",
                    enum: ["gradient", "chrome", "cyan", "pink", "violet", "plain"]
                  }
                },
                required: ["text"]
              }
            }
          },
          required: ["lines"]
        },
        tagline: { type: "string", description: "One line under the headline (uppercase looks best)." },
        dates: {
          type: "object",
          properties: {
            items: {
              type: "array",
              items: {
                type: "object",
                properties: { day: { type: "string" }, month: { type: "string" }, note: { type: "string" } },
                required: ["day"]
              }
            },
            panel: {
              type: "object",
              properties: {
                title: { type: "string" },
                pill: { type: "string" },
                note: { type: "string" },
                icon: { type: "string" }
              }
            }
          }
        },
        columns: {
          type: "array",
          description: "2\u20133 feature columns (e.g. OFFLINE / ONLINE), each with optional photo + checklist.",
          items: {
            type: "object",
            properties: {
              icon: { type: "string" },
              iconColor: { type: "string", enum: ["A", "B", "C", "gold"] },
              title: { type: "string" },
              subtitle: { type: "string" },
              photo: { type: "string" },
              items: { type: "array", items: { type: "string" } }
            },
            required: ["title"]
          }
        },
        sectionTitle: { type: "string", description: 'Gold pill section header, e.g. "WHAT YOU WILL LEARN".' },
        iconGrid: {
          type: "object",
          description: "Icon + label grid (5 per row). Use icon names from poster_guide.",
          properties: {
            items: {
              type: "array",
              items: {
                type: "object",
                properties: { icon: { type: "string" }, label: { type: "string" } },
                required: ["label"]
              }
            }
          }
        },
        cards: {
          type: "array",
          description: "2\u20133 info cards (checklist, optional photo, highlight, or gift variant).",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              icon: { type: "string" },
              photo: { type: "string" },
              items: { type: "array", items: { type: "string" } },
              note: { type: "string" },
              highlight: { type: "boolean" },
              variant: { type: "string", enum: ["list", "gift"] }
            }
          }
        },
        cta: {
          type: "object",
          properties: {
            kicker: { type: "string" },
            title: { type: "string" },
            sideTitle: { type: "string" },
            sideSub: { type: "string" }
          },
          required: ["title"]
        },
        footerStrip: {
          type: "object",
          properties: {
            items: {
              type: "array",
              items: {
                type: "object",
                properties: { icon: { type: "string" }, label: { type: "string" }, sub: { type: "string" } },
                required: ["label"]
              }
            }
          }
        },
        footer: {
          type: "object",
          properties: { logo: { type: "string" }, name: { type: "string" }, tagline: { type: "string" } }
        }
      },
      required: ["headline"]
    },
    theme: { type: "string", enum: ["neon-dark", "violet-surge", "emerald-cash", "ember-pro"], description: "Default neon-dark." },
    size: {
      type: "string",
      enum: ["2:3", "social-portrait", "4:5", "story", "9:16", "square", "a4", "letter"],
      description: "Default 2:3 (1080\xD71620). Use story/a4 for content-heavy posters."
    },
    width: { type: "number", description: "Custom width px (with height). Overrides size." },
    height: { type: "number", description: "Custom height px (with width)." },
    scale: { type: "number", description: "Pixel density multiplier. Default 2 (crisp)." },
    outputDir: { type: "string", description: "Folder to write the PNG into." },
    name: { type: "string", description: "Output file name (no extension). Default poster-<ts>." }
  },
  required: ["content"],
  additionalProperties: false
};
var pluginEntry = (api, config) => {
  const env = resolveEnv(config);
  const createTool = {
    name: "poster_create",
    toolset: TOOLSET,
    emoji: "\u{1FAA7}",
    policy: "pair-gated",
    description: "Create a promotional poster PNG from a content brief, in the neon-dark event/marketing style (gradient/chrome hero headline, date strip, feature columns, icon grid, glass info cards, CTA band, footer). YOU supply photos and logos (file paths or URLs) \u2014 the tool composites them and generates all background art, typography, cards, icons and bars. Every content block is optional. After rendering, open the PNG with analyze_image, critique it, and re-render before presenting. Call poster_guide for themes, sizes, icon names and the full content schema.",
    schema: z.object({ content: eventPromoSchema, ...sizeFields }),
    schemaOverride: createSchemaOverride,
    handler: async (input) => {
      const theme = resolveTheme(input.theme);
      const size = resolveSize(input);
      const html = renderEventPromo(resolveAssets(input.content), theme, size);
      const dir = resolveOut(input.outputDir, env.outDir);
      const res = await renderHtmlToPng({
        html,
        width: size.width,
        height: size.height,
        scale: input.scale,
        outPath: outPath(dir, input.name),
        browserPath: env.browserPath,
        headless: env.headless
      });
      if (!res.ok) return res;
      return {
        ok: true,
        path: res.path,
        width: res.width,
        height: res.height,
        theme: theme.id,
        browser: res.browser,
        nextStep: "Open the PNG with analyze_image and critique readability/overflow/photo placement. Shorten headlines or trim list items and re-render if needed, then present_file it to the operator."
      };
    }
  };
  const renderHtmlTool = {
    name: "poster_render_html",
    toolset: TOOLSET,
    emoji: "\u{1F3A8}",
    policy: "pair-gated",
    description: 'Escape hatch: render a COMPLETE HTML document (any CSS you write) to a PNG at a chosen size. Use when the poster layout differs from the event-promo template. Local image file paths inside the HTML (src="C:\\...png") are auto-inlined as data-URIs so they load offline. Returns the PNG path.',
    schema: z.object({
      html: z.string(),
      size: z.string().optional(),
      width: z.number().optional(),
      height: z.number().optional(),
      scale: z.number().optional(),
      outputDir: z.string().optional(),
      name: z.string().optional()
    }),
    schemaOverride: {
      type: "object",
      properties: {
        html: { type: "string", description: "Full HTML document (<!doctype html>\u2026). Inline or @import your CSS." },
        size: {
          type: "string",
          enum: ["2:3", "social-portrait", "4:5", "story", "9:16", "square", "a4", "letter"],
          description: "Named preset. Default 2:3."
        },
        width: { type: "number", description: "Custom width px (with height)." },
        height: { type: "number", description: "Custom height px (with width)." },
        scale: { type: "number", description: "Density multiplier. Default 2." },
        outputDir: { type: "string" },
        name: { type: "string" }
      },
      required: ["html"],
      additionalProperties: false
    },
    handler: async (input) => {
      const size = resolveSize(input);
      const html = input.html.replace(
        /(<img\b[^>]*\bsrc=)(["'])(?!https?:|data:)([^"']+)\2/gi,
        (_m, pre, q, path) => `${pre}${q}${toImageSrc(path) || path}${q}`
      );
      const dir = resolveOut(input.outputDir, env.outDir);
      const res = await renderHtmlToPng({
        html,
        width: size.width,
        height: size.height,
        scale: input.scale,
        outPath: outPath(dir, input.name),
        browserPath: env.browserPath,
        headless: env.headless,
        fit: false
        // raw HTML owns its own layout; don't touch --u
      });
      if (!res.ok) return res;
      return {
        ok: true,
        path: res.path,
        width: res.width,
        height: res.height,
        browser: res.browser,
        nextStep: "Open the PNG with analyze_image, verify it, then present_file it."
      };
    }
  };
  const guideTool = {
    name: "poster_guide",
    toolset: TOOLSET,
    emoji: "\u{1F4D0}",
    policy: "open",
    description: "Return the Poster Studio system prompt + live capabilities: available themes, size presets, icon names, headline styles, and the content schema.",
    schema: z.object({}),
    schemaOverride: { type: "object", properties: {}, additionalProperties: false },
    handler: async () => ({
      ok: true,
      systemPrompt: POSTER_SYSTEM_PROMPT,
      capabilities: {
        toolset: TOOLSET,
        tools: ["poster_create", "poster_render_html", "poster_guide"],
        themes: Object.keys(THEMES),
        sizes: Object.fromEntries(Object.entries(SIZE_PRESETS).map(([k, v]) => [k, `${v.width}\xD7${v.height}`])),
        headlineStyles: ["gradient", "chrome", "cyan", "pink", "violet", "plain"],
        iconNames: ICON_NAMES,
        assetContract: "Photos + logos are operator-supplied (file path or URL) and composited. The tool generates background art, typography, cards, icons, CTA bars \u2014 not photos.",
        engine: "headless Chrome/Edge/Chromium (auto-detected, never downloaded) via puppeteer-core"
      }
    })
  };
  api.registerTool(createTool);
  api.registerTool(renderHtmlTool);
  api.registerTool(guideTool);
};
var index_default = pluginEntry;
export {
  POSTER_SYSTEM_PROMPT,
  index_default as default,
  pluginEntry
};
