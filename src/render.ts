/**
 * Render engine: HTML/CSS -> PNG via an already-installed Chromium.
 *
 * We deliberately depend on `puppeteer-core` (no bundled browser, ~3 MB) and
 * locate a Chrome/Edge/Chromium that is already on the machine. This keeps the
 * plugin tarball tiny and dodges the "Hub install timeout / orphan folder"
 * failure mode that a 300 MB chromium download would trigger. If nothing is
 * found we return a clear, actionable install hint rather than throwing.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir, platform } from 'node:os';

export type HeadlessMode = 'new' | 'old';

export interface RenderRequest {
  html: string;
  width: number;
  height: number;
  /** Pixel-density multiplier — 2 yields crisp, print-ish output. Default 2. */
  scale?: number;
  outPath: string;
  /** Explicit browser binary; otherwise auto-detected. */
  browserPath?: string;
  /** 'new' (best fidelity, default) or 'old' (Session-0 / NSSM-service safe). */
  headless?: HeadlessMode;
  /** ms to wait for fonts/images before snapshot. Default 8000. */
  timeoutMs?: number;
  /**
   * Auto-fit: shrink the template's `--u` sizing unit so content never
   * overflows the canvas (templates only — they must size everything off
   * `--u`). Default true. Raw-HTML renders that don't use `--u` are unaffected.
   */
  fit?: boolean;
}

export interface RenderResult {
  ok: boolean;
  path?: string;
  width?: number;
  height?: number;
  browser?: string;
  error?: string;
  installHint?: string;
}

const COMMON_ARGS = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage',
  '--hide-scrollbars',
  '--force-color-profile=srgb',
  '--disable-lcd-text',
];

/** Expand a glob-ish parent dir, returning child dirs sorted newest-name-last. */
function childDirs(parent: string): string[] {
  try {
    return readdirSync(parent, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => join(parent, d.name))
      .sort();
  } catch {
    return [];
  }
}

/**
 * Probe well-known install locations for Chrome / Edge / Chromium, plus the
 * caches Playwright and Puppeteer use. Returns the first executable that exists.
 */
export function findBrowser(override?: string): string | null {
  const env = override || process.env.POSTER_BROWSER || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (env && existsSync(env)) return env;

  const os = platform();
  const home = homedir();
  const candidates: string[] = [];

  if (os === 'win32') {
    const pf = process.env['PROGRAMFILES'] || 'C:\\Program Files';
    const pf86 = process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)';
    const local = process.env['LOCALAPPDATA'] || join(home, 'AppData', 'Local');
    candidates.push(
      join(pf, 'Google\\Chrome\\Application\\chrome.exe'),
      join(pf86, 'Google\\Chrome\\Application\\chrome.exe'),
      join(local, 'Google\\Chrome\\Application\\chrome.exe'),
      join(pf, 'Microsoft\\Edge\\Application\\msedge.exe'),
      join(pf86, 'Microsoft\\Edge\\Application\\msedge.exe'),
    );
    for (const dir of childDirs(join(local, 'ms-playwright')))
      if (dir.includes('chromium')) candidates.push(join(dir, 'chrome-win', 'chrome.exe'));
    for (const dir of childDirs(join(home, '.cache\\puppeteer\\chrome')))
      candidates.push(join(dir, 'chrome-win64', 'chrome.exe'));
  } else if (os === 'darwin') {
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
    );
    for (const dir of childDirs(join(home, 'Library/Caches/ms-playwright')))
      if (dir.includes('chromium'))
        candidates.push(join(dir, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'));
  } else {
    candidates.push(
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium',
      '/usr/bin/microsoft-edge',
    );
    for (const dir of childDirs(join(home, '.cache/ms-playwright')))
      if (dir.includes('chromium')) candidates.push(join(dir, 'chrome-linux', 'chrome'));
  }

  return candidates.find((p) => existsSync(p)) ?? null;
}

const INSTALL_HINT =
  'No Chrome / Edge / Chromium found. Install one of: Google Chrome, Microsoft Edge ' +
  '(preinstalled on Windows), or run `npx playwright install chromium`. Alternatively ' +
  'set the POSTER_BROWSER env var (or the plugin `browserPath` config) to a chrome/edge ' +
  'binary. The render engine reuses an existing browser — it never downloads one.';

const MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
};

/**
 * Resolve an image reference to something an offline headless page can load:
 *  - http(s)://  / data:  -> passed through unchanged
 *  - local file path       -> read + inlined as a base64 data URI (deterministic,
 *                             no file:// permission quirks, works offline)
 * Returns '' for a missing/unreadable local file so the template can skip it.
 */
export function toImageSrc(ref: string | undefined): string {
  if (!ref) return '';
  if (/^(https?:|data:)/i.test(ref)) return ref;
  try {
    const buf = readFileSync(ref);
    const ext = ref.slice(ref.lastIndexOf('.')).toLowerCase();
    const mime = MIME[ext] || 'image/png';
    return `data:${mime};base64,${buf.toString('base64')}`;
  } catch {
    return '';
  }
}

export async function renderHtmlToPng(req: RenderRequest): Promise<RenderResult> {
  const exe = findBrowser(req.browserPath);
  if (!exe) return { ok: false, error: 'no-browser', installHint: INSTALL_HINT };

  let puppeteer: typeof import('puppeteer-core');
  try {
    puppeteer = (await import('puppeteer-core')).default ?? (await import('puppeteer-core'));
  } catch (e) {
    return {
      ok: false,
      error: `puppeteer-core not available: ${(e as Error).message}. Run \`npm install\` in the plugin folder.`,
    };
  }

  const scale = req.scale ?? 2;
  const headless: HeadlessMode = req.headless ?? 'new';
  const launchOpts: Record<string, unknown> = { executablePath: exe, args: [...COMMON_ARGS] };
  if (headless === 'old') {
    // Daemon / Windows-service (Session 0) safe path — modern headless can fail
    // there. Drop puppeteer's injected --headless=new and force the legacy one.
    launchOpts.headless = true;
    launchOpts.ignoreDefaultArgs = ['--headless=new'];
    (launchOpts.args as string[]).push('--headless=old');
  } else {
    launchOpts.headless = true;
  }

  let browser: Awaited<ReturnType<typeof puppeteer.launch>> | undefined;
  try {
    browser = await puppeteer.launch(launchOpts as Parameters<typeof puppeteer.launch>[0]);
    const page = await browser.newPage();
    await page.setViewport({ width: req.width, height: req.height, deviceScaleFactor: scale });
    await page.setContent(req.html, { waitUntil: 'networkidle0', timeout: req.timeoutMs ?? 8000 });
    // Make sure web fonts have actually loaded before we snapshot.
    await page.evaluate(async () => {
      try {
        await (document as Document & { fonts: { ready: Promise<unknown> } }).fonts.ready;
      } catch {
        /* fonts API absent — proceed */
      }
    });

    if (req.fit !== false) {
      // Measure the poster's natural height with the height clamp released,
      // then scale --u down (max 2 passes) so it fits the canvas. Never
      // enlarges beyond the design base — short content fills via flex.
      await page.evaluate(async (targetH: number) => {
        const root = document.documentElement;
        const poster = document.querySelector('.poster') as HTMLElement | null;
        const content = document.querySelector('.content') as HTMLElement | null;
        if (!poster || !content) return;
        const baseU = parseFloat(getComputedStyle(root).getPropertyValue('--u')) || 1;
        let u = baseU;
        for (let i = 0; i < 2; i++) {
          poster.style.height = 'auto';
          const natural = content.scrollHeight;
          poster.style.height = '';
          if (natural <= targetH + 1) break; // fits — leave flex to fill
          u = u * (targetH / natural) * 0.985; // small safety margin
          root.style.setProperty('--u', String(u));
          // let layout settle before re-measuring
          await new Promise((r) => requestAnimationFrame(() => r(null)));
        }
      }, req.height);
    }

    await page.screenshot({
      path: req.outPath,
      type: 'png',
      clip: { x: 0, y: 0, width: req.width, height: req.height },
    });
    return {
      ok: true,
      path: req.outPath,
      width: req.width * scale,
      height: req.height * scale,
      browser: exe,
    };
  } catch (e) {
    return { ok: false, error: `render failed: ${(e as Error).message}`, browser: exe };
  } finally {
    await browser?.close().catch(() => {});
  }
}
