import { pages, path, url } from '../lib/site';
export const GET = () => {
  const entries = pages.flatMap((page) => (['ar', 'en'] as const).map((lang) => {
    const alt = (['ar', 'en'] as const).map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${url(path(l, page))}"/>`).join('');
    return `<url><loc>${url(path(lang, page))}</loc>${alt}</url>`;
  }));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join('')}</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
