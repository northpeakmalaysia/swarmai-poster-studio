/**
 * Themes (the visual "ideology") and size presets.
 *
 * A theme is a small palette + a couple of gradient recipes. Templates read
 * from it via CSS custom properties so a single poster layout can be re-skinned
 * (neon trading, electric purple, emerald fintech, …) without touching markup.
 */

export interface Theme {
  id: string;
  /** Page background base (darkest). */
  bg: string;
  bg2: string;
  /** Card / panel surface. */
  surface: string;
  surfaceBorder: string;
  text: string;
  textDim: string;
  /** Primary + secondary accents (used for glows, gradient headlines, pills). */
  accentA: string;
  accentB: string;
  accentC: string;
  /** Gold/metallic accent for badges + premium callouts. */
  gold: string;
  /** CSS gradient applied to hero headline lines (background-clip:text). */
  headlineGradient: string;
  /** CSS gradient for the metallic/chrome headline line. */
  chromeGradient: string;
}

export const THEMES: Record<string, Theme> = {
  // Default — matches the neon trading-bootcamp aesthetic: ink-black ground,
  // hot-pink → cyan accents, chrome + gold for the hero and premium badges.
  'neon-dark': {
    id: 'neon-dark',
    bg: '#05070d',
    bg2: '#0a0f1c',
    surface: 'rgba(13,18,33,0.72)',
    surfaceBorder: 'rgba(120,140,200,0.18)',
    text: '#f4f7ff',
    textDim: '#aab4cf',
    accentA: '#ff2e87', // hot pink/magenta
    accentB: '#19c3ff', // electric cyan
    accentC: '#7a5cff', // violet
    gold: '#ffcf4d',
    headlineGradient: 'linear-gradient(92deg,#ff2e87 0%,#ff5ea8 35%,#19c3ff 100%)',
    chromeGradient:
      'linear-gradient(180deg,#ffffff 0%,#e9eefc 38%,#9fb0cf 55%,#ffffff 72%,#c7d2ec 100%)',
  },
  // Electric violet — SaaS / launch energy.
  'violet-surge': {
    id: 'violet-surge',
    bg: '#070512',
    bg2: '#120a26',
    surface: 'rgba(22,14,44,0.72)',
    surfaceBorder: 'rgba(150,120,255,0.20)',
    text: '#f6f3ff',
    textDim: '#b7add9',
    accentA: '#b14bff',
    accentB: '#2ad7ff',
    accentC: '#ff5ec7',
    gold: '#ffd24d',
    headlineGradient: 'linear-gradient(92deg,#b14bff 0%,#ff5ec7 45%,#2ad7ff 100%)',
    chromeGradient:
      'linear-gradient(180deg,#ffffff 0%,#efe9ff 38%,#b3a8d8 55%,#ffffff 72%,#d4ccf0 100%)',
  },
  // Emerald fintech — money/markets without the pink.
  'emerald-cash': {
    id: 'emerald-cash',
    bg: '#04090a',
    bg2: '#06151a',
    surface: 'rgba(8,24,28,0.72)',
    surfaceBorder: 'rgba(80,200,180,0.18)',
    text: '#effdf7',
    textDim: '#9fc8bd',
    accentA: '#00e08a',
    accentB: '#22d3ee',
    accentC: '#a7f34d',
    gold: '#ffd24d',
    headlineGradient: 'linear-gradient(92deg,#00e08a 0%,#22d3ee 60%,#a7f34d 100%)',
    chromeGradient:
      'linear-gradient(180deg,#ffffff 0%,#e7faf1 38%,#9fc8bd 55%,#ffffff 72%,#cdeee0 100%)',
  },
  // Ember — crypto / high-energy red-orange.
  'ember-pro': {
    id: 'ember-pro',
    bg: '#0a0604',
    bg2: '#1a0c06',
    surface: 'rgba(30,14,8,0.74)',
    surfaceBorder: 'rgba(255,150,90,0.20)',
    text: '#fff4ec',
    textDim: '#d6b3a1',
    accentA: '#ff5a1f',
    accentB: '#ffb020',
    accentC: '#ff2e6a',
    gold: '#ffce54',
    headlineGradient: 'linear-gradient(92deg,#ff2e6a 0%,#ff5a1f 50%,#ffb020 100%)',
    chromeGradient:
      'linear-gradient(180deg,#ffffff 0%,#fdeee2 38%,#d6b3a1 55%,#ffffff 72%,#f0d8c8 100%)',
  },
};

export const DEFAULT_THEME = 'neon-dark';

export function resolveTheme(id?: string): Theme {
  return THEMES[id ?? DEFAULT_THEME] ?? THEMES[DEFAULT_THEME];
}

export interface Size {
  width: number;
  height: number;
}

/** Named size presets. Width is the layout width; height the canvas height. */
export const SIZE_PRESETS: Record<string, Size> = {
  '2:3': { width: 1080, height: 1620 }, // default — same proportions as the sample
  'social-portrait': { width: 1080, height: 1350 }, // 4:5 IG feed
  '4:5': { width: 1080, height: 1350 },
  story: { width: 1080, height: 1920 }, // 9:16 IG/WA status
  '9:16': { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
  '1:1': { width: 1080, height: 1080 },
  a4: { width: 2480, height: 3508 }, // 300 dpi print
  letter: { width: 2550, height: 3300 },
};

export const DEFAULT_SIZE = '2:3';

export function resolveSize(opts: { size?: string; width?: number; height?: number }): Size {
  if (opts.width && opts.height) return { width: opts.width, height: opts.height };
  return SIZE_PRESETS[opts.size ?? DEFAULT_SIZE] ?? SIZE_PRESETS[DEFAULT_SIZE];
}

const ESC: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escape user text before it goes into the HTML template. */
export function esc(s: unknown): string {
  if (s === undefined || s === null) return '';
  return String(s).replace(/[&<>"']/g, (c) => ESC[c]);
}
