import { toolsDictionary } from '../data/toolsDictionary.js';
import { SITE_URL } from '../config';

/**
 * Dynamic XML sitemap — prerendered to /sitemap.xml at build time.
 *
 * Enumerates the homepage plus every tool route from the dictionary, stamping
 * each entry with the build timestamp. The client-side state inflator
 * (/api/v1) is intentionally excluded — it is noindex and carries no content.
 */

// Escape XML-reserved characters so a stray & or < in a URL can never break
// the document. URLs here are controlled, but this keeps the output strictly
// well-formed regardless of dictionary edits.
function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const lastmod = new Date().toISOString();

  // Standalone utility pages that live outside the tools dictionary.
  // Add new /tools/* routes here — assert-seo-invariants.mjs fails the build
  // if an indexable page is ever missing from this sitemap.
  const standalonePages = [
    { path: '/tools/cron-overlap-tracker', changefreq: 'monthly', priority: '0.8' },
  ];

  const entries = [
    // Main entry point — highest priority, freshest crawl cadence.
    { loc: `${SITE_URL}/`, changefreq: 'weekly', priority: '1.0' },
    // All 12 dictionary-driven tool pages.
    ...toolsDictionary.map((tool) => ({
      loc: `${SITE_URL}/cron/${tool.id}`,
      changefreq: 'monthly',
      priority: '0.8',
    })),
    ...standalonePages.map((page) => ({
      loc: `${SITE_URL}${page.path}`,
      changefreq: page.changefreq,
      priority: page.priority,
    })),
  ];

  const urlNodes = entries
    .map(
      (entry) =>
        `  <url>\n` +
        `    <loc>${escapeXml(entry.loc)}</loc>\n` +
        `    <lastmod>${lastmod}</lastmod>\n` +
        `    <changefreq>${entry.changefreq}</changefreq>\n` +
        `    <priority>${entry.priority}</priority>\n` +
        `  </url>`
    )
    .join('\n');

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${urlNodes}\n` +
    `</urlset>\n`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
