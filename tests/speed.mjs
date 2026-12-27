// node tests/speed.mjs [ar|en]   Slow phone: slow 4G and a 4x slower processor.
import { chromium } from 'playwright';
import lighthouse from 'lighthouse';
import { serve } from './serve.mjs';
const site = await serve('dist-preview');
for (const lang of process.argv[2] ? [process.argv[2]] : ['ar', 'en']) {
  const url = site.url + (lang === 'en' ? '/en/' : '/');
  const port = 9300 + Math.floor(Math.random() * 500);
  const browser = await chromium.launch({ args: [`--remote-debugging-port=${port}`] });
  const { lhr } = await lighthouse(url, { port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] });
  const a = lhr.audits; const kb = (n) => Math.round(n / 1024);
  console.log(lang, 'scores', Object.fromEntries(Object.entries(lhr.categories).map(([k, v]) => [k, Math.round(v.score * 100)])), '| first paint', a['first-contentful-paint'].displayValue, '| main content', a['largest-contentful-paint'].displayValue, '| blocked', a['total-blocking-time'].displayValue, '| layout shift', a['cumulative-layout-shift'].numericValue.toFixed(4), '| weight', kb(a['total-byte-weight'].numericValue), 'KB');
  console.log('   not perfect:', Object.values(a).filter((x) => x.score !== null && x.score < 0.9 && x.scoreDisplayMode !== 'informative').map((x) => x.id).join(', '));
  // Frame times while the hero plays, then during a steady scroll, at a quarter of the speed.
  const page = await browser.newPage({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 2 });
  await page.addInitScript(() => { window.shift = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.shift += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
  const cdp = await page.context().newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto(url);
  const frames = (scroll) => page.evaluate(async (scroll) => { const t = []; const start = performance.now(); let last = start; while (last - start < (scroll ? 12000 : 8000)) { const now = await new Promise(requestAnimationFrame); t.push(now - last); last = now; if (scroll) scrollBy(0, 10); } t.shift(); t.sort((x, y) => x - y); return { fps: Math.round(1000 / (t.reduce((x, y) => x + y) / t.length)), p95: +t[Math.floor(t.length * .95)].toFixed(1), over50ms: t.filter((x) => x > 50).length, frames: t.length }; }, scroll);
  console.log('   hero', await frames(false)); console.log('   scroll', await frames(true)); console.log('   layout shift, whole visit:', (await page.evaluate(() => window.shift)).toFixed(4));
  await browser.close();
}
site.close();
