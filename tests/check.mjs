// node tests/check.mjs [chromium|firefox|webkit] [ar|en]   (needs: npm run build:preview)
import { chromium, firefox, webkit } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { serve } from './serve.mjs';

const engines = { chromium, firefox, webkit };
const [, , only, onlyLang] = process.argv;
const site = await serve('dist-preview');
let failed = 0, passed = 0;
const ok = (cond, name, extra = '') => { cond ? passed++ : (failed++, console.log(`  FAIL ${name} ${extra}`)); };
const pages = { ar: '/', en: '/en/' };
const tally = { ar: '5 اتردّ عليهم · 1 للكوتش', en: '5 answered · 1 for the coach' };

async function open(browser, url, opts = {}, prep) {
  const ctx = await browser.newContext(opts); const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const outside = []; page.on('request', (r) => { if (!r.url().startsWith(site.url) && !r.url().startsWith('data:')) outside.push(r.url()); });
  await prep?.(page, ctx); await page.goto(site.url + url); return { ctx, page, errors, outside };
}
const scrollAll = (page) => page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });
const shown = (page, sel) => page.locator(sel).evaluateAll((els) => els.map((e) => +getComputedStyle(e).opacity));

async function layout(name, browser, lang, width, height) {
  const id = `${name} ${lang} ${width}`;
  const { ctx, page, errors, outside } = await open(browser, pages[lang], { viewport: { width, height } });
  // Usable at once, before the animation is over.
  const cta = page.locator('.hero .cta'); const box = await cta.boundingBox();
  ok(box && box.y + box.height <= height, `${id} main button on first screen`, JSON.stringify(box));
  ok(await cta.evaluate((e) => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }), `${id} main button clickable at once`);
  ok(await page.locator('h1').evaluate((e) => getComputedStyle(e).opacity === '1'), `${id} headline visible at once`);
  // Watch the bar until all six messages are on it, which is when it bends the most.
  const bar = await page.evaluate(async () => {
    const rects = [...document.querySelectorAll('.stage-hero .plates rect')]; let cut = 0;
    for (const end = performance.now() + 3700; performance.now() < end;) { for (const e of rects) { const b = e.getBoundingClientRect(); cut = Math.max(cut, -b.left, b.right - innerWidth); } await new Promise((r) => setTimeout(r, 50)); }
    const order = [...document.querySelectorAll('.plates')].every((s) => { const h = [...s.querySelectorAll('rect')].slice(1).map((e) => +e.getAttribute('height')); return h[0] < h[1] && h[1] < h[2]; });
    return { hero: document.querySelector('.hero').getBoundingClientRect().height, cut: Math.round(cut * 10) / 10, order };
  });
  ok(bar.hero >= height - 1, `${id} hero fills the screen`, bar.hero); ok(bar.cut <= 1 && bar.order, `${id} all weights in view, heaviest inside`, JSON.stringify(bar));
  await scrollAll(page);
  for (const img of await page.locator('img').all()) await img.scrollIntoViewIfNeeded();
  // Lazy images may still be arriving. A broken one never gets a size, so it still fails below.
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth), null, { timeout: 5000 }).catch(() => {});
  const r = await page.evaluate(() => {
    const small = [...document.querySelectorAll('a, button, summary')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && !e.matches('.skip') && (b.height < 43.9 || b.width < 43.9); }).map((e) => e.textContent.trim().slice(0, 20));
    const spill = [...document.querySelectorAll('h1,h2,h3,p,li,summary,.cta,.pick,.pan')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.left < -1 || b.right > innerWidth + 1) && !e.closest('.stage'); }).map((e) => e.textContent.trim().slice(0, 24));
    const clipped = [...document.querySelectorAll('.cta,.pick,.tally,.tape,.pan,.bubble')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.className);
    return { over: document.documentElement.scrollWidth - innerWidth, small, spill, clipped, broken: [...document.images].filter((i) => !i.complete || !i.naturalWidth).length };
  });
  ok(r.over <= 0, `${id} no sideways scroll`, r.over); ok(!r.small.length, `${id} targets 44px`, r.small.join('|')); ok(!r.spill.length, `${id} nothing off screen`, r.spill.join('|'));
  ok(!r.clipped.length, `${id} no clipped text`, r.clipped.join('|')); ok(!r.broken, `${id} images load`, r.broken);
  ok(!errors.length, `${id} no errors`, errors.join(' / ')); ok(!outside.length, `${id} no outside requests`, outside.join());
  await ctx.close();
}

async function behaviour(name, browser, lang) {
  const id = `${name} ${lang}`; const phone = { viewport: { width: 390, height: 664 } };
  const jobs = [
    async () => { // Hero ends right, once
      const { ctx, page } = await open(browser, pages[lang], phone); const t = Date.now();
      await page.waitForSelector('html.hero-done', { timeout: 14000 }); const took = (Date.now() - t) / 1000;
      ok(took > 6.5 && took < 10, `${id} hero about 8s`, took);
      ok((await page.locator('.stage-hero .tally').innerText()).replace(/\s+/g, ' ').trim() === tally[lang], `${id} hero tally`, await page.locator('.stage-hero .tally').innerText());
      ok((await shown(page, '.stage-hero .tick')).every((o) => o > .99), `${id} 5 ticks and 1 coach`); ok((await shown(page, '.stage-hero [data-dm]')).every((o) => o === 0), `${id} pile is gone`);
      const m = () => page.locator('.stage-hero .arms').evaluate((e) => getComputedStyle(e).transform); const a = await m(); await page.waitForTimeout(900); ok(a === await m() && a.includes('-252'), `${id} hero is still afterwards`, a);
      ok(!/all answered|كله اتردّ/i.test(await page.content()), `${id} never says all answered`); await ctx.close();
    },
    async () => { // Try it
      const { ctx, page } = await open(browser, pages[lang], phone);
      for (const i of [1, 2, 0]) { await page.locator(`[data-pick="${i}"]`).click(); await page.waitForTimeout(1800); ok(await page.locator(`[data-exchange="${i}"] [data-reply]`).evaluate((e) => getComputedStyle(e).visibility === 'visible' && +getComputedStyle(e).opacity > .99), `${id} answer ${i}`); }
      const h = await page.locator('[data-chat]').evaluate((e) => e.offsetHeight);
      await page.locator('[data-pick="3"]').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(500);
      ok((await shown(page, '[data-halt]'))[0] === 0, `${id} knee: AI starts first`); await page.waitForTimeout(2300);
      ok((await shown(page, '[data-halt]'))[0] === 1, `${id} knee: screen stops`);
      const g = await page.evaluate(() => { const s = document.querySelector('.chat-screen').getBoundingClientRect(), b = document.querySelector('.exchange-coach .asked').getBoundingClientRect(); return [b.left - s.left, s.right - b.right]; });
      ok(g[0] > g[1], `${id} knee: on the coach's side`, g); ok(h === await page.locator('[data-chat]').evaluate((e) => e.offsetHeight), `${id} chat does not change size`);
      ok((await page.locator('[data-status]').innerText().catch(() => '')) !== '' || (await page.locator('[data-status]').textContent()).length > 5, `${id} announced to screen readers`); await ctx.close();
    },
    async () => { // Stop is instant and remembered
      const { ctx, page, errors } = await open(browser, pages[lang], phone); await page.waitForTimeout(2500); await page.locator('[data-motion-button]').click();
      const calm = () => page.evaluate(() => ({ m: document.documentElement.classList.contains('moving'), arms: getComputedStyle(document.querySelector('.stage-hero .arms')).transform, tally: getComputedStyle(document.querySelector('.stage-hero .tally')).opacity, dm: [...document.querySelectorAll('[data-dm]')].every((d) => getComputedStyle(d).visibility === 'hidden') }));
      const good = (c) => !c.m && c.arms.includes('-252') && c.tally === '1' && c.dm; let c = await calm(); ok(good(c), `${id} stop shows final frame`, JSON.stringify(c));
      await page.reload(); c = await calm(); ok(good(c), `${id} stop is remembered`, JSON.stringify(c)); ok((await ctx.cookies()).length === 0, `${id} no cookies`);
      await page.locator('[data-pick="3"]').click(); ok((await shown(page, '[data-halt]'))[0] === 1, `${id} still version of knee answer`);
      await page.locator('[data-motion-button]').click(); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(1500); ok(await page.evaluate(() => document.documentElement.classList.contains('moving')), `${id} play again`); ok(!errors.length, `${id} no errors on toggle`, errors.join()); await ctx.close();
    },
    async () => { // Reduced motion, no JavaScript, and JavaScript that fails to load
      for (const [kind, opts, prep] of [['reduced motion', { reducedMotion: 'reduce' }], ['no JavaScript', { javaScriptEnabled: false }], ['script blocked', {}, (p) => p.route('**/*.js', (r) => r.abort())]]) {
        const { ctx, page } = await open(browser, pages[lang], { ...phone, ...opts }, prep); if (kind === 'script blocked') await page.waitForTimeout(6400);
        ok((await shown(page, '.stage-hero .tally'))[0] === 1 && (await shown(page, '.stage-hero .tick')).every((o) => o === 1), `${id} ${kind}: final frame`);
        const hidden = await page.locator('h1,h2,h3,.lead,.bubble,.tape,.points li,.price-list li').evaluateAll((els) => els.filter((e) => { const s = getComputedStyle(e); return +s.opacity < 1 || s.visibility === 'hidden'; }).map((e) => e.textContent.trim().slice(0, 20)));
        ok(kind === 'reduced motion' ? hidden.length <= 6 : !hidden.length, `${id} ${kind}: all text readable`, hidden.join('|')); await ctx.close();
      }
    },
    async () => { // Links, keyboard, direction
      const { ctx, page } = await open(browser, pages[lang], phone);
      const msg = { ar: 'أهلًا، عايز أحجز ديمو لـ rodood.ai', en: "Hi, I'd like to book a rodood.ai demo" }[lang];
      const books = await page.locator('a[href*="?text="]').evaluateAll((a) => a.map((x) => new URL(x.href).searchParams.get('text'))); ok(books.length === 4 && books.every((b) => b === msg), `${id} booking message`, books[0]);
      if (lang === 'ar') { // Arabic opens first, even on a phone set to English
        const en = await open(browser, '/', { ...phone, locale: 'en-US' }); await en.page.waitForTimeout(500);
        ok(new URL(en.page.url()).pathname === '/' && await en.page.evaluate(() => document.documentElement.lang === 'ar' && document.documentElement.dir === 'rtl'), `${id} Arabic is the default`); await en.ctx.close();
      }
      const contact = await page.locator('.footer nav a').first().getAttribute('href'); const book = await page.locator('.hero .cta').getAttribute('href'); ok(contact === book.split('?')[0] && !(await page.content()).includes('mailto:'), `${id} contact opens the same WhatsApp`, contact);
      const loose = await page.evaluate(() => { const out = []; const w = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (/rodood\.ai/.test(n.data) && getComputedStyle(n.parentElement).direction !== 'ltr') out.push(n.data); } return out; }); ok(!loose.length, `${id} rodood.ai is left to right`, loose.join('|'));
      ok(await page.evaluate(() => document.fonts.ready.then(() => document.fonts.check('700 20px "IBM Plex Sans Arabic"', 'ع') && document.fonts.check('800 20px Manrope'))), `${id} fonts`);
      if (name !== 'webkit') { await page.keyboard.press('Tab'); const names = []; for (let i = 0; i < 6; i++) { names.push(await page.evaluate(() => { const e = document.activeElement; return [e.className, getComputedStyle(e).outlineStyle].join(':'); })); await page.keyboard.press('Tab'); } ok(names[0].startsWith('skip') && names.every((n) => !n.endsWith(':none')), `${id} keyboard and focus`, names.join()); }
      await ctx.close();
    },
    async () => { // Turning the phone, and going back and forth
      const { ctx, page, errors } = await open(browser, pages[lang], phone); await page.waitForTimeout(1500); await page.setViewportSize({ width: 1000, height: 600 }); await page.waitForTimeout(600); await page.setViewportSize({ width: 390, height: 664 }); await scrollAll(page); await page.waitForTimeout(700);
      ok(!errors.length, `${id} resize`, errors.join()); await page.evaluate(() => { document.querySelector('.stage-final').scrollIntoView({ block: 'center' }); }); await page.waitForTimeout(4200);
      ok((await shown(page, '.stage-final .tick')).every((o) => o > .99) && (await shown(page, '.stage-final .tally'))[0] > .99, `${id} final scene ends right`); await ctx.close();
    },
  ];
  await Promise.all(jobs.map((j) => j().catch((e) => ok(false, `${id} crashed`, e.message.split('\n')[0]))));
}

async function access(browser, lang) {
  for (const [url, opts] of [[pages[lang], { viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }], [pages[lang], { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }], [`${pages[lang]}privacy/`, {}]]) {
    const { ctx, page } = await open(browser, url, opts); await scrollAll(page);
    const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    ok(!res.violations.length, `axe ${lang} ${url} ${opts.viewport?.width ?? ''}`, res.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target + ' ' + (n.any[0]?.message ?? '')).slice(0, 3).join(' ; ')}`).join('\n     ')); await ctx.close();
  }
}

await Promise.all(Object.entries(engines).filter(([n]) => !only || n === only).map(async ([name, engine]) => {
  const browser = await engine.launch();
  for (const lang of onlyLang ? [onlyLang] : ["ar", "en"]) {
    // 320 is 200% zoom on a 640px window, 720 is 200% zoom at 1440. 360x560 and 390x664 are Instagram's own browser.
    await Promise.all([[320, 640], [360, 560], [390, 664], [720, 450], [768, 1024], [900, 700], [1024, 768], [1440, 900]].map(([w, h]) => layout(name, browser, lang, w, h).catch((e) => ok(false, `${name} ${lang} ${w} crashed`, e.message.split('\n')[0]))));
    await behaviour(name, browser, lang);
    if (name === 'chromium') await access(browser, lang);
  }
  await browser.close();
}));
console.log(`${passed} passed, ${failed} failed${only ? ` (${only})` : ''}`); site.close(); process.exit(failed ? 1 : 0);
