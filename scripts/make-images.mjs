// Draws the icons and the two sharing images. Run: node scripts/make-images.mjs (needs a preview build first)
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { serve } from '../tests/serve.mjs';

const svg = (await readFile('public/favicon.svg', 'utf8'));
const square = svg.replace('rx="240" ', '');
const site = await serve('dist-preview');
const browser = await chromium.launch();
const shot = async (html, size, path) => {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${html}`);
  const png = await page.screenshot({ path, omitBackground: true }); await page.close(); return png;
};
await shot(square, 180, 'public/apple-touch-icon.png');
await shot(svg, 192, 'public/icon-192.png'); await shot(svg, 512, 'public/icon-512.png');
const png = await shot(svg, 32);
const head = Buffer.alloc(22); head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4); head[6] = 32; head[7] = 32; head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18);
await writeFile('public/favicon.ico', Buffer.concat([head, png]));

for (const lang of ['ar', 'en']) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce', bypassCSP: true });
  await page.goto(`${site.url}${lang === 'en' ? '/en/' : '/'}`);
  await page.addStyleTag({ content: `
    .hero{height:630px!important;min-height:0!important;padding:0!important} .hero .inner{padding:0 60px!important}
    .topbar{padding:34px 60px!important} .chip,.wide-only,.hero .lead,.buttons,.sticky-book{display:none!important}
    h1{font-size:${lang === 'ar' ? 74 : 58}px!important} .hero-text{width:${lang === 'ar' ? 600 : 610}px!important;padding-top:50px}
    .stage-hero{transform:scale(1.3)!important;${lang === 'ar' ? 'left' : 'right'}:68px!important}` });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/share-${lang}.png` }); await page.close();
}
await browser.close(); site.close();
