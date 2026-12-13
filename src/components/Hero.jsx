import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ChevronDown, Check } from './ui/Icons';
import { Blob } from './ui/Blobs';
import { Tomato } from './ui/Tomato';
import logo from '../assets/13logotx-cropped.webp';
/* The lockup's handwriting is painted into the image in the brand's dark
   olive, which is 2.45:1 on the dark ground — the one line of the logo
   nobody could read once dark mode went in. This variant lightens only
   those strokes, below the "...13", and leaves every other pixel alone.
   It is swapped in by CSS `content:`, so a browser only ever fetches the
   one its theme is using. */
import logoDark from '../assets/13logotx-cropped-dark.webp';
import Photo from './ui/Photo';

const taglines = [
  'farming. creating. growing.',
  '#askfor13',
  'home grown, hand picked',
  'Mookane → you',
  'different start, same 13 quality',
  'youth run, Botswana built',
];

/**
 * One pill, six times, outlined rather than filled.
 *
 * The row used to cycle four pastel fills, so six badges arrived in four
 * colours directly under the logo — the one place on the page that should be
 * quietest. The colour has not gone anywhere; it has moved to the tick, which
 * still runs through the whole palette. Same amount of colour, a quarter of
 * the noise, and the taglines read as one set instead of four.
 */
const tickTones = [
  'var(--c-red)',
  'var(--c-green-lt)',
  'var(--c-yellow-text)',
  'var(--c-lime-text)',
  'var(--c-red-deep)',
  'var(--c-green)',
];

const ease = [0.16, 1, 0.3, 1];

/**
 * The "..." of TSOO...13, drawn as three tomatoes — the brand's two motifs
 * folded into one mark. They drift on a stagger, so the gutter beside the
 * logo reads as a deliberate detail rather than a stray dot.
 */
const ellipsisTomatoes = [
  { size: 40, color: 'var(--c-red)', rotate: -12, opacity: 0.9, drift: -10, duration: 5.2 },
  { size: 28, color: 'var(--c-yellow)', rotate: 9, opacity: 0.85, drift: -7, duration: 4.4 },
  { size: 20, color: 'var(--c-lime-text)', rotate: -6, opacity: 0.7, drift: -5, duration: 6, outline: true },
];

const TomatoEllipsis = () => {
  // An endless loop is exactly what reduced-motion users are asking to avoid,
  // so the mark simply holds still for them.
  const reduced = useReducedMotion();
  return (
  <div className="hero__vine hero__accent" aria-hidden="true">
    {ellipsisTomatoes.map((t, i) => (
      <motion.span
        key={t.size}
        style={{ display: 'block', width: t.size, height: t.size, marginLeft: i * 6 }}
        animate={reduced ? undefined : { y: [0, t.drift, 0] }}
        transition={reduced ? undefined : { duration: t.duration, delay: i * 0.45, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Tomato
          color={t.color}
          size={t.size}
          rotate={t.rotate}
          opacity={t.opacity}
          outline={t.outline}
          style={{ position: 'relative' }}
        />
      </motion.span>
    ))}
  </div>
  );
};

const Hero = () => {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  // Scroll-linked parallax is motion too — flatten it rather than halve it.
  const frameY = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['0%', '-9%']);
  const contentY = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['0%', '18%']);
  const fade = useTransform(scrollYProgress, [0, 0.85], reduced ? [1, 1] : [1, 0]);

  // The homepage's one in-page address, and the same id the site map and
  // the 404 point at. Honouring the reader's motion setting here matters
  // more than usual: this is a jump of most of a screen.
  const toWhoWeAre = () => {
    const el = document.getElementById('who-we-are');
    if (!el) return;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <section className="hero" ref={ref}>
      {/* Colour moments on the white canvas.
          These stay clear of the logo — its PNG carries a white background, and the
          grid's stacking context stops mix-blend-mode from knocking it out. */}
      {/* Sized to sit behind the tomato photo in the two-column layout — once
          the grid collapses to one column that photo moves away, so this
          needs to shrink out of the logo's way instead (see .hero__blob--top). */}
      <Blob color="soft-lime" size={520} top={-200} right="-10%" className="hero__blob--top" />
      <Blob color="soft-yellow" size={320} bottom={-110} left="-8%" />
      <TomatoEllipsis />
      <Blob color="green" size={12} bottom="6%" left="7%" />
      <Blob color="yellow" ring size={30} top="8%" right="40%" className="hero__accent" />
      <Tomato color="var(--c-green-lt)" size={150} bottom="0%" left="20%" opacity={0.07} rotate={9} outline className="hero__accent" />

      <div className="wrap">
        {/* The homepage title is carried by the logo image, so the h1 every
            page needs lives here — read by crawlers and screen readers only. */}
        <h1 className="sr-only">TSOO...13 — farming, creating, growing in Mookane Village, Botswana</h1>

        <div className="hero__grid">
          {/* ---------- Left: the logo leads ---------- */}
          <motion.div className="hero__intro" style={{ y: contentY, opacity: fade }}>
            <motion.img
              src={logo}
              alt="TSOO...13"
              className="hero__logo"
              style={{ '--logo-dark': `url(${logoDark})` }}
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1, ease }}
            />

            <motion.p
              className="lede"
              style={{ marginTop: '2rem', maxWidth: '34ch' }}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.32, ease }}
            >
              A young Botswana company — it started in the soil at Mookane,
              our mother land — it hasn&apos;t stood still since.
            </motion.p>

          </motion.div>

          {/* ---------- Right: the picture does the talking ---------- */}
          <motion.div
            style={{ position: 'relative', y: frameY }}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.2, ease }}
          >
            <span className="blob blob--yellow hero__dot hero__dot--a" />
            <span className="blob blob--red hero__dot hero__dot--a2" />
            <span className="blob blob--lime hero__dot hero__dot--b" />
            <span className="blob blob--ring hero__dot hero__dot--b2" style={{ borderColor: 'var(--c-yellow)' }} />

            <div className="hero__frame">
              {/* Setho's own pick, from the "home page" folder. The frame it
                  replaced was green tomatoes in a bag on a tiled floor,
                  indoors — this is ripe fruit, four legible 13s, shot
                  outside on the back of the bakkie. */}
              <Photo
                src="/farm/bags-on-the-bakkie.jpg"
                alt="Bags of ripe TSOO...13 tomatoes loaded on the back of the bakkie, the 13 printed on each one"
                className="hero__img"
                eager
                sizes="(max-width: 900px) 94vw, 46vw"
                />
              <span className="hero__frame-tint" />
              <span className="hero__frame-scrim" />

              <div style={{ position: 'absolute', top: '1.1rem', right: '1.1rem' }}>
                <span className="chip chip--float">Mookane &rarr; You</span>
              </div>

              <div
                style={{
                  position: 'absolute',
                  left: '1.5rem',
                  right: '1.5rem',
                  bottom: '1.5rem',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  gap: '1rem',
                }}
              >
                <p
                  className="display display--sm"
                  style={{ color: 'var(--white)', textShadow: '0 2px 24px rgba(0,0,0,.5)' }}
                >
                  Ask for 13<br />by name.
                </p>
                <span className="chip" style={{ '--chip-bg': 'var(--c-red-deep)', '--chip-fg': 'var(--white)' }}>
                  Grown in Botswana
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Was a bare chevron at a quarter opacity, bouncing for as long as
            the page was open: too faint to notice, and still going long
            after it had been understood. It is now a control. It says
            where it goes, it goes there when pressed, it breathes three
            times and then rests, and it fades out with the rest of the
            hero as soon as the reader has started on their own. */}
        <motion.div className="hero__cue" style={{ opacity: fade }}>
          {/* The visible word is the invitation; the accessible name adds
              the destination. It said "Who we are", which is also the
              eyebrow of the section it lands on — and the two are on
              screen together while the cue fades, which read as a stutter.
              The accessible name still opens with the visible text, so
              Label in Name (2.5.3) holds. */}
          <button
            type="button"
            className="hero__cue-btn"
            onClick={toWhoWeAre}
            aria-label="Start here — jump to Who we are"
          >
            <span className="hero__cue-label">Start here</span>
            <ChevronDown size={18} className="hero__cue-arrow" aria-hidden="true" />
          </button>
        </motion.div>

        <motion.div
          className="hero__badges"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55, ease }}
        >
          {taglines.map((text, i) => (
            <span
              key={text}
              className="chip hero__badge"
              style={{
                '--chip-bg': 'transparent',
                '--chip-fg': 'var(--ink-2)',
                '--tick': tickTones[i % tickTones.length],
              }}
            >
              <Check size={12} />
              {text}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
