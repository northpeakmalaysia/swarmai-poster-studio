# @swarmai/poster-studio

> Text brief + your photos/logos → a finished promotional poster PNG.

A SwarmAI **tool** plugin that generates polished, neon-dark event/marketing
posters by rendering HTML/CSS through an already-installed Chrome/Edge. The
agent describes the content; the tool produces the artwork.

![sample](assets/sample.png)

## What it does (and doesn't)

| The tool generates | You supply |
| --- | --- |
| Background art, typography, gradient/chrome headlines | Photographs (venue, product, people) |
| Date strip, glass feature cards, icon grid, CTA band, footer | Brand **logos** |
| Theme colours, layout, auto-fit-to-canvas | — |

Photos and logos are passed as **file paths or URLs** and composited. The tool
never generates or invents imagery — that's a deliberate, honest boundary.

## Tools

| Tool | Purpose |
| --- | --- |
| `poster_create` | Build a poster from a structured content brief (`event-promo` template). Every block optional. |
| `poster_render_html` | Render any complete HTML/CSS document to PNG at a chosen size. Local `<img src>` paths auto-inlined. |
| `poster_guide` | Returns the system prompt + live capabilities (themes, sizes, icon names, content schema). |

## Themes & sizes

- **Themes:** `neon-dark` (default), `violet-surge`, `emerald-cash`, `ember-pro`.
- **Sizes:** `2:3` (default, 1080×1620), `social-portrait`/`4:5`, `story`/`9:16`,
  `square`, `a4`, `letter`, or custom `width`+`height`.
- **Headline styles** (per line): `gradient`, `chrome`, `cyan`, `pink`,
  `violet`, `plain`.

## Requirements

A Chromium-family browser must be present — **Google Chrome, Microsoft Edge**
(preinstalled on Windows), **Chromium**, or Playwright's chromium. The engine
**reuses** it and **never downloads** a browser (keeps the install tiny). If
none is found, set `POSTER_BROWSER` / the `browserPath` config, or run
`npx playwright install chromium`.

> Web fonts load from Google Fonts on first render (cached after). For fully
> offline rendering, the system-font fallbacks still produce a clean poster.

## Config

Passed as the 2nd arg to the plugin entry (or via env):

| Key | Env | Default | Notes |
| --- | --- | --- | --- |
| `outputDir` | `POSTER_OUTPUT_DIR` | `<plugin>/output` | Where PNGs are written |
| `browserPath` | `POSTER_BROWSER` | auto-detect | Force a chrome/edge binary |
| `headless` | `POSTER_HEADLESS` | `new` | `old` is safer under a Windows service (Session 0) |

## Install

Install from the SwarmAI Hub (`Poster Studio`), or point a `plugins.yaml` entry
at the built `dist/index.js` — see `plugins.yaml.example`.

## Build from source

```bash
npm install        # puppeteer-core + zod (+ esbuild/typescript dev)
npm run build      # esbuild → dist/index.js (deps external)
npm run selftest   # renders a sample poster to output/selftest.png
```

## License

MIT © NorthPeak
