/**
 * Flagship template: "event-promo" — the neon-dark marketing poster ideology
 * (hero headline → date strip → feature columns → icon grid → info cards →
 * CTA band → footer brand bar). Every block is OPTIONAL; only the blocks you
 * provide are rendered, so the same template makes a dense bootcamp flyer or a
 * lean 3-section announcement.
 *
 * Photos + logos are operator-supplied (resolved to data-URIs upstream in
 * render.ts#toImageSrc); everything else — background art, typography, glass
 * cards, icons, CTA bars — is generated here from CSS.
 */
import type { Theme, Size } from './theme.js';
import { esc } from './theme.js';
import { icon } from './icons.js';

type HeadlineStyle = 'gradient' | 'chrome' | 'cyan' | 'pink' | 'violet' | 'plain';
type AccentKey = 'A' | 'B' | 'C' | 'gold';

export interface EventPromoData {
  brand?: { logo?: string; name?: string };
  badge?: { lines: string[]; sub?: string };
  headline: { lines: Array<{ text: string; style?: HeadlineStyle }> };
  tagline?: string;
  dates?: {
    items: Array<{ day: string; month?: string; note?: string }>;
    panel?: { title?: string; pill?: string; note?: string; icon?: string };
  };
  columns?: Array<{
    icon?: string;
    iconColor?: AccentKey;
    title: string;
    subtitle?: string;
    photo?: string;
    items?: string[];
  }>;
  sectionTitle?: string;
  iconGrid?: { items: Array<{ icon?: string; label: string }> };
  cards?: Array<{
    title?: string;
    icon?: string;
    photo?: string;
    items?: string[];
    note?: string;
    highlight?: boolean;
    variant?: 'list' | 'gift';
  }>;
  cta?: { kicker?: string; title: string; sideTitle?: string; sideSub?: string };
  footerStrip?: { items: Array<{ icon?: string; label: string; sub?: string }> };
  footer?: { logo?: string; name?: string; tagline?: string };
}

const accentVar: Record<AccentKey, string> = {
  A: 'var(--a)',
  B: 'var(--b)',
  C: 'var(--c)',
  gold: 'var(--gold)',
};

function headlineLine(text: string, style: HeadlineStyle = 'gradient'): string {
  const cls =
    style === 'chrome'
      ? 'hl-chrome'
      : style === 'cyan'
        ? 'hl-cyan'
        : style === 'pink'
          ? 'hl-pink'
          : style === 'violet'
            ? 'hl-violet'
            : style === 'plain'
              ? 'hl-plain'
              : 'hl-grad';
  return `<span class="hl ${cls}">${esc(text)}</span>`;
}

function checklist(items?: string[]): string {
  if (!items?.length) return '';
  return `<ul class="checklist">${items
    .map(
      (t) =>
        `<li><span class="ck">${icon('check', 15, 3)}</span><span>${esc(t)}</span></li>`,
    )
    .join('')}</ul>`;
}

function brandBlock(b?: EventPromoData['brand']): string {
  if (!b || (!b.logo && !b.name)) return '';
  const inner = b.logo
    ? `<img src="${esc(b.logo)}" alt="${esc(b.name ?? 'brand')}"/>`
    : `<span>${esc(b.name)}</span>`;
  return `<div class="brand-chip">${inner}</div>`;
}

function badgeBlock(badge?: EventPromoData['badge']): string {
  if (!badge?.lines?.length) return '';
  const lines = badge.lines.map((l) => `<div class="bdg-line">${esc(l)}</div>`).join('');
  return `<div class="badge"><div class="badge-ring"><div class="badge-inner">${lines}${
    badge.sub ? `<div class="bdg-sub">${esc(badge.sub)}</div>` : ''
  }</div></div></div>`;
}

function datesBlock(dates?: EventPromoData['dates']): string {
  if (!dates?.items?.length) return '';
  const cells = dates.items
    .map(
      (d, i) =>
        `${i > 0 ? '<div class="date-div"></div>' : ''}<div class="date-cell">` +
        `<div class="date-day">${esc(d.day)}</div>` +
        `${d.month ? `<div class="date-mon">${esc(d.month)}</div>` : ''}` +
        `${d.note ? `<div class="date-note">${esc(d.note)}</div>` : ''}</div>`,
    )
    .join('');
  const panel = dates.panel
    ? `<div class="panel glass">` +
      `${dates.panel.title ? `<div class="panel-title">${esc(dates.panel.title)}</div>` : ''}` +
      `${dates.panel.pill ? `<div class="panel-pill">${esc(dates.panel.pill)}</div>` : ''}` +
      `${
        dates.panel.note
          ? `<div class="panel-note">${icon(dates.panel.icon ?? 'pin', 18, 2)}<span>${esc(
              dates.panel.note,
            )}</span></div>`
          : ''
      }</div>`
    : '';
  return `<div class="dates-row"><div class="dates glass">${cells}</div>${panel}</div>`;
}

function columnsBlock(cols?: EventPromoData['columns']): string {
  if (!cols?.length) return '';
  const items = cols
    .map((c) => {
      const col = accentVar[c.iconColor ?? 'A'];
      const photo = c.photo ? `<div class="col-photo"><img src="${esc(c.photo)}"/></div>` : '';
      return (
        `<div class="col glass" style="--col:${col}">` +
        `<div class="col-head"><span class="col-ic">${icon(c.icon ?? 'star', 26, 2.2)}</span>` +
        `<div><div class="col-title">${esc(c.title)}</div>` +
        `${c.subtitle ? `<div class="col-sub">${esc(c.subtitle)}</div>` : ''}</div></div>` +
        photo +
        checklist(c.items) +
        `</div>`
      );
    })
    .join('');
  return `<div class="cols cols-${cols.length}">${items}</div>`;
}

function sectionTitle(title?: string): string {
  if (!title) return '';
  return `<div class="sec-title"><span>${esc(title)}</span></div>`;
}

function iconGridBlock(grid?: EventPromoData['iconGrid']): string {
  if (!grid?.items?.length) return '';
  const cells = grid.items
    .map(
      (it) =>
        `<div class="ig-cell glass"><span class="ig-ic">${icon(it.icon ?? 'sparkle', 30, 2)}</span>` +
        `<div class="ig-label">${esc(it.label)}</div></div>`,
    )
    .join('');
  return `<div class="icon-grid">${cells}</div>`;
}

function cardsBlock(cards?: EventPromoData['cards']): string {
  if (!cards?.length) return '';
  const items = cards
    .map((c) => {
      const photo = c.photo ? `<div class="card-photo"><img src="${esc(c.photo)}"/></div>` : '';
      const head = c.title
        ? `<div class="card-title">${
            c.icon ? `<span class="card-ic">${icon(c.icon, 24, 2.2)}</span>` : ''
          }${esc(c.title)}</div>`
        : '';
      const note = c.note ? `<div class="card-note">${esc(c.note)}</div>` : '';
      return (
        `<div class="card glass${c.highlight ? ' card-hi' : ''}${
          c.variant === 'gift' ? ' card-gift' : ''
        }">${head}${photo}${checklist(c.items)}${note}</div>`
      );
    })
    .join('');
  return `<div class="cards cards-${cards.length}">${items}</div>`;
}

function ctaBlock(cta?: EventPromoData['cta']): string {
  if (!cta?.title) return '';
  const side =
    cta.sideTitle || cta.sideSub
      ? `<div class="cta-side">${
          cta.sideTitle ? `<div class="cta-side-t">${esc(cta.sideTitle)}</div>` : ''
        }${cta.sideSub ? `<div class="cta-side-s">${esc(cta.sideSub)}</div>` : ''}</div>`
      : '';
  return (
    `<div class="cta glass">` +
    `<div class="cta-main">${
      cta.kicker ? `<div class="cta-kicker">${esc(cta.kicker)}</div>` : ''
    }<div class="cta-title">${esc(cta.title)}</div></div>${side}</div>`
  );
}

function footerStripBlock(strip?: EventPromoData['footerStrip']): string {
  if (!strip?.items?.length) return '';
  const cells = strip.items
    .map(
      (it, i) =>
        `${i > 0 ? '<div class="fs-div"></div>' : ''}<div class="fs-cell">` +
        `<span class="fs-ic">${icon(it.icon ?? 'check', 22, 2.2)}</span>` +
        `<div class="fs-text"><div class="fs-label">${esc(it.label)}</div>` +
        `${it.sub ? `<div class="fs-sub">${esc(it.sub)}</div>` : ''}</div></div>`,
    )
    .join('');
  return `<div class="footer-strip glass">${cells}</div>`;
}

function footerBlock(f?: EventPromoData['footer']): string {
  if (!f || (!f.logo && !f.name && !f.tagline)) return '';
  const brand = f.logo
    ? `<img class="ft-logo" src="${esc(f.logo)}"/>`
    : f.name
      ? `<div class="ft-name">${esc(f.name)}</div>`
      : '';
  return `<div class="footer">${brand}${
    f.tagline ? `<div class="ft-tag">${esc(f.tagline)}</div>` : ''
  }</div>`;
}

export function renderEventPromo(data: EventPromoData, theme: Theme, size: Size): string {
  const headline = data.headline.lines
    .map((l) => headlineLine(l.text, l.style))
    .join('');

  const css = buildCss(theme, size);

  const body =
    `<div class="poster">` +
    `<div class="bg"></div>` +
    `<div class="content">` +
    `<header class="hero">` +
    `<div class="hero-top">${brandBlock(data.brand)}${badgeBlock(data.badge)}</div>` +
    `<h1 class="headline">${headline}</h1>` +
    `${data.tagline ? `<div class="tagline">${esc(data.tagline)}</div>` : ''}` +
    `</header>` +
    datesBlock(data.dates) +
    columnsBlock(data.columns) +
    sectionTitle(data.sectionTitle) +
    iconGridBlock(data.iconGrid) +
    cardsBlock(data.cards) +
    ctaBlock(data.cta) +
    footerStripBlock(data.footerStrip) +
    footerBlock(data.footer) +
    `</div></div>`;

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/>
<style>${css}</style></head><body>${body}</body></html>`;
}

/* ------------------------------------------------------------------ CSS --- */

function buildCss(t: Theme, size: Size): string {
  // Scale paddings/fonts proportionally to layout width so A4 (2480px) and
  // social (1080px) both look balanced. base unit = width / 1080.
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
