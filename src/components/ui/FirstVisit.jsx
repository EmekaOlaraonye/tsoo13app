import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const KEY = 'tsoo13-seen';

/**
 * One cue, once, for somebody who has never been here before.
 *
 * The brief was "onboarding cues on first visit", and the restraint is the
 * point: most people arriving at this site are looking for tomatoes, a
 * phone number or a photograph of the farm, and a tour that stands between
 * them and those things is a tax on everybody to help nobody. So this is a
 * single card in the corner that says where to start, mentions the one
 * shortcut worth knowing, and then gets out of the way for good.
 *
 * It leaves on any of: the close button, Escape, fourteen seconds, or the
 * reader scrolling a screen and a half — which means they have already
 * started and no longer need telling how. Whichever happens first writes
 * the key, so it is genuinely once and not once per visit.
 *
 * It is not a dialog. It takes no focus, traps none, and covers nothing
 * interactive: role="status" lets a screen reader hear it in passing
 * without the page being interrupted to deal with it.
 */

const seen = () => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    // Blocked storage means it cannot be remembered, and something that
    // cannot be remembered must not be shown — it would greet the same
    // reader on every page. Treat it as already seen.
    return true;
  }
};

const remember = () => {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    /* nothing to do; it was never going to be shown again this session */
  }
};

const FirstVisit = () => {
  const [state, setState] = useState('hidden'); // hidden | in | out
  const { pathname } = useLocation();
  const timers = useRef([]);

  const dismiss = useCallback(() => {
    remember();
    setState((s) => (s === 'in' ? 'out' : 'hidden'));
  }, []);

  useEffect(() => {
    // Already seen, or they landed on the very page it would send them to.
    if (seen() || pathname === '/grows') return undefined;

    const show = window.setTimeout(() => setState('in'), 1400);
    const give = window.setTimeout(dismiss, 14000 + 1400);
    timers.current = [show, give];

    // A screen and a half down the page, they are reading, not orienting.
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 1.5) dismiss();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);

    return () => {
      timers.current.forEach(window.clearTimeout);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, [pathname, dismiss]);

  if (state === 'hidden') return null;

  // A div, not an <aside>: <aside> already carries role="complementary",
  // and role="status" is not an allowed swap for it.
  return (
    <div
      className={`fv${state === 'out' ? ' is-out' : ''}`}
      role="status"
      aria-live="polite"
      onAnimationEnd={state === 'out' ? () => setState('hidden') : undefined}
    >
      <p className="fv__eyebrow">
        <span className="fv__dot" aria-hidden="true" />
        First time here
      </p>

      <p className="fv__body">
        Start with <Link to="/grows" className="fv__link" onClick={dismiss}>How it grows</Link> — it
        is the short version of the whole farm.
      </p>

      {/* No keyboard, no shortcut worth mentioning. Hidden on touch by CSS
          rather than by sniffing the device. */}
      <p className="fv__tip">
        Press <kbd>/</kbd> anywhere to search
      </p>

      <button type="button" className="fv__x" onClick={dismiss} aria-label="Dismiss this tip">
        <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
          <path
            d="M1.5 1.5l11 11M12.5 1.5l-11 11"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </button>
    </div>
  );
};

export default FirstVisit;
