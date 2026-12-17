/**
 * Give every route its own HTML file after the build.
 *
 * ----------------------------------------------------------------------------
 * What this fixes
 * ----------------------------------------------------------------------------
 * The site is a single-page app, so every route was served the same
 * index.html — and WhatsApp, Facebook and X read share tags out of the HTML
 * without running any JavaScript. So a link to the Team said "Farming.
 * Creating. Growing." over the homepage photograph, and so did a link to
 * the Goods. Every link to this site looked like the same link.
 *
 * This copies the built shell once per route and gives each copy its own
 * title, description, canonical and share card, plus the farm's structured
 * data. dist/team/index.html, dist/goods/index.html, and so on.
 *
 * ----------------------------------------------------------------------------
 * What it deliberately does NOT do
 * ----------------------------------------------------------------------------
 * It does not render the body. Doing that means running a real browser
 * during the deploy, which means installing playwright and downloading
 * chromium on every build — a couple of minutes and a new way for the
 * deploy to fail, on a site that is currently deploying fine.
 *
 * What that costs is small and worth naming: a crawler that does not run
 * JavaScript still sees an empty div where the page content should be.
 * Google and Bing both run it, and the social crawlers only ever read the
 * <head>, which is now correct per route. So the thing this was for is
 * fixed, and the part left undone is the part almost nothing reads.
 *
 * ----------------------------------------------------------------------------
 *     node scripts/prerender.mjs [publicOrigin]
 *
 * publicOrigin defaults to the Vercel address. Pass https://tsoo13.co.bw
 * once the domain serves, or better, let scripts/set-site-url.mjs do it.
 * ----------------------------------------------------------------------------
 */
import fs from 'node:fs';
import path from 'node:path';

const ORIGIN = (process.argv[2] || 'https://13way-app.vercel.app').replace(/\/$/, '');
const DIST = 'dist';

const { ROUTE_META } = await import('../src/routeMeta.js');
const { PLACE } = await import('../src/siteConfig.js');

const shellPath = path.join(DIST, 'index.html');
if (!fs.existsSync(shellPath)) {
  console.error('prerender: no dist/index.html — run `vite build` first');
  process.exit(1);
}
const shell = fs.readFileSync(shellPath, 'utf8');

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Structured data, so the farm can turn up as a place rather than only a
 * website. Everything here is already stated on the site: the name, the
 * village, the two numbers, the sales address, the two accounts.
 *
 * LocalBusiness rather than Organization, because that is the type a search
 * engine will consider for a map pin; it extends Organization, so every
 * field below still means what it meant before. There is no `Farm` type in
 * schema.org, and the guidance is to use the nearest subtype you can stand
 * behind rather than invent one.
 *
 * Still no street address: the place, the hours and the coordinates all come
 * from src/siteConfig.js, where the reasoning and the one assumption in them
 * are written down. The pin lands on the village, not on the gate.
 */
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${ORIGIN}/#organization`,
  name: 'TSOO...13',
  alternateName: 'Tsoo 13',
  description:
    'A commercial tomato farm at Mookane Village, Botswana. Home grown, hand picked tomatoes grown hydroponically on borehole water.',
  url: `${ORIGIN}/`,
  logo: `${ORIGIN}/icon-512.png`,
  image: `${ORIGIN}/share-card.jpg`,
  email: 'sales@tsoo13.co.bw',
  telephone: ['+26772706511', '+26778312782'],
  address: {
    '@type': 'PostalAddress',
    addressLocality: PLACE.locality,
    addressRegion: PLACE.region,
    addressCountry: PLACE.country,
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: PLACE.latitude,
    longitude: PLACE.longitude,
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: PLACE.days,
      opens: PLACE.opens,
      closes: PLACE.closes,
    },
  ],
  sameAs: [
    'https://www.instagram.com/_13way_/',
    'https://www.facebook.com/share/1BjkxxYZkf/?mibextid=wwXIfr',
  ],
};

const headFor = (route, meta) => {
  const url = ORIGIN + route;
  const img = ORIGIN + meta.image;
  return `    <title>${esc(meta.title)}</title>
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
    <meta name="twitter:image:alt" content="${esc(meta.title)}" />
    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  </head>`;
};

// The shell's own tags come out, or each page ends up carrying two of
// everything and the crawler picks whichever it likes.
const strip = (html) =>
  html
    .replace(/[ \t]*<title>[\s\S]*?<\/title>\r?\n?/i, '')
    .replace(/[ \t]*<meta\s+name="description"[^>]*>\r?\n?/gi, '')
    .replace(/[ \t]*<link\s+rel="canonical"[^>]*>\r?\n?/gi, '')
    .replace(/[ \t]*<meta\s+property="og:[^"]*"[^>]*>\r?\n?/gi, '')
    .replace(/[ \t]*<meta\s+name="twitter:[^"]*"[^>]*>\r?\n?/gi, '')
    // The Open Graph comment in index.html explains tags that are no longer
    // there once this has run.
    .replace(/[ \t]*<!--\s*Open Graph requires[\s\S]*?-->\r?\n?/i, '');

const stripped = strip(shell);
if (/og:title/i.test(stripped)) {
  console.error('prerender: the shell still has og tags after stripping — check the patterns');
  process.exit(1);
}

let written = 0;
for (const [route, meta] of Object.entries(ROUTE_META)) {
  const html = stripped.replace('</head>', headFor(route, meta));
  if (route === '/') {
    fs.writeFileSync(path.join(DIST, 'index.html'), html);
  } else {
    const slug = route.replace(/^\//, '');
    // Both shapes on purpose. A static host may look for team.html or for
    // team/index.html depending on whether clean URLs are on, and writing
    // both means the answer is the same either way. They are about 4KB
    // each, so the duplication costs nothing worth counting.
    fs.mkdirSync(path.join(DIST, slug), { recursive: true });
    fs.writeFileSync(path.join(DIST, slug, 'index.html'), html);
    fs.writeFileSync(path.join(DIST, `${slug}.html`), html);
  }
  written += 1;
}

console.log(`prerender: ${written} routes, share tags and structured data, origin ${ORIGIN}`);
