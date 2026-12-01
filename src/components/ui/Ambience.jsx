import { useCallback, useEffect, useRef, useState } from 'react';
import { SpeakerOn, SpeakerOff } from './Icons';
import { AMBIENCE } from '../../siteConfig';

const ON_KEY = 'tsoo13-ambience';
const VOL_KEY = 'tsoo13-ambience-volume';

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

  const toggle = useCallback(() => setOn((v) => !v), []);
  const onVolume = useCallback((e) => setVolume(Number(e.target.value) / 100), []);

  const sources = AMBIENCE.sources || [];
  if (sources.length === 0 || broken) return null;

  return (
    <div className={`amb${on ? ' is-on' : ''}`}>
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
