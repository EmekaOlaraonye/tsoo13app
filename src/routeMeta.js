/**
 * Title, description and share card for every route.
 *
 * One list, read by three things that had been keeping their own answers:
 * the document title in Layout, the prerender script that writes a real
 * <head> into each page at build time, and the share card generator.
 *
 * The descriptions are what the page actually says, in a form that reads as
 * a sentence when it turns up under a search result or in a WhatsApp
 * preview — not keywords, and nothing the farm cannot stand behind.
 *
 * `image` is a 1200x630 card in public/share, cut from a photograph that is
 * already on that page. scripts/gen-share.py makes them.
 */
export const SITE_NAME = 'TSOO...13';

export const ROUTE_META = {
  '/': {
    title: 'TSOO...13 — Farming. Creating. Growing.',
    description:
      'A young Botswana company that started in the soil at Mookane Village. Home grown, hand picked tomatoes, grown hydroponically on borehole water. Ask for 13 by name.',
    image: '/share-card.jpg',
  },
  '/grows': {
    title: 'How It Grows — TSOO...13',
    description:
      'Soilless and fed by the litre: every plant in its own bag, watered by drip, never in the ground. Fifty seconds of it on film, from bare beds to fruit.',
    image: '/share/grows.jpg',
  },
  '/journey': {
    title: 'The Journey — TSOO...13',
    description:
      'Five stops, from one plot of open soil to the houses standing again — the open field, then net, then tunnels, then the afternoon the storm took it all down.',
    image: '/share/journey.jpg',
  },
  '/goods': {
    title: 'The Goods — TSOO...13',
    description:
      'One tomato, grown and packed at Mookane. Round, full size, ripened on the plant, and bagged under the number by hand. Here is how one gets from the ground to you.',
    image: '/share/goods.jpg',
  },
  '/team': {
    title: 'The Team — TSOO...13',
    description:
      'Different hands, different skills, one shared standard. The family who lead it and the crew who grow it, pack it, drive it and sell it.',
    image: '/share/team.jpg',
  },
  '/news': {
    title: 'The News — TSOO...13',
    description:
      'Press, open days and appearances — The Monitor, Mmegi, The Patriot on Sunday, the UNCCD podcast and GLF Africa. Each one linked to its source.',
    image: '/share/news.jpg',
  },
  '/gallery': {
    title: 'Gallery — TSOO...13',
    description:
      'Every photograph and clip from Mookane Village, in the order it happened — the open field, the net house, the tunnels, the storm, and the build back.',
    image: '/share/gallery.jpg',
  },
  '/follow': {
    title: 'Follow Us — TSOO...13',
    description:
      'The website is the edit; everything else is the raw footage. Instagram, Facebook and WhatsApp — straight through to the farm, no form in between.',
    image: '/share/follow.jpg',
  },
  '/contact-us': {
    title: 'Contact Us — TSOO...13',
    description:
      'Chef, retailer, distributor, or just someone who cares what ends up on the plate. Phone, email and WhatsApp, and where to find the farm at Mookane Village.',
    image: '/share/contact-us.jpg',
  },
  '/sitemap': {
    title: 'Site map — TSOO...13',
    description: 'Every page on the site, and the parts of each one you can go straight to.',
    image: '/share-card.jpg',
  },
};

/** The document title, falling back to the 404's. */
export const titleFor = (path) =>
  ROUTE_META[path]?.title || 'Page not found — TSOO...13';
