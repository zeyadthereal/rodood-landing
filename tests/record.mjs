// Makes the screenshots and screen recordings in delivery/. Needs a preview build and ffmpeg.
import { chromium } from 'playwright';
import { mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serve } from './serve.mjs';
const site = await serve('dist-preview'); const browser = await chromium.launch();
mkdirSync('delivery/screenshots', { recursive: true }); mkdirSync('delivery/recordings', { recursive: true });
const sizes = { phone: { width: 390, height: 844 }, desktop: { width: 1440, height: 900 } };
const url = (lang) => site.url + (lang === 'en' ? '/en/' : '/');
await Promise.all(['ar', 'en'].flatMap((lang) => Object.entries(sizes).map(async ([size, viewport]) => {
  const name = `${lang}-${size}`;
  const still = await browser.newPage({ viewport, reducedMotion: 'reduce', deviceScaleFactor: size === 'phone' ? 2 : 1 });
  await still.goto(url(lang)); await still.screenshot({ path: `delivery/screenshots/${name}-first-screen.png` });
  await still.addStyleTag({ content: '.sticky-book{position:static!important}' }).catch(() => {});
  await still.evaluate(async () => { document.querySelector('.sticky-book').style.position = 'static'; for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
  await still.waitForTimeout(400); await still.screenshot({ path: `delivery/screenshots/${name}-full.png`, fullPage: true }); await still.close();

  const dir = join(tmpdir(), `rodood-rec-${name}-${process.pid}`);
  const ctx = await browser.newContext({ viewport, recordVideo: { dir, size: viewport } }); const page = await ctx.newPage();
  await page.goto(url(lang)); await page.waitForSelector('html.hero-done', { timeout: 15000 }); await page.waitForTimeout(500);
  const glide = (sel, at, speed = 620) => page.evaluate(([sel, at, speed]) => new Promise((done) => { const r = document.querySelector(sel).getBoundingClientRect(); const from = scrollY, to = Math.min(scrollY + r.top - innerHeight * at, document.documentElement.scrollHeight - innerHeight), ms = Math.abs(to - from) / speed * 1000, t0 = performance.now(); const step = (t) => { const k = Math.min(1, (t - t0) / ms); scrollTo(0, from + (to - from) * k); k < 1 ? requestAnimationFrame(step) : done(); }; requestAnimationFrame(step); }), [sel, at, speed]);
  await glide('.scale', .2, 420); await glide('[data-chat]', .12); await page.waitForTimeout(1900);
  await page.evaluate(() => document.querySelector('[data-pick="3"]').click()); await page.waitForTimeout(3000);
  await glide('.steps .step:last-child', .2, 700); await glide('.sign', .15, 900); await glide('.screens', .1, 1100); await page.waitForTimeout(700); await glide('.questions', .1, 1300); await glide('.stage-final', .1, 1500); await page.waitForTimeout(3800);
  const video = page.video(); await ctx.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', await video.path(), '-c:v', 'libx264', '-crf', '22', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `delivery/recordings/${name}.mp4`]);
  rmSync(dir, { recursive: true, force: true });
})));
await browser.close(); site.close();
