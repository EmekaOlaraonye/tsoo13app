/**
 * Every page on the site, and the parts of each one worth jumping straight
 * to. One list, read by the site map page and by the 404 — the two places
 * that both have to answer "what is here?" and had drifted into keeping
 * their own copies of the answer.
 *
 * `parts` are real ids that exist in the markup. Layout's hash handler
 * scrolls to them and [id] { scroll-margin-top } keeps them clear of the
 * fixed nav, so each one is a working address, not a label.
 *
 * If you add a section with an id, add it here. If you remove one, take it
 * out — a site map that points at something that is not there is worse than
 * no site map.
 */
export const PAGES = [
  {
    to: '/',
    label: 'Home',
    desc: 'The farm in short: who we are, and the three things we do.',
    dot: 'var(--c-yellow)',
    parts: [{ hash: '#who-we-are', label: 'Who we are' }],
  },
  {
    to: '/grows',
    label: 'Growing',
    desc: 'Soilless, fed by the litre — and fifty seconds of it on film.',
    dot: 'var(--c-green-lt)',
    parts: [
      { hash: '#growing', label: 'How it grows' },
      { hash: '#film', label: 'The film' },
      { hash: '#explore', label: 'Dive deeper' },
    ],
  },
  {
    to: '/journey',
    label: 'The Journey',
    desc: 'Open field, then net, then tunnels, then the storm — and the build back.',
    dot: 'var(--c-lime)',
    parts: [{ hash: '#journey', label: 'The five stops' }],
  },
  {
    to: '/goods',
    label: 'The Goods',
    desc: 'The tomato, the 13 bag, and how one gets from the ground to you.',
    dot: 'var(--c-red)',
    parts: [{ hash: '#goods', label: 'What we grow' }],
  },
  {
    to: '/team',
    label: 'The Team',
    desc: 'Who grows it, packs it, drives it and sells it.',
    dot: 'var(--c-yellow)',
    parts: [{ hash: '#team', label: 'Who leads it' }],
  },
  {
    to: '/news',
    label: 'The News',
    desc: 'Press, open days and appearances — each one linked to its source.',
    dot: 'var(--c-green-lt)',
    parts: [],
  },
  {
    to: '/gallery',
    label: 'Gallery',
    desc: 'Every photograph and clip, in the order it happened.',
    dot: 'var(--c-red)',
    parts: [],
  },
  {
    to: '/follow',
    label: 'Follow Us',
    desc: 'Instagram, Facebook and WhatsApp — the raw footage, as it happens.',
    dot: 'var(--c-yellow)',
    parts: [{ hash: '#follow', label: 'The channels' }],
  },
  {
    to: '/contact-us',
    label: 'Contact Us',
    desc: 'Phone, email, WhatsApp, and where to find the farm.',
    dot: 'var(--c-lime)',
    parts: [],
  },
];
