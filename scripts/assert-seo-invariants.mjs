#!/usr/bin/env node
/**
 * assertSeoInvariants — build-time SEO guardrail for croncrunch.dev.
 *
 * Runs against the built dist/ output (wired into `npm run build` after
 * `astro build`). Fails the build with a non-zero exit if any invariant
 * breaks, so a regression can never ship silently.
 *
 * Invariants enforced per HTML page:
 *   1. Exactly one <h1>.
 *   2. Exactly one non-empty <title>.
 *   3. A meta description, ≤ 155 characters after entity decoding.
 *   4. An absolute canonical on our origin with no trailing slash (root aside).
 *   5. A robots meta directive.
 *   6. Every JSON-LD block parses as valid JSON.
 * Site-wide:
 *   7. Every indexable page is listed in sitemap.xml; every noindex page is
 *      absent from it; every sitemap <loc> resolves to a built HTML file.
 *   8. robots.txt exists, references the sitemap, and disallows /api/v1.
 */

import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const SITE_URL = 'https://croncrunch.dev';
const DIST = join(process.cwd(), 'dist');

const failures = [];
let pagesChecked = 0;

function fail(page, message) {
  failures.push(`[${page}] ${message}`);
}

/** Recursively collect all .html files under dist/. */
function collectHtml(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...collectHtml(full));
    else if (entry.endsWith('.html')) out.push(full);
  }
  return out;
}

/** dist/cron/x/index.html -> /cron/x ; dist/index.html -> / */
function routeOf(file) {
  let route = file.slice(DIST.length).replace(/\\/g, '/');
  route = route.replace(/\/index\.html$/, '') || '/';
  return route;
}

/** Decode the handful of entities Astro emits in attribute values. */
function decodeEntities(text) {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

if (!existsSync(DIST)) {
  console.error('assertSeoInvariants: dist/ not found — run `astro build` first.');
  process.exit(1);
}

function assertSeoInvariants() {
  const htmlFiles = collectHtml(DIST);
  const indexableRoutes = new Set();
  const noindexRoutes = new Set();

  for (const file of htmlFiles) {
    const route = routeOf(file);
    const html = readFileSync(file, 'utf8');
    pagesChecked++;

    // 1. Exactly one <h1>.
    const h1Count = (html.match(/<h1[\s>]/g) || []).length;
    if (h1Count !== 1) fail(route, `expected exactly one <h1>, found ${h1Count}`);

    // 2. Exactly one non-empty <title>.
    const titles = [...html.matchAll(/<title>([\s\S]*?)<\/title>/g)];
    if (titles.length !== 1) {
      fail(route, `expected exactly one <title>, found ${titles.length}`);
    } else if (!titles[0][1].trim()) {
      fail(route, '<title> is empty');
    }

    // 3. Meta description present and ≤ 155 chars decoded.
    const desc = html.match(/<meta name="description" content="([^"]*)"/);
    if (!desc) {
      fail(route, 'missing meta description');
    } else {
      const decoded = decodeEntities(desc[1]);
      if (!decoded.trim()) fail(route, 'meta description is empty');
      else if (decoded.length > 155)
        fail(route, `meta description is ${decoded.length} chars (max 155)`);
    }

    // 4. Canonical: absolute, our origin, no trailing slash except root.
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/);
    if (!canonical) {
      fail(route, 'missing canonical link');
    } else {
      const href = canonical[1];
      if (!href.startsWith(SITE_URL))
        fail(route, `canonical "${href}" is not on ${SITE_URL}`);
      else if (href !== `${SITE_URL}/` && href.endsWith('/'))
        fail(route, `canonical "${href}" has a trailing slash`);
    }

    // 5. Robots meta present; classify for the sitemap cross-check.
    const robots = html.match(/<meta name="robots" content="([^"]*)"/);
    if (!robots) {
      fail(route, 'missing robots meta');
    } else if (/noindex/i.test(robots[1])) {
      noindexRoutes.add(route);
    } else {
      indexableRoutes.add(route);
    }

    // 6. JSON-LD blocks must parse.
    for (const [, block] of html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
    )) {
      try {
        JSON.parse(block);
      } catch (err) {
        fail(route, `JSON-LD does not parse: ${err.message}`);
      }
    }
  }

  // 7. Sitemap cross-checks.
  const sitemapPath = join(DIST, 'sitemap.xml');
  if (!existsSync(sitemapPath)) {
    fail('/sitemap.xml', 'sitemap.xml was not built');
  } else {
    const xml = readFileSync(sitemapPath, 'utf8');
    const locs = [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)].map((m) =>
      decodeEntities(m[1].trim())
    );
    const sitemapRoutes = new Set(
      locs.map((loc) => {
        const path = loc.replace(SITE_URL, '') || '/';
        return path !== '/' ? path.replace(/\/+$/, '') : '/';
      })
    );

    for (const route of indexableRoutes) {
      if (!sitemapRoutes.has(route))
        fail(route, 'indexable page is missing from sitemap.xml');
    }
    for (const route of noindexRoutes) {
      if (sitemapRoutes.has(route))
        fail(route, 'noindex page must not appear in sitemap.xml');
    }
    for (const route of sitemapRoutes) {
      const file =
        route === '/'
          ? join(DIST, 'index.html')
          : join(DIST, ...route.split('/').filter(Boolean), 'index.html');
      if (!existsSync(file))
        fail(route, 'sitemap <loc> does not resolve to a built page');
    }
  }

  // 8. robots.txt.
  const robotsPath = join(DIST, 'robots.txt');
  if (!existsSync(robotsPath)) {
    fail('/robots.txt', 'robots.txt missing from build output');
  } else {
    const robotsTxt = readFileSync(robotsPath, 'utf8');
    if (!robotsTxt.includes(`Sitemap: ${SITE_URL}/sitemap.xml`))
      fail('/robots.txt', 'missing Sitemap reference');
    if (!robotsTxt.includes('Disallow: /api/v1'))
      fail('/robots.txt', 'missing Disallow: /api/v1');
  }
}

assertSeoInvariants();

if (failures.length > 0) {
  console.error(`\n✗ assertSeoInvariants: ${failures.length} violation(s) across ${pagesChecked} page(s):\n`);
  for (const f of failures) console.error('  ' + f);
  console.error('');
  process.exit(1);
}
console.log(`✓ assertSeoInvariants: all invariants hold across ${pagesChecked} page(s).`);
