/**
 * Build the search index by reading the real pages.
 *
 * The alternative was a hand-kept list, which would be wrong within a week —
 * every copy change would have to be made twice and the second one would get
 * forgotten. This loads each route in a browser, takes the headings and
 * captions the page actually renders, and writes src/searchIndex.json.
 *
 * Run it against a preview of the current build:
 *
 *     npx vite build
 *     npx vite preview --port 4310 &
 *     node scripts/gen-search.mjs http://localhost:4310
 *
 * The index is loaded by dynamic import the first time somebody opens
 * search, so it costs nothing on first paint.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const BASE = process.argv[2] || 'http://localhost:4310';

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  ({ chromium } = await import(
    'file:///C:/Users/olara/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs'
  ));
}

const ROUTES = [
  ['/', 'Home'],
  ['/grows', 'Growing'],
  ['/journey', 'The Journey'],
  ['/goods', 'The Goods'],
  ['/team', 'The Team'],
  ['/news', 'The News'],
  ['/gallery', 'Gallery'],
  ['/follow', 'Follow Us'],
  ['/contact-us', 'Contact Us'],
  ['/sitemap', 'Site map'],
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
const index = [];

for (const [path, page] of ROUTES) {
  const p = await ctx.newPage();
  await p.goto(BASE + path, { waitUntil: 'networkidle' });
  // Scroll so everything behind a reveal or a lazy boundary is in the DOM.
  await p.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 110));
    }
    window.scrollTo(0, 0);
  });
  await p.waitForTimeout(500);

  const found = await p.evaluate(() => {
    const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
    const out = [];
    const push = (title, body, kind, el) => {
      const t = clean(title);
      if (!t || t.length < 2) return;
      // The nearest id above this element is where a result should land.
      let n = el;
      let hash = '';
      while (n && n !== document.body) {
        if (n.id) { hash = '#' + n.id; break; }
        n = n.parentElement;
      }
      out.push({ t, b: clean(body).slice(0, 140), k: kind, h: hash });
    };

    for (const el of document.querySelectorAll('h1, h2, h3')) {
      if (el.closest('.nav, .foot, .sheet')) continue;
      // The paragraph that follows a heading is the best one-line summary.
      const near = el.parentElement?.querySelector('p');
      push(el.innerText, near && near !== el ? near.innerText : '', 'heading', el);
    }
    for (const el of document.querySelectorAll('figcaption, .mosaic__cap, .goods__cap, .team__shot-cap, .dlv__cap, .flow__label, .smap__label')) {
      push(el.innerText, '', 'caption', el);
    }
    for (const el of document.querySelectorAll('.card__title')) {
      const body = el.parentElement?.querySelector('.body-sm');
      push(el.innerText, body ? body.innerText : '', 'card', el);
    }
    for (const el of document.querySelectorAll('.team__name')) {
      const role = el.parentElement?.querySelector('.team__role, .team__where');
      push(el.innerText, role ? role.innerText : '', 'person', el);
    }
    return out;
  });

  for (const f of found) index.push({ ...f, p: path, pg: page });
  await p.close();
  process.stdout.write(`  ${path.padEnd(14)} ${found.length} entries\n`);
}

await browser.close();

// Drop duplicates: the same heading in the same place twice helps nobody.
const seen = new Set();
const deduped = index.filter((e) => {
  const key = `${e.p}|${e.t}|${e.h}`;
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});

fs.writeFileSync('src/searchIndex.json', JSON.stringify(deduped));
const kb = fs.statSync('src/searchIndex.json').size / 1024;
console.log(`\n${deduped.length} entries (${index.length - deduped.length} duplicates dropped), ${kb.toFixed(1)} KB`);
