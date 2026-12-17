import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Arrow } from './ui/Icons';
import ThemeToggle from './ui/ThemeToggle';
import SearchDialog from './ui/SearchDialog';
import { PAGES } from '../siteMapData';
import logoMark from '../assets/13icon.webp';
import dotsThirteen from '../assets/13nb-cropped.webp';

const links = [
  { label: 'Growing', to: '/grows', dot: 'var(--c-green-lt)' },
  { label: 'Journey', to: '/journey', dot: 'var(--c-lime)' },
  { label: 'Goods', to: '/goods', dot: 'var(--c-red)' },
  { label: 'Team', to: '/team', dot: 'var(--c-yellow)' },
  // News before Gallery, on Setho's call. The bar and the "Dive deeper"
  // grid read from the same order, so changing it here and in routeLabels
  // moves both together.
  { label: 'News', to: '/news', dot: 'var(--c-green-lt)' },
  { label: 'Gallery', to: '/gallery', dot: 'var(--c-red)' },
];

/**
 * The one-line description of every page, keyed by its path — the same
 * sentences the site map and the 404 already show, not a second set
 * written for the bar. Hovering a link says what is behind it before you
 * spend a click finding out, which is the whole of what a nav can do for
 * somebody who does not already know the site.
 */
const DESCRIPTIONS = Object.fromEntries(PAGES.map((p) => [p.to, p.desc]));

/**
 * The top-left wordmark. The homepage gets the "...13" mark since the full
 * hero logo is already below it; every other page gets the small sun icon
 * instead, since there's nothing else on screen carrying the brand.
 */
export const Wordmark = ({ isHome = false }) =>
  isHome ? (
    <img src={dotsThirteen} alt="TSOO...13" className="nav__mark nav__mark--img nav__mark--img-13" />
  ) : (
    <img src={logoMark} alt="TSOO...13" className="nav__mark nav__mark--img" />
  );

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  // Already home: Link won't remount the page, so Layout's scroll-to-top
  // effect never fires. Glide there ourselves instead.
  const handleHomeClick = (e) => {
    if (pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // The caption keeps its last text while it fades out, so the words do
  // not vanish a frame before the panel does.
  const [peek, setPeek] = useState({ desc: '', x: 0, dot: 'var(--c-red)', on: false });

  const showPeek = (link) => (e) => {
    const bar = e.currentTarget.closest('.nav');
    if (!bar) return;
    const a = e.currentTarget.getBoundingClientRect();
    const n = bar.getBoundingClientRect();
    setPeek({
      desc: DESCRIPTIONS[link.to] || '',
      x: Math.round(a.left - n.left),
      dot: link.dot,
      on: true,
    });
  };

  const hidePeek = () => setPeek((p) => (p.on ? { ...p, on: false } : p));

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header className={`nav ${scrolled ? 'nav--solid' : ''}`}>
        <div className="nav__inner">
          {/* On an inner page the mark is the only way back, and nothing
              says so — it reads as decoration in the corner. Away from home it
              gets a slow glow and, on hover or focus, the word itself. On the
              homepage it stays quiet: you are already there. */}
          <Link
            to="/"
            aria-label={isHome ? 'TSOO...13 — back to the top' : 'TSOO...13 — back to the home page'}
            onClick={handleHomeClick}
            className={`nav__home${isHome ? '' : ' nav__home--cta'}`}
          >
            <Wordmark isHome={isHome} />
            {!isHome && <span className="nav__home-hint" aria-hidden="true">Home</span>}
          </Link>

          <nav className="nav__links" aria-label="Main" onMouseLeave={hidePeek} onBlur={hidePeek}>
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                /* Its own colour, so the mark under "Goods" is the red the
                   Goods page uses and the one under "Growing" is green.
                   Every link used to underline in the same lime. */
                style={{ '--dot': link.dot }}
                className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}
                onMouseEnter={showPeek(link)}
                onFocus={showPeek(link)}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Search shows on a phone too, now that the burger is gone and
              the top bar is otherwise just the wordmark. It is the one action
              that belongs in a title bar rather than in the tab bar below.
              The theme control stays desktop-only; it lives in More. */}
          <SearchDialog />
          <div className="nav__theme"><ThemeToggle /></div>

          {/* Contact has no entry in the link row, so without this the
              header says nothing about where you are on that page. */}
          <Link
            to="/contact-us"
            className={`btn btn--red nav__cta${pathname === '/contact-us' ? ' is-here' : ''}`}
            aria-current={pathname === '/contact-us' ? 'page' : undefined}
          >
            {pathname === '/contact-us'
              ? 'You’re here'
              : <>Get in touch <Arrow size={15} /></>}
          </Link>
        </div>

        {/* aria-hidden: it repeats, in other words, where the link already
            says it is going. A screen reader has the link text and does not
            need the caption read at it twice. Keyboard focus still shows
            it, because somebody tabbing the bar benefits from it as much as
            somebody pointing at it. */}
        <div
          className={`nav__peek${peek.on ? ' is-on' : ''}`}
          style={{ '--peek-x': `${peek.x}px`, '--peek-dot': peek.dot }}
          aria-hidden="true"
        >
          <span className="nav__peek-in">{peek.desc}</span>
        </div>

        {scrolled && (
          <motion.div className="nav__progress" style={{ scaleX: progress }} />
        )}
      </header>

    </>
  );
};

export default Navbar;
