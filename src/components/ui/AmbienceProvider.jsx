import { useCallback, useEffect, useRef, useState } from 'react';
import { AMBIENCE } from '../../siteConfig';
import { AmbienceContext } from './ambienceContext';

const ON_KEY = 'tsoo13-ambience';
const VOL_KEY = 'tsoo13-ambience-volume';
const NAMED_KEY = 'tsoo13-ambience-named';

/**
 * The sound itself, and everything that knows whether it is playing.
 *
 * This used to live in the control. It was pulled out because the control
 * is now in two places — a pill in the corner on a wide screen, a row in
 * the More sheet on a phone — and two controls must not mean two audio
 * elements playing the same loop over each other. There is one <audio>
 * here, one piece of state, and the controls are just views on it.
 *
 * What it deliberately does not do, unchanged from before:
 *
 *  1. Autoplay. Browsers block audio that starts on its own, so it could
 *     not anyway — but it would be the wrong call even if they allowed it.
 *     Sound a reader did not ask for is the oldest bad idea on the web, and
 *     WCAG 1.4.2 requires a way to stop anything running over three
 *     seconds. This starts silent and stays silent until pressed.
 *  2. Render when there is nothing to play. AMBIENCE.src is null until a
 *     file exists, and `available` also goes false if every source 404s,
 *     so this can ship before the audio does without leaving a dead button.
 *  3. Keep playing in a tab you have left. It pauses on hide and comes back
 *     when you do — a forgotten tab quietly playing music is how people end
 *     up hunting through twenty tabs for the noise.
 *
 * The choice and the volume both persist, so somebody who wants it on does
 * not have to ask again on every page.
 */
const read = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v;
  } catch {
    return fallback;
  }
};

const AmbienceProvider = ({ children }) => {
  const audioRef = useRef(null);
  // Counted rather than a boolean: one source failing just means the next
  // one gets tried.
  const [failed, setFailed] = useState(0);
  const sources = AMBIENCE.sources || [];
  const broken = failed >= sources.length && failed > 0;
  const available = sources.length > 0 && !broken;

  const [on, setOn] = useState(() => read(ON_KEY, '0') === '1');
  const [volume, setVolume] = useState(() => {
    const v = Number(read(VOL_KEY, String(AMBIENCE.defaultVolume)));
    return Number.isFinite(v) ? Math.min(Math.max(v, 0), 1) : AMBIENCE.defaultVolume;
  });

  // Keep the element in step with the state, and treat a rejected play() as
  // "not playing" rather than leaving the button lit over silence.
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = volume;
    if (on) {
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => setOn(false));
    } else {
      el.pause();
    }
  }, [on, volume]);

  useEffect(() => {
    try {
      localStorage.setItem(ON_KEY, on ? '1' : '0');
      localStorage.setItem(VOL_KEY, String(volume));
    } catch {
      // The choice still holds for this page.
    }
  }, [on, volume]);

  useEffect(() => {
    const onVisibility = () => {
      const el = audioRef.current;
      if (!el) return;
      if (document.hidden) el.pause();
      else if (on) el.play().catch(() => {});
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [on]);

  // Whether the corner pill has already said what it is. Only the pill uses
  // it; the sheet row is labelled in words by construction.
  const [named, setNamed] = useState(() => read(NAMED_KEY, null) === '1');

  const remember = useCallback(() => {
    setNamed(true);
    try {
      localStorage.setItem(NAMED_KEY, '1');
    } catch {
      // Blocked storage: it stays gone for this visit, which is enough for
      // something sitting in a corner rather than over the page.
    }
  }, []);

  const toggle = useCallback(() => {
    remember();
    setOn((v) => !v);
  }, [remember]);

  const setVolumePct = useCallback((pct) => setVolume(Math.min(Math.max(pct / 100, 0), 1)), []);

  return (
    <AmbienceContext.Provider
      value={{ available, on, toggle, volume, setVolumePct, named, remember, label: AMBIENCE.label }}
    >
      {/* One <source> per encoding, best first. An error on a single source
          is not a failure — the browser simply moves to the next one — so
          `available` only goes false once every one of them has failed,
          which is the case where there is genuinely nothing to play. */}
      {sources.length > 0 && (
        <audio ref={audioRef} loop preload="none">
          {sources.map((s) => (
            <source key={s.src} src={s.src} type={s.type} onError={() => setFailed((n) => n + 1)} />
          ))}
        </audio>
      )}
      {children}
    </AmbienceContext.Provider>
  );
};

export default AmbienceProvider;
