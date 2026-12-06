import type { APIRoute } from 'astro';

// The home page is the only indexed page: the thank-you and legal pages are noindex.
// Sitemaps need absolute URLs, so this lists nothing until the site JSON has a url.
export const GET: APIRoute = ({ site }) => {
  const urls = site ? [new URL('/', site).href] : [];
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((loc) => `  <url><loc>${loc}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
