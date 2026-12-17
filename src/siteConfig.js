/**
 * One place for the details that change without touching layout.
 */

/** Canonical origin, no trailing slash. Used for absolute URLs in metadata. */
export const SITE_URL = 'https://13way-app.vercel.app';

export const INSTAGRAM_URL = 'https://www.instagram.com/_13way_/';
export const INSTAGRAM_HANDLE = '@_13way_';
export const FACEBOOK_URL = 'https://www.facebook.com/share/1BjkxxYZkf/?mibextid=wwXIfr';
export const FACEBOOK_HANDLE = '13Way';

/**
 * wa.me wants the number in full international form with no plus and no
 * spaces. This is the first of the two numbers below, chosen by Setho.
 */
export const WHATSAPP_NUMBER = '+267 72706511';
export const WHATSAPP_URL = 'https://wa.me/26772706511';

export const SALES_EMAIL = 'sales@tsoo13.co.bw';
export const PHONE_NUMBERS = ['+267 72706511', '+267 78312782'];

/**
 * Where the farm is, and when it is open. Read by the footer and by the
 * structured data the prerender writes, so the words a reader sees and the
 * machine-readable version cannot drift apart — Google treats structured
 * data that contradicts the visible page as a reason to distrust both.
 *
 * The address stops at the village on purpose. Setho asked for the pin to
 * point at Mookane rather than at a gate, and a street address nobody has
 * given me would be a guess printed on a map.
 *
 * The coordinates are Mookane village's own, not the farm's. Three
 * independent sources agree on them, and they check out against the
 * separate statement that Mookane lies 150km north-east of Gaborone — a
 * fourth source put the village 220km further north, which that distance
 * rules out. They drop the pin in the right village, which is what was
 * asked for; they do not claim to find the gate.
 *
 * THE DAYS ARE AN ASSUMPTION. Setho gave the hours, 8am to 6pm, and not
 * the days. Monday to Saturday is my guess at a farm's week. If they are
 * closed Saturdays, or open Sundays, change `days` and `hoursLabel` here
 * and nowhere else. Somebody driving 150km to a shut gate is the cost of
 * getting this wrong, so it is worth a minute to confirm.
 */
export const PLACE = {
  locality: 'Mookane Village',
  region: 'Central District',
  country: 'BW',
  latitude: -23.6875,
  longitude: 26.6614,
  opens: '08:00',
  closes: '18:00',
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  hoursLabel: 'Mon–Sat, 8am–6pm',
};

/**
 * The film section.
 *
 * This is our own footage now — cut from the farm clips into one 49-second
 * run, in the order the work actually happens: prepared beds, planting out,
 * the rows filling, then fruit. It is silent on purpose; the source clips
 * were shot separately and their audio does not cut together.
 *
 * Rebuild it with scripts/build-film.sh after adding or re-ordering clips.
 *
 * To swap in a different film instead:
 *   1. Replace the file at `public/film/tsoo13-film.mp4`, or
 *   2. Clear `src` and paste a YouTube id into `youtubeId`.
 *
 * With neither set, the section still shows the poster and play interaction,
 * and the lightbox says the film is coming. Set `credit` only when the
 * footage is someone else's.
 */
export const VIDEO = {
  src: '/film/tsoo13-film.mp4',
  youtubeId: null,
  startAt: null,
  poster: '/film/tsoo13-film-poster.jpg',
  title: 'From bare beds to fruit',
  runtime: '49 SEC',
  credit: null,
  creditUrl: null,
};

/**
 * The vertical reel — every portrait clip from the folder, three seconds
 * each, in one run. Shot on a phone, so it is shown upright rather than
 * cropped into a widescreen panel.
 *
 * Rebuild with scripts/build-reel.sh.
 */
export const REEL = {
  src: '/film/tsoo13-reel.mp4',
  poster: '/film/tsoo13-reel-poster.jpg',
  runtime: '1 min 54',
  blurb:
    'Every upright clip from the farm, three seconds apiece — hands on the trusses, trays going down the row, crates going onto the bakkie.',
};

/**
 * Deliberately no shop names: supply is being rebuilt and we are not back
 * on those shelves yet, so naming them would promise something that is not
 * true this week. Put the names back when it is.
 */
export const RETAILERS = [
  { name: 'Direct from the farm', location: 'Mookane Village' },
  { name: 'Wholesale and retail', location: 'Gaborone' },
  { name: 'Ask for 13 by name', location: 'Wherever you find it' },
];

/**
 * The storm, filmed as it happened.
 *
 * Two phone videos cut into one run. There is no photograph of the collapse
 * in the set, so this is the only record of it. They arrived at 296x642 —
 * small, and left that way, because upscaling would only make the
 * compression visible. The audio is the rain and is kept.
 *
 * Rebuild with scripts/build-storm.sh.
 */
export const STORM = {
  src: '/film/tsoo13-storm.mp4',
  poster: '/film/tsoo13-storm-poster.jpg',
  runtime: '1 min 10',
  year: '2025',
  /**
   * The morning after. These two were filed as 'end of season' and
   * 'cleared and ready to start again', which they are not — the fruit is
   * still ripe on the plants. Nobody clears a season with a crop on it.
   */
  stills: [
    {
      src: '/farm/storm-aftermath.jpg',
      caption: 'The frame folded over a crop still carrying fruit',
      alt: 'A collapsed tunnel frame bent across rows of tomato plants still carrying ripe fruit',
    },
    {
      src: '/farm/storm-wreckage.jpg',
      caption: 'Bags on their sides, netting down, tomatoes ripe',
      alt: 'Grow bags knocked over and torn netting lying across flattened tomato plants',
    },
  ],
};

/**
 * Getting it to town.
 *
 * The delivery film was lost off the phone, but it turned out not to be
 * lost at all: the 2025 montage carries the same scene between 65s and
 * 81s — crates of 13 bags at the roadside in town, traffic going past.
 * scripts/build-delivery.sh cuts it out, crops past the collage's black
 * bars and past the CapCut watermark, and drops the audio, which is
 * the montage's backing track rather than anything from the day.
 */
export const DELIVERY = {
  video: '/film/tsoo13-delivery.mp4',
  poster: '/film/tsoo13-delivery-poster.jpg',
  runtime: '16 sec',
  stills: [
    {
      src: '/farm/dispatch.jpg',
      caption: 'Crates off the bakkie at the receiving bay',
      alt: 'Crates of TSOO...13 bags on the back of the bakkie at a store receiving bay',
    },
    {
      src: '/farm/crate-carried.jpg',
      caption: 'In through the back, crate by crate',
      alt: 'Stacked crates of bagged tomatoes being wheeled across the paving',
    },
  ],
};

/**
 * 2025 cut into one run — the farm's own year-in-review.
 *
 * Near square (720x768) because that is how it was edited. The source was
 * 16.6 MB; scripts/build-montage.sh brings it down to about 8.5 and leaves
 * the resolution alone.
 */
export const MONTAGE = {
  src: '/film/tsoo13-montage.mp4',
  poster: '/film/tsoo13-montage-poster.jpg',
  runtime: '1 min 28',
  blurb:
    'Planting, picking, packing, the open days, the storm and the start of the rebuild — the year as it ran, cut together by us.',
};

/**
 * Ambient sound.
 *
 * A synthesised pad, written by scripts/gen-ambience.py. It is a made
 * thing, not a recording: it does not pretend to be the sound of Mookane
 * and is not labelled as if it were. If the farm ever records a morning out
 * there, that is worth more than this and should replace it — drop the
 * files in public/ambience/ and point these two entries at them.
 *
 * Two encodings, in this order on purpose. The pad is built so its waveform
 * joins its own start exactly, and MP3 undoes that: it carries about 25ms
 * of encoder delay that browsers do not strip when looping, so an MP3 loop
 * ticks once a pass. Opus signals its pre-skip and decoders honour it, so
 * Opus actually loops silently. MP3 is only there for anything too old to
 * take Opus.
 *
 * It will never autoplay. Browsers block audio that starts on its own, so
 * it could not even if it wanted to, and WCAG 1.4.2 requires a way to stop
 * anything over three seconds anyway. Off until somebody presses it.
 *
 * Set `sources` to an empty array to take the control off the site.
 */
export const AMBIENCE = {
  sources: [
    { src: '/ambience/tsoo13-ambience.ogg', type: 'audio/ogg; codecs=opus' },
    { src: '/ambience/tsoo13-ambience.mp3', type: 'audio/mpeg' },
  ],
  // Shown beside the control, so a reader knows what they are turning on.
  label: 'Ambient sound',
  // Opening volume the first time, 0 to 1. Quiet on purpose.
  defaultVolume: 0.35,
};
