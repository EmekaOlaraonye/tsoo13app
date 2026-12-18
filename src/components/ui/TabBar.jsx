import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Home, Sprout, Bag, Chat, Grid, Close, ChevronDown } from './Icons';
import ThemeToggle from './ThemeToggle';
import AmbienceRow from './AmbienceRow';
import { PAGES } from '../../siteMapData';

/**
 * The phone navigation.
 *
 * A hamburger in the top-right corner is the furthest point on a phone from
 * where a thumb rests, and it hides every destination behind a tap that
 * tells you nothing. This is the pattern every app on the same phone uses
 * instead: four destinations always on screen, always in the same place,
 * always within reach, and the rest one tap away behind More.
 *
 * Which four is Setho's call — Home, Growing, Goods, Contact. Growing
 * because it is already what the site tells a first-time visitor to read
 * first; Goods because it is the product; Contact because it is the one
 * that makes the farm money, and on a phone it is also the one where the
 * number is tappable.
 *
 * The colours are not chosen here. Every page already owns one in
 * siteMapData, used by the site map, the 404 and the desktop bar, and a tab
 * lights up in its page's own colour. The four happen to be four different
 * colours, which is luck rather than design, but it means the bar reads at
 * a glance even before the labels do.
 */
const TABS = [
  { to: '/', label: 'Home', Icon: Home, tint: 'var(--c-yellow-text)' },
  { to: '/grows', label: 'Growing', Icon: Sprout, tint: 'var(--c-green-text)' },
  { to: '/goods', label: 'Goods', Icon: Bag, tint: 'var(--c-red-text)' },
  { to: '/contact-us', label: 'Contact', Icon: Chat, tint: 'var(--c-lime-text)' },
];

const TAB_PATHS = new Set(TABS.map((t) => t.to));

/**
 * Whatever the bar does not show, in the order the site map gives — so
 * adding a page to siteMapData puts it in the sheet without anyone having
 * to remember this file exists. Site map is appended by hand because it is
 * not a page about the farm, it is a page about the site.
 */
const MORE = [
  ...PAGES.filter((p) => !TAB_PATHS.has(p.to)),
  { to: '/sitemap', label: 'Site map', desc: 'Every page and section, in one list.', dot: 'var(--c-green-lt)' },
];

const MORE_PATHS = new Set(MORE.map((p) => p.to));

const TabBar = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const moreRef = useRef(null);
  const panelRef = useRef(null);

  // More is "on" when you are reading one of the pages behind it, so the bar
  // never claims you are nowhere.
  const moreActive = MORE_PATHS.has(pathname);

  useEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    const close = () => setOpen(false);
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    // The phone's own back gesture, while the sheet is up. Tapping a link
    // closes it directly; this is the other way out of the page behind it,
    // and without it the sheet outlives the page it was opened from.
    window.addEventListener('popstate', close);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('popstate', close);
    };
  }, [open]);

  // Focus into the sheet on open, and back to the button that opened it on
  // close — but only if focus is still inside the sheet, so closing by
  // scrolling or tapping the page does not yank the page back up here.
  useEffect(() => {
    if (open) {
      panelRef.current?.focus();
      return;
    }
    if (panelRef.current?.contains(document.activeElement)) moreRef.current?.focus();
  }, [open]);

  /**
   * Tapping the tab you are already on sends you to the top of it. Every
   * app on the phone does this, and without it the active tab is the one
   * control on screen that does nothing when pressed.
   */
  const onTabClick = (to) => (e) => {
    if (pathname !== to) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const sheetMotion = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.15 } }
    : {
        initial: { y: '100%' },
        animate: { y: 0 },
        exit: { y: '100%' },
        transition: { type: 'spring', stiffness: 420, damping: 38, mass: 0.8 },
      };

  return (
    <>
      <nav className="tabbar" aria-label="Main">
        <ul className="tabbar__list">
          {TABS.map(({ to, label, Icon, tint }) => (
            <li key={to} className="tabbar__cell">
              <NavLink
                to={to}
                end={to === '/'}
                onClick={onTabClick(to)}
                style={{ '--tint': tint }}
                className={({ isActive }) => `tab${isActive ? ' is-active' : ''}`}
              >
                <span className="tab__ico"><Icon size={21} /></span>
                <span className="tab__label">{label}</span>
              </NavLink>
            </li>
          ))}

          <li className="tabbar__cell">
            <button
              ref={moreRef}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-haspopup="dialog"
              style={{ '--tint': 'var(--c-red-text)' }}
              className={`tab${open || moreActive ? ' is-active' : ''}`}
            >
              <span className="tab__ico"><Grid size={21} /></span>
              <span className="tab__label">More</span>
            </button>
          </li>
        </ul>
      </nav>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              className="msheet__scrim"
              aria-label="Close the menu"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />

            <motion.div
              ref={panelRef}
              className="msheet"
              role="dialog"
              aria-modal="true"
              aria-label="More pages"
              tabIndex={-1}
              {...sheetMotion}
              /* Flick it down to dismiss, the way a sheet on this phone
                 already works. Constrained to zero at the top so it cannot
                 be dragged up off its own anchor; elastic only downward. */
              drag={reduced ? false : 'y'}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.45 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 110 || info.velocity.y > 650) setOpen(false);
              }}
            >
              {/* The grab bar. Pointer-only furniture: it says "drag me",
                  and there is nothing for a screen reader to do with it. */}
              <span className="msheet__grip" aria-hidden="true" />

              <div className="msheet__head">
                <p className="eyebrow" style={{ '--eyebrow-dot': 'var(--c-yellow)' }}>More from the farm</p>
                <button type="button" className="msheet__x" onClick={() => setOpen(false)} aria-label="Close the menu">
                  <Close size={18} />
                </button>
              </div>

              {/* Labels only. These six carried their site-map sentence
                  for a while and it turned a menu into a wall of prose —
                  six rows of three lines each, filling the screen to say
                  six words. A menu's job is to list where you can go. The
                  sentences still exist where they belong, on the site map
                  and in the desktop bar's hover caption. */}
              <ul className="msheet__list">
                {MORE.map((p) => (
                  <li key={p.to}>
                    <NavLink
                      to={p.to}
                      style={{ '--dot': p.dot }}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) => `msheet__link${isActive ? ' is-active' : ''}`}
                    >
                      <span className="msheet__dot" aria-hidden="true" />
                      <span className="msheet__name">{p.label}</span>
                      <ChevronDown className="msheet__go" size={16} aria-hidden="true" />
                    </NavLink>
                  </li>
                ))}
              </ul>

              <div className="msheet__foot">
                {/* The sound control lives here on a phone rather than
                    floating over the page. Renders nothing if there is no
                    audio to play. */}
                <AmbienceRow />
                <ThemeToggle />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default TabBar;
