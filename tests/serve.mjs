// Serves a built folder the way Cloudflare will: same _headers, gzip, and 404 page.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, extname, normalize } from 'node:path';

const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json' };

export async function serve(dir, port = 0) {
  const rules = [];
  for (const line of (await readFile(join(dir, '_headers'), 'utf8')).split('\n')) {
    if (/^\S/.test(line)) rules.push({ path: line.trim(), headers: [] });
    else if (line.trim()) rules.at(-1).headers.push(line.trim().match(/^([^:]+): (.*)$/).slice(1));
  }
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = join(dir, normalize(path)); let code = 200;
    if (path.endsWith('/')) file = join(file, 'index.html');
    if (!existsSync(file) || path === '/_headers' || !extname(file)) { file = join(dir, '404.html'); code = 404; }
    for (const r of rules) if (path.startsWith(r.path.replace('*', ''))) for (const [k, v] of r.headers) res.setHeader(k, k === 'Content-Security-Policy' ? v.replace('; upgrade-insecure-requests', '') : v);
    let body = await readFile(file); const ext = extname(file);
    res.setHeader('Content-Type', type[ext] ?? 'application/octet-stream');
    if (/html|js|css|svg|xml|txt/.test(ext) && /gzip/.test(req.headers['accept-encoding'] ?? '')) { body = gzipSync(body); res.setHeader('Content-Encoding', 'gzip'); }
    res.setHeader('Content-Length', body.length); res.writeHead(code); res.end(body);
  });
  await new Promise((r) => server.listen(port, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}
if (process.argv[1] === import.meta.filename) { const s = await serve(process.argv[2] ?? 'dist-preview', Number(process.argv[3] ?? 4400)); console.log(`Open ${s.url} (Arabic) or ${s.url}/en/ (English)`); }
