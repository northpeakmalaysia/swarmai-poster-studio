---
name: poster-studio
description: Create promotional/event/marketing posters as PNG from a content brief plus operator-supplied photos and logos. Use when asked to design a poster, flyer, promo graphic, or event announcement in a polished neon-dark style.
requires:
  tools: [poster_create, poster_render_html, poster_guide]
---

# Poster Studio

Generate finished promotional posters (event, course, launch, sale) as PNG. The
engine renders HTML/CSS through an already-installed Chrome/Edge, giving real
gradient headlines, neon glows, glass cards, icon grids and CTA bands.

## The contract (say this to the operator)

The tool **generates** all design — background art, typography, cards, icons,
CTA bars, theme. It does **not** generate photos or logos: those are yours.
Provide them as file paths or URLs and the tool composites them. No image given
for a slot → that slot renders cleanly without it.

## Workflow

1. **Gather the brief.** Headline, dates, what's included, what they'll learn,
   why it's different, giveaways, CTA, brand name. Ask the operator for any
   **photos** (venue/product/people) and the **logo** file paths.
2. **Map to blocks.** Use `poster_create` with the `event-promo` content object:
   - `brand` (logo/name) · `badge` (corner gold badge) · `headline` (1–3 lines,
     pick styles) · `tagline`
   - `dates` (date cards + side panel) · `columns` (2–3 feature columns with
     optional photo + checklist) · `sectionTitle`
   - `iconGrid` (icon+label, 5/row) · `cards` (2–3 info cards; `highlight` or
     `variant:"gift"`) · `cta` (band + side panel) · `footerStrip` · `footer`
3. **Render → critique → refine.** After each render, open the PNG with
   `analyze_image`, check readability/overflow/photo placement, adjust, repeat.
4. **Present.** `present_file` the final PNG.

## Tips

- Call `poster_guide` for the live list of **icon names**, themes and sizes.
- Headlines are huge — keep them short. Auto-fit prevents clipping but dense
  content shrinks the type; pick `story` or `a4` size when content-heavy.
- Themes: `neon-dark` (default), `violet-surge`, `emerald-cash`, `ember-pro`.
- For a layout the template can't express, write full HTML/CSS and use
  `poster_render_html` (local `<img src>` paths are auto-inlined).

## Browser requirement

Needs Chrome / Edge / Chromium present (Edge is preinstalled on Windows). The
engine reuses it and never downloads a browser. If none is found the tool
returns an install hint — relay it, or run `npx playwright install chromium`.
