/**
 * Write a real HTML page for every route, after the build.
 *
 * ----------------------------------------------------------------------------
 * The problem this fixes
 * ----------------------------------------------------------------------------
 * The site is a single-page app, so every route was served the same
 * index.html. Two things followed from that, and both cost the farm:
 *
 *   1. Every link shared anywhere showed the same card. A link to the Team
 *      said "Farming. Creating. Growing." over the homepage photograph, and
 *      so did a link to the Goods. WhatsApp, Facebook and X read the tags
 *      out of the HTML and do not run JavaScript, so there was nothing else
 *      for them to read.
 *   2. A crawler that does not run JavaScript saw 42 bytes of empty div.
 *
 * This loads each route in a real browser, takes the HTML the app produced,
 * gives it that route's own title, description and share card, and writes it
 * to dist/<route>/index.html. Vercel serves the file that matches the path
 * before falling back to the SPA, so each route now arrives as itself.
 *
 * ----------------------------------------------------------------------------
 *     npx vite build
 *     npx vite preview --port 4310 &
 *     node scripts/prerender.mjs http://localhost:4310 https://tsoo13.co.bw
 * ----------------------------------------------------------------------------
 * The second argument is the public origin the tags should point at. It
 * defaults to the Vercel address; pass the real domain once it serves.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const BASE = process.argv[2] || 'http://localhost:4310';
const ORIGIN = (process.argv[3] || 'https://13way-app.vercel.app').replace(/\/$/, '');

const { ROUTE_META } = await import('../src/routeMeta.js');

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  ({ chromium } = await import(
    'file:///C:/Users/olara/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs'
  ));
}

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Structured data, so the farm can be a result on a map rather than only a
 * website. Everything in here is already stated on the site — the name, the
 * village, the two numbers, the sales address, the two social accounts.
 * No street address, no opening hours and no coordinates, because nobody
 * has given me those and a guessed address is worse than none.
 */
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORIGIN + '/#organization',
  name: 'TSOO...13',
  alternateName: 'Tsoo 13',
  description:
    'A commercial tomato farm at Mookane Village, Botswana. Home grown, hand picked tomatoes grown hydroponically on borehole water.',
  url: ORIGIN + '/',
  logo: ORIGIN + '/icon-512.png',
  image: ORIGIN + '/share-card.jpg',
  email: 'sales@tsoo13.co.bw',
  telephone: ['+26772706511', '+26778312782'],
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Mookane Village',
    addressCountry: 'BW',
  },
  sameAs: [
    'https://www.instagram.com/_13way_/',
    'https://www.facebook.com/share/1BjkxxYZkf/?mibextid=wwXIfr',
  ],
};

const headFor = (route, meta) => {
  const url = ORIGIN + (route === '/' ? '/' : route);
  const img = ORIGIN + meta.image;
  return `
    <title>${esc(meta.title)}</title>
    <meta name="description" content="${esc(meta.description)}" />
    <link rel="canonical" href="${esc(url)}" />
    <meta property="og:site_name" content="TSOO...13" />
    <meta property="og:title" content="${esc(meta.title)}" />
    <meta property="og:description" content="${esc(meta.description)}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${esc(url)}" />
    <meta property="og:locale" content="en_BW" />
    <meta property="og:image" content="${esc(img)}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(meta.title)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(meta.title)}" />
    <meta name="twitter:description" content="${esc(meta.description)}" />
    <meta name="twitter:image" content="${esc(img)}" />
    <meta name="twitter:image:alt" content="${esc(meta.title)}" />`;
};

const browser = await chromium.launch();
// reducedMotion so the reveal animations settle at their final state rather
// than being captured mid-fade at opacity 0.
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });

let written = 0;
for (const [route, meta] of Object.entries(ROUTE_META)) {
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: 'networkidle' });
  // Walk the whole page so everything behind a reveal or a lazy route chunk
  // is in the DOM before the HTML is taken.
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 110));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(600);

  let html = await page.content();
  await page.close();

  // Strip the tags Vite's shell carries so the route's own can replace them,
  // rather than ending up with two of each.
  html = html
    .replace(/\s*<title>[\s\S]*?<\/title>/i, '')
    .replace(/\s*<meta\s+name="description"[^>]*>/gi, '')
    .replace(/\s*<link\s+rel="canonical"[^>]*>/gi, '')
    .replace(/\s*<meta\s+property="og:[^"]*"[^>]*>/gi, '')
    .replace(/\s*<meta\s+name="twitter:[^"]*"[^>]*>/gi, '')
    // Whatever theme the capture happened to run in must not be baked in,
    // or it would override the reader's own choice before their script runs.
    .replace(/<html([^>]*)\sdata-theme="[^"]*"/i, '<html$1');

  html = html.replace(
    '</head>',
    `${headFor(route, meta)}\n    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`,
  );

  const outDir = route === '/' ? 'dist' : path.join('dist', route.replace(/^\//, ''));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html);
  written += 1;
  console.log(`  ${route.padEnd(13)} ${(html.length / 1024).toFixed(0).padStart(4)} KB  ${meta.image}`);
}

await browser.close();
console.log(`\n${written} routes written into dist/`);
