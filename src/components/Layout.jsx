import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';
import RipenRail from './ui/RipenRail';
import ToTop from './ui/ToTop';
import Ambience from './ui/Ambience';

/**
 * Holds the page's height while a route chunk is in flight, so the footer
 * does not jump up and then back down on the first visit to a page.
 */
const RouteFallback = () => (
  <div style={{ minHeight: '70vh' }} aria-busy="true" aria-live="polite">
    <span className="sr-only">Loading…</span>
  </div>
);

/**
 * Every page shared one title, so three open tabs were indistinguishable
 * and so was the browser history. The page name leads, because that is the
 * part a truncated tab actually shows.
 */
const TITLES = {
  '/': 'TSOO...13 — Farming. Creating. Growing.',
  '/grows': 'How It Grows — TSOO...13',
  '/journey': 'The Journey — TSOO...13',
  '/follow': 'Follow Us — TSOO...13',
  '/goods': 'The Goods — TSOO...13',
  '/team': 'The Team — TSOO...13',
  '/news': 'The News — TSOO...13',
  '/gallery': 'Gallery — TSOO...13',
  '/contact-us': 'Contact Us — TSOO...13',
  '/sitemap': 'Site map — TSOO...13',
};

const Layout = () => {
  const { pathname, hash } = useLocation();
  // Every page arrival travelled 12px up the screen, including for people who
  // have asked the operating system for no motion. The fade stays — it is the
  // part that says "new page" — and the travel goes.
  const reduced = useReducedMotion();

  useEffect(() => {
    const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    document.title = TITLES[clean] || 'Page not found — TSOO...13';
  }, [pathname]);

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }

    // The target section mounts with this same navigation, so it isn't in the
    // DOM on the first paint. Since the routes are code-split it may also be
    // waiting on a chunk, which a single frame does not cover — so keep
    // looking for it for a short while, then give up rather than hang.
    const id = hash.slice(1);
    const deadline = performance.now() + 2000;
    let raf = 0;

    const look = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (performance.now() < deadline) raf = requestAnimationFrame(look);
    };

    raf = requestAnimationFrame(look);
    return () => cancelAnimationFrame(raf);
  }, [pathname, hash]);

  return (
    <>
      {/* First stop for anyone on a keyboard: hidden until focused. */}
      <a href="#main" className="skip">Skip to the content</a>
      <Navbar />
      {/* Sits on the nav's bottom edge and fills green-to-red as you read.
          Outside <main> on purpose: it belongs to the window, not the page,
          and it must not be replaced when the route changes under it. */}
      <RipenRail />
      <motion.main
        id="main"
        key={pathname}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduced ? { duration: 0.2 } : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </motion.main>
      <Footer />
      <ToTop />
      {/* Renders nothing until siteConfig.AMBIENCE.src points at a file. */}
      <Ambience />
    </>
  );
};

export default Layout;
