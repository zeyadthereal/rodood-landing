// Stops the final build while a placeholder or a draft page remains,
// and writes the security headers with hashes of the inline code.
import { createHash } from 'node:crypto';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const preview = process.env.PREVIEW === '1';

export function problems(settings, legal) {
  const out = [];
  if (!/^[1-9]\d{9,14}$/.test(settings.whatsapp)) out.push('src/settings.ts: whatsapp needs a real number, digits only, with country code');
  if (!/^[^\s@[\]]+@[^\s@[\]]+\.[a-z]{2,}$/i.test(settings.contactEmail) || /@example\./.test(settings.contactEmail)) out.push('src/settings.ts: contactEmail is not filled in');
  if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(settings.siteUrl) || /example\.|\.invalid$/.test(settings.siteUrl)) out.push('src/settings.ts: siteUrl needs the real https address, with no slash at the end');
  for (const [name, page] of Object.entries(legal)) if (page.draft) out.push(`src/legal.ts: the ${name} page is still a draft`);
  return out;
}

const htmlFiles = async (dir) => (await readdir(dir, { recursive: true })).filter((f) => f.endsWith('.html')).map((f) => join(dir, f));
const hash = (s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`;

export default function launchGate(settings, legal) {
  return {
    name: 'launch-gate',
    hooks: {
      'astro:build:start': ({ logger }) => {
        const list = problems(settings, legal);
        if (!list.length) return;
        if (preview) return logger.warn(`Preview only. Before the final build:\n  - ${list.join('\n  - ')}`);
        throw new Error(`Not ready to launch:\n  - ${list.join('\n  - ')}\nTo look at the site now, run: npm run build:preview`);
      },
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const scripts = new Set(), styles = new Set(), left = [];
        for (const file of await htmlFiles(root)) {
          const html = await readFile(file, 'utf8');
          for (const [, attrs, body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) if (!/\ssrc=/.test(attrs) && body) scripts.add(hash(body));
          for (const [, body] of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) styles.add(hash(body));
          const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
          if (/\[[A-Z][A-Z_ ]+\]|%5B[A-Z_]+%5D|preview\.invalid|مسودة|>\s*Draft|is a draft/.test(text)) left.push(file.replace(root, ''));
        }
        if (!preview && left.length) throw new Error(`A placeholder or draft text is still in: ${left.join(', ')}`);
        const csp = [
          "default-src 'none'", `script-src 'self' ${[...scripts].join(' ')}`, `style-src 'self' ${[...styles].join(' ')}`,
          "img-src 'self' data:", "font-src 'self'", "manifest-src 'self'", "connect-src 'self'",
          "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'", 'upgrade-insecure-requests',
        ].join('; ');
        const lines = [
          '/*', `  Content-Security-Policy: ${csp}`, '  X-Content-Type-Options: nosniff', '  X-Frame-Options: DENY',
          '  Referrer-Policy: strict-origin-when-cross-origin', '  Cross-Origin-Opener-Policy: same-origin',
          '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
          ...(preview ? ['  X-Robots-Tag: noindex, nofollow'] : ['  Strict-Transport-Security: max-age=31536000']),
          '', '/_astro/*', '  Cache-Control: public, max-age=31536000, immutable', '',
        ];
        await writeFile(join(root, '_headers'), lines.join('\n'));
        // Vercel reads its headers from vercel.json before the build starts, so that file has to match already.
        const file = new URL('../vercel.json', import.meta.url);
        const before = await readFile(file, 'utf8');
        const config = JSON.parse(before);
        const pairs = lines.slice(1, lines.indexOf('')).filter((l) => !/X-Robots-Tag|Strict-Transport/.test(l)).map((l) => l.trim().match(/^([^:]+): (.*)$/)).map(([, key, value]) => ({ key, value }));
        config.headers = [
          { source: '/(.*)', headers: [...pairs, { key: 'Strict-Transport-Security', value: 'max-age=31536000' }] },
          { source: '/_astro/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
        ];
        const after = JSON.stringify(config, null, 2) + '\n';
        if (after !== before) {
          if (process.env.VERCEL) throw new Error('vercel.json is out of date. Run "npm run build:preview" on your computer and commit vercel.json.');
          await writeFile(file, after);
          logger.info('Updated the headers in vercel.json. Commit it.');
        }
        const longest = Math.max(...lines.map((l) => l.length));
        if (longest > 2000) throw new Error(`_headers has a ${longest}-character line; Cloudflare allows 2000`);
        logger.info(`Wrote _headers (${scripts.size} script and ${styles.size} style hashes)`);
      },
    },
  };
}
