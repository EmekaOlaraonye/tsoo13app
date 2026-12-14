import { useCallback, useEffect, useRef, useState } from 'react';
import { SpeakerOn, SpeakerOff } from './Icons';
import { AMBIENCE } from '../../siteConfig';

const ON_KEY = 'tsoo13-ambience';
const VOL_KEY = 'tsoo13-ambience-volume';
const NAMED_KEY = 'tsoo13-ambience-named';

/**
 * Ambient sound, off until somebody asks for it.
 *
 * Three things this deliberately does not do:
 *
 *  1. Autoplay. Browsers block audio that starts on its own, so it could
 *     not anyway — but it would be the wrong call even if they allowed it.
 *     Sound a reader did not ask for is the oldest bad idea on the web, and
 *     WCAG 1.4.2 requires a way to stop anything running over three
 *     seconds. This starts silent and stays silent until pressed.
 *  2. Render when there is nothing to play. AMBIENCE.src is null until a
 *     file exists, and the control also removes itself if the file 404s, so
 *     this can ship before the audio does without leaving a dead button.
 *  3. Keep playing in a tab you have left. It pauses on hide and comes back
 *     when you do — a forgotten tab quietly playing music is how people end
 *     up hunting through twenty tabs for the noise.
 *
 * The choice and the volume both persist, so somebody who wants it on does
 * not have to ask again on every page.
 *
 * It names itself once. The button carries a proper label for a screen
 * reader, but on screen it was a speaker glyph in a corner and nothing
 * else — so the one group it was failing was the people who could see it.
 * On a first visit the pill opens far enough to say what it is, and it
 * closes for good the moment that is either understood or acted on: the
 * dismiss, or pressing the control itself. Naming a thing is not the same
 * as pushing it, and this never starts the sound.
 */
const read = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v;
  } catch {
    return fallback;
  }
};

const Ambience = () => {
  const audioRef = useRef(null);
  // Counted rather than a boolean: one source failing just means the next
  // one gets tried.
  const [failed, setFailed] = useState(0);
  const broken = failed >= (AMBIENCE.sources || []).length && failed > 0;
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

  // Shown until the reader has either dismissed it or used the control.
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
  const onVolume = useCallback((e) => setVolume(Number(e.target.value) / 100), []);

  const sources = AMBIENCE.sources || [];
  if (sources.length === 0 || broken) return null;

  return (
    <div className={`amb${on ? ' is-on' : ''}${named ? '' : ' is-named'}`}>
      {/* One <source> per encoding, best first. An error on a single source
          is not a failure — the browser simply moves to the next one — so
          the control only takes itself off the page once every one of them
          has failed, which is the case where there is genuinely nothing to
          play. */}
      <audio ref={audioRef} loop preload="none">
        {sources.map((s) => (
          <source
            key={s.src}
            src={s.src}
            type={s.type}
            onError={() => setFailed((n) => n + 1)}
          />
        ))}
      </audio>
      <button
        type="button"
        className="amb__btn"
        onClick={toggle}
        aria-pressed={on}
        aria-label={on ? `Turn ${AMBIENCE.label.toLowerCase()} off` : `Turn ${AMBIENCE.label.toLowerCase()} on`}
      >
        {on ? <SpeakerOn size={16} /> : <SpeakerOff size={16} />}
      </button>

      {/* aria-hidden: the button's own label already says what this is and
          what pressing it will do, so a screen reader reading the pill
          would hear the same thing twice. This is for the eyes only. */}
      {!named && (
        <span className="amb__name" aria-hidden="true">
          {AMBIENCE.label}
          <button type="button" className="amb__x" onClick={remember} tabIndex={-1}>
            <svg width="10" height="10" viewBox="0 0 14 14" focusable="false">
              <path
                d="M1.5 1.5l11 11M12.5 1.5l-11 11"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </button>
        </span>
      )}

      {/* The slider only appears once something is playing. A volume control
          over silence is a control that does nothing. */}
      {on && (
        <label className="amb__vol">
          <span className="sr-only">{AMBIENCE.label} volume</span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={Math.round(volume * 100)}
            onChange={onVolume}
          />
        </label>
      )}
    </div>
  );
};

export default Ambience;
