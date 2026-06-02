/**
 * @swarmai/poster-studio — canonical TypeScript source.
 *
 * Contract: default export is a `PluginEntry = (api, config) => void`. Each tool
 * builds an HTML document and renders it to PNG via an already-installed
 * Chromium (see render.ts). Photos/logos are operator-supplied and inlined as
 * data-URIs; everything else is generated from CSS (see templates/).
 *
 * The shipped dist/ imports `zod` + `puppeteer-core` directly (declared as
 * runtime deps) and carries `schemaOverride` on each tool, so it runs without
 * the SwarmAI monorepo. Build with esbuild (`pnpm build`, --packages=external).
 */
import { fileURLToPath } from 'node:url';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
import { z } from 'zod';
import type { PluginAPI, PluginEntry, ToolDef } from '@swarmai/plugin-sdk';
import { renderEventPromo, type EventPromoData } from './templates/event-promo.js';
import { resolveTheme, resolveSize, THEMES, SIZE_PRESETS } from './templates/theme.js';
import { ICON_NAMES } from './templates/icons.js';
import { renderHtmlToPng, toImageSrc, type HeadlessMode } from './render.js';
import { POSTER_SYSTEM_PROMPT } from './system-prompt.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = resolve(__dirname, '..');
const TOOLSET = 'poster-studio';

export interface PosterPluginConfig {
  /** Default output folder (default: $POSTER_OUTPUT_DIR or <plugin>/output). */
  outputDir?: string;
  /** Explicit chrome/edge binary (default: auto-detect or $POSTER_BROWSER). */
  browserPath?: string;
  /** Headless mode: 'new' (default) or 'old' (daemon / Windows-service safe). */
  headless?: HeadlessMode;
}

function resolveEnv(cfg?: PosterPluginConfig) {
  return {
    outDir: cfg?.outputDir || process.env.POSTER_OUTPUT_DIR || join(PLUGIN_ROOT, 'output'),
    browserPath: cfg?.browserPath || process.env.POSTER_BROWSER || undefined,
    headless: (cfg?.headless || (process.env.POSTER_HEADLESS as HeadlessMode) || 'new') as HeadlessMode,
  };
}

function resolveOut(userDir: string | undefined, root: string): string {
  if (!userDir) return root;
  return isAbsolute(userDir) ? resolve(userDir) : resolve(root, userDir);
}

function outPath(dir: string, name?: string): string {
  mkdirSync(dir, { recursive: true });
  const safe = (name?.replace(/[^a-z0-9_-]+/gi, '-').replace(/^-+|-+$/g, '') || `poster-${Date.now()}`).slice(0, 80);
  return join(dir, safe.endsWith('.png') ? safe : `${safe}.png`);
}

/** Walk the content tree and inline every image reference (path/URL -> src). */
function resolveAssets(d: EventPromoData): EventPromoData {
  const data: EventPromoData = JSON.parse(JSON.stringify(d));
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

/* --------------------------------------------------------------- schemas --- */

const headlineLine = z.object({
  text: z.string(),
  style: z.enum(['gradient', 'chrome', 'cyan', 'pink', 'violet', 'plain']).optional(),
});

const eventPromoSchema = z.object({
  brand: z.object({ logo: z.string().optional(), name: z.string().optional() }).optional(),
  badge: z.object({ lines: z.array(z.string()), sub: z.string().optional() }).optional(),
  headline: z.object({ lines: z.array(headlineLine).min(1) }),
  tagline: z.string().optional(),
  dates: z
    .object({
      items: z.array(
        z.object({ day: z.string(), month: z.string().optional(), note: z.string().optional() }),
      ),
      panel: z
        .object({
          title: z.string().optional(),
          pill: z.string().optional(),
          note: z.string().optional(),
          icon: z.string().optional(),
        })
        .optional(),
    })
    .optional(),
  columns: z
    .array(
      z.object({
        icon: z.string().optional(),
        iconColor: z.enum(['A', 'B', 'C', 'gold']).optional(),
        title: z.string(),
        subtitle: z.string().optional(),
        photo: z.string().optional(),
        items: z.array(z.string()).optional(),
      }),
    )
    .optional(),
  sectionTitle: z.string().optional(),
  iconGrid: z
    .object({ items: z.array(z.object({ icon: z.string().optional(), label: z.string() })) })
    .optional(),
  cards: z
    .array(
      z.object({
        title: z.string().optional(),
        icon: z.string().optional(),
        photo: z.string().optional(),
        items: z.array(z.string()).optional(),
        note: z.string().optional(),
        highlight: z.boolean().optional(),
        variant: z.enum(['list', 'gift']).optional(),
      }),
    )
    .optional(),
  cta: z
    .object({
      kicker: z.string().optional(),
      title: z.string(),
      sideTitle: z.string().optional(),
      sideSub: z.string().optional(),
    })
    .optional(),
  footerStrip: z
    .object({
      items: z.array(
        z.object({ icon: z.string().optional(), label: z.string(), sub: z.string().optional() }),
      ),
    })
    .optional(),
  footer: z
    .object({ logo: z.string().optional(), name: z.string().optional(), tagline: z.string().optional() })
    .optional(),
});

const sizeFields = {
  theme: z.enum(['neon-dark', 'violet-surge', 'emerald-cash', 'ember-pro']).optional(),
  size: z
    .enum(['2:3', 'social-portrait', '4:5', 'story', '9:16', 'square', '1:1', 'a4', 'letter'])
    .optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  scale: z.number().optional(),
  outputDir: z.string().optional(),
  name: z.string().optional(),
};

// Agent-facing JSON schema for poster_create — verbose on purpose so weak
// models can fill the nested content object reliably.
const createSchemaOverride = {
  type: 'object',
  properties: {
    content: {
      type: 'object',
      description:
        'Poster content. ALL blocks optional except headline. Omit a block to skip it. ' +
        'Photos/logos: pass an absolute file path or http(s) URL — the tool inlines them; ' +
        'it never generates imagery.',
      properties: {
        brand: { type: 'object', properties: { logo: { type: 'string' }, name: { type: 'string' } } },
        badge: {
          type: 'object',
          description: 'Corner circular gold badge, e.g. ["3 HARI","2 MALAM"] + sub "INTENSIF".',
          properties: { lines: { type: 'array', items: { type: 'string' } }, sub: { type: 'string' } },
        },
        headline: {
          type: 'object',
          description: 'Hero title, 1–3 short lines. Each line picks a style.',
          properties: {
            lines: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  text: { type: 'string' },
                  style: {
                    type: 'string',
                    enum: ['gradient', 'chrome', 'cyan', 'pink', 'violet', 'plain'],
                  },
                },
                required: ['text'],
              },
            },
          },
          required: ['lines'],
        },
        tagline: { type: 'string', description: 'One line under the headline (uppercase looks best).' },
        dates: {
          type: 'object',
          properties: {
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: { day: { type: 'string' }, month: { type: 'string' }, note: { type: 'string' } },
                required: ['day'],
              },
            },
            panel: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                pill: { type: 'string' },
                note: { type: 'string' },
                icon: { type: 'string' },
              },
            },
          },
        },
        columns: {
          type: 'array',
          description: '2–3 feature columns (e.g. OFFLINE / ONLINE), each with optional photo + checklist.',
          items: {
            type: 'object',
            properties: {
              icon: { type: 'string' },
              iconColor: { type: 'string', enum: ['A', 'B', 'C', 'gold'] },
              title: { type: 'string' },
              subtitle: { type: 'string' },
              photo: { type: 'string' },
              items: { type: 'array', items: { type: 'string' } },
            },
            required: ['title'],
          },
        },
        sectionTitle: { type: 'string', description: 'Gold pill section header, e.g. "WHAT YOU WILL LEARN".' },
        iconGrid: {
          type: 'object',
          description: 'Icon + label grid (5 per row). Use icon names from poster_guide.',
          properties: {
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: { icon: { type: 'string' }, label: { type: 'string' } },
                required: ['label'],
              },
            },
          },
        },
        cards: {
          type: 'array',
          description: '2–3 info cards (checklist, optional photo, highlight, or gift variant).',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              icon: { type: 'string' },
              photo: { type: 'string' },
              items: { type: 'array', items: { type: 'string' } },
              note: { type: 'string' },
              highlight: { type: 'boolean' },
              variant: { type: 'string', enum: ['list', 'gift'] },
            },
          },
        },
        cta: {
          type: 'object',
          properties: {
            kicker: { type: 'string' },
            title: { type: 'string' },
            sideTitle: { type: 'string' },
            sideSub: { type: 'string' },
          },
          required: ['title'],
        },
        footerStrip: {
          type: 'object',
          properties: {
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: { icon: { type: 'string' }, label: { type: 'string' }, sub: { type: 'string' } },
                required: ['label'],
              },
            },
          },
        },
        footer: {
          type: 'object',
          properties: { logo: { type: 'string' }, name: { type: 'string' }, tagline: { type: 'string' } },
        },
      },
      required: ['headline'],
    },
    theme: { type: 'string', enum: ['neon-dark', 'violet-surge', 'emerald-cash', 'ember-pro'], description: 'Default neon-dark.' },
    size: {
      type: 'string',
      enum: ['2:3', 'social-portrait', '4:5', 'story', '9:16', 'square', 'a4', 'letter'],
      description: 'Default 2:3 (1080×1620). Use story/a4 for content-heavy posters.',
    },
    width: { type: 'number', description: 'Custom width px (with height). Overrides size.' },
    height: { type: 'number', description: 'Custom height px (with width).' },
    scale: { type: 'number', description: 'Pixel density multiplier. Default 2 (crisp).' },
    outputDir: { type: 'string', description: 'Folder to write the PNG into.' },
    name: { type: 'string', description: 'Output file name (no extension). Default poster-<ts>.' },
  },
  required: ['content'],
  additionalProperties: false,
} as const;

/* ----------------------------------------------------------------- entry --- */

const pluginEntry: PluginEntry = (api: PluginAPI, config?: PosterPluginConfig) => {
  const env = resolveEnv(config);

  const createTool: ToolDef = {
    name: 'poster_create',
    toolset: TOOLSET,
    emoji: '🪧',
    policy: 'pair-gated',
    description:
      'Create a promotional poster PNG from a content brief, in the neon-dark ' +
      'event/marketing style (gradient/chrome hero headline, date strip, feature ' +
      'columns, icon grid, glass info cards, CTA band, footer). YOU supply photos ' +
      'and logos (file paths or URLs) — the tool composites them and generates all ' +
      'background art, typography, cards, icons and bars. Every content block is ' +
      'optional. After rendering, open the PNG with analyze_image, critique it, and ' +
      're-render before presenting. Call poster_guide for themes, sizes, icon names ' +
      'and the full content schema.',
    schema: z.object({ content: eventPromoSchema, ...sizeFields }),
    schemaOverride: createSchemaOverride as unknown as Record<string, unknown>,
    handler: async (input: {
      content: EventPromoData;
      theme?: string;
      size?: string;
      width?: number;
      height?: number;
      scale?: number;
      outputDir?: string;
      name?: string;
    }) => {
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
        headless: env.headless,
      });
      if (!res.ok) return res;
      return {
        ok: true,
        path: res.path,
        width: res.width,
        height: res.height,
        theme: theme.id,
        browser: res.browser,
        nextStep:
          'Open the PNG with analyze_image and critique readability/overflow/photo ' +
          'placement. Shorten headlines or trim list items and re-render if needed, ' +
          'then present_file it to the operator.',
      };
    },
  };

  const renderHtmlTool: ToolDef = {
    name: 'poster_render_html',
    toolset: TOOLSET,
    emoji: '🎨',
    policy: 'pair-gated',
    description:
      'Escape hatch: render a COMPLETE HTML document (any CSS you write) to a PNG ' +
      'at a chosen size. Use when the poster layout differs from the event-promo ' +
      'template. Local image file paths inside the HTML (src="C:\\...png") are ' +
      'auto-inlined as data-URIs so they load offline. Returns the PNG path.',
    schema: z.object({
      html: z.string(),
      size: z.string().optional(),
      width: z.number().optional(),
      height: z.number().optional(),
      scale: z.number().optional(),
      outputDir: z.string().optional(),
      name: z.string().optional(),
    }),
    schemaOverride: {
      type: 'object',
      properties: {
        html: { type: 'string', description: 'Full HTML document (<!doctype html>…). Inline or @import your CSS.' },
        size: {
          type: 'string',
          enum: ['2:3', 'social-portrait', '4:5', 'story', '9:16', 'square', 'a4', 'letter'],
          description: 'Named preset. Default 2:3.',
        },
        width: { type: 'number', description: 'Custom width px (with height).' },
        height: { type: 'number', description: 'Custom height px (with width).' },
        scale: { type: 'number', description: 'Density multiplier. Default 2.' },
        outputDir: { type: 'string' },
        name: { type: 'string' },
      },
      required: ['html'],
      additionalProperties: false,
    },
    handler: async (input: {
      html: string;
      size?: string;
      width?: number;
      height?: number;
      scale?: number;
      outputDir?: string;
      name?: string;
    }) => {
      const size = resolveSize(input);
      // Inline local-file <img src="..."> so the offline page can load them.
      const html = input.html.replace(
        /(<img\b[^>]*\bsrc=)(["'])(?!https?:|data:)([^"']+)\2/gi,
        (_m, pre: string, q: string, path: string) => `${pre}${q}${toImageSrc(path) || path}${q}`,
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
        fit: false, // raw HTML owns its own layout; don't touch --u
      });
      if (!res.ok) return res;
      return {
        ok: true,
        path: res.path,
        width: res.width,
        height: res.height,
        browser: res.browser,
        nextStep: 'Open the PNG with analyze_image, verify it, then present_file it.',
      };
    },
  };

  const guideTool: ToolDef = {
    name: 'poster_guide',
    toolset: TOOLSET,
    emoji: '📐',
    policy: 'open',
    description:
      'Return the Poster Studio system prompt + live capabilities: available ' +
      'themes, size presets, icon names, headline styles, and the content schema.',
    schema: z.object({}),
    schemaOverride: { type: 'object', properties: {}, additionalProperties: false },
    handler: async () => ({
      ok: true,
      systemPrompt: POSTER_SYSTEM_PROMPT,
      capabilities: {
        toolset: TOOLSET,
        tools: ['poster_create', 'poster_render_html', 'poster_guide'],
        themes: Object.keys(THEMES),
        sizes: Object.fromEntries(Object.entries(SIZE_PRESETS).map(([k, v]) => [k, `${v.width}×${v.height}`])),
        headlineStyles: ['gradient', 'chrome', 'cyan', 'pink', 'violet', 'plain'],
        iconNames: ICON_NAMES,
        assetContract:
          'Photos + logos are operator-supplied (file path or URL) and composited. ' +
          'The tool generates background art, typography, cards, icons, CTA bars — not photos.',
        engine: 'headless Chrome/Edge/Chromium (auto-detected, never downloaded) via puppeteer-core',
      },
    }),
  };

  api.registerTool(createTool);
  api.registerTool(renderHtmlTool);
  api.registerTool(guideTool);
};

export default pluginEntry;
export { pluginEntry, POSTER_SYSTEM_PROMPT };
