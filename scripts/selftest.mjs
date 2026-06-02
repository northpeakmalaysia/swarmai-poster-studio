/**
 * End-to-end selftest: load the built plugin, register its tools against a fake
 * PluginAPI, and render a sample poster to PNG. Exits non-zero on failure.
 *
 *   node scripts/selftest.mjs            -> output/selftest.png (no photos)
 *   POSTER_BROWSER=... node scripts/...  -> force a specific browser
 */
import entry from '../dist/index.js';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { existsSync, statSync } from 'node:fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const tools = {};
const api = { registerTool: (t) => (tools[t.name] = t) };
entry(api, { outputDir: join(root, 'output') });

console.log('registered tools:', Object.keys(tools).join(', '));

const content = {
  brand: { name: 'PUTRAX' },
  badge: { lines: ['3 HARI', '2 MALAM'], sub: 'INTENSIF PRAKTIKAL' },
  headline: {
    lines: [
      { text: 'TRADING', style: 'chrome' },
      { text: 'BOOTCAMP', style: 'gradient' },
    ],
  },
  tagline: '3 HARI 2 MALAM • LEVEL UP YOUR TRADING GAME',
  dates: {
    items: [
      { day: '7', month: 'JUN 2025', note: '(JUMAAT)' },
      { day: '8', month: 'JUN 2025', note: '(SABTU)' },
      { day: '9', month: 'JUN 2025', note: '(AHAD)' },
    ],
    panel: { title: '3 HARI 2 MALAM', pill: 'OFFLINE', note: 'TEMPAT PENGINAPAN DISEDIAKAN!', icon: 'bed' },
  },
  columns: [
    {
      icon: 'pin',
      iconColor: 'A',
      title: 'OFFLINE',
      subtitle: 'BELAJAR SECARA BERDEPAN',
      items: ['Pembelajaran Intensif & Praktikal', 'Sesi Live Trading', 'Networking & Komuniti', 'Bimbingan Secara Langsung', 'Makanan & Penginapan Disediakan'],
    },
    {
      icon: 'video',
      iconColor: 'B',
      title: 'ONLINE',
      subtitle: 'VIA ZOOM',
      items: ['Sesi Interaktif Live', 'Rakaman Disediakan', 'Group Support & Bimbingan', 'Akses Dari Mana Saja'],
    },
  ],
  sectionTitle: 'APA YANG ANDA AKAN PELAJARI?',
  iconGrid: {
    items: [
      { icon: 'book', label: 'Asas Trading Yang Betul' },
      { icon: 'clock', label: 'Time & Session Trading' },
      { icon: 'dollar', label: 'Money & Risk Management' },
      { icon: 'candle', label: 'Candlestick & Chart' },
      { icon: 'chart-up', label: 'Market Structure' },
      { icon: 'shield', label: 'Support & Resistance' },
      { icon: 'target', label: 'Strategi & Trading Plan' },
      { icon: 'clipboard', label: 'Order Management' },
      { icon: 'layers', label: 'Understanding Timeframe' },
      { icon: 'plus', label: 'Dan Banyak Lagi!' },
    ],
  },
  cards: [
    { title: 'TEMPAT PENGINAPAN DISEDIAKAN!', icon: 'bed', highlight: true, items: ['Penginapan Selesa', 'Makan 3x Sehari', 'WiFi & Kemudahan Lengkap', 'Selamat & Privasi Terjamin'] },
    { title: 'KENAPA BOOTCAMP INI BERBEZA?', icon: 'star', items: ['Bimbingan Dari Trader Berpengalaman', 'Sesi Praktikal & Live Trading', 'Fokus Kepada Konsistensi & Disiplin', 'Komuniti Trader Positif', 'Support Selepas Bootcamp'] },
    { title: 'EXCLUSIVE GIVEAWAY!', icon: 'gift', variant: 'gift', items: ['E-Book Trading Premium', 'Template Trading Plan', 'Recording Session', 'Checklist & Tools Trading'], note: '*Tertakluk kepada terma & syarat.' },
  ],
  cta: { kicker: 'NAK JADI TRADER YANG KONSISTEN & PROFITABLE?', title: 'JOIN SEKARANG!', sideTitle: 'SEAT TERHAD!', sideSub: 'DAFTAR SEKARANG' },
  footerStrip: {
    items: [
      { icon: 'target', label: 'PRAKTIKAL 100%' },
      { icon: 'chart-up', label: 'LIVE TRADING SESSION' },
      { icon: 'users', label: 'MENTORSHIP EXCLUSIVE' },
      { icon: 'certificate', label: 'SIJIL PENYERTAAN' },
      { icon: 'briefcase', label: 'SKILL UNTUK JANA INCOME' },
    ],
  },
  footer: { name: 'PUTRAX', tagline: 'MASTER THE BASICS. BUILD YOUR FUTURE.' },
};

const res = await tools.poster_create.handler({ content, theme: 'neon-dark', size: '2:3', name: 'selftest' });
console.log('result:', JSON.stringify(res, null, 2));

if (!res.ok) {
  console.error('FAIL:', res.error || 'unknown', res.installHint ? `\n${res.installHint}` : '');
  process.exit(1);
}
if (!existsSync(res.path) || statSync(res.path).size < 5000) {
  console.error('FAIL: output PNG missing or too small');
  process.exit(1);
}
console.log(`OK -> ${res.path} (${(statSync(res.path).size / 1024).toFixed(0)} KB)`);
