import { useCallback, useState } from 'react';

const KEY = 'tsoo13-tips';

/**
 * A one-line hint that sits in the page, beside the thing it is about.
 *
 * These exist because several controls on this site work in ways you
 * cannot see: the gallery answers the arrow keys, the conveyor on Goods
 * scrolls as well as steps, every stop on the Journey opens. None of that
 * announces itself, and a reader who never discovers it just gets less of
 * the site than it has.
 *
 * Deliberately inline rather than floating. The first-visit card can be a
 * card in the corner because there is exactly one of it, once, ever. Six
 * of those — one per page, arriving over the content — would be nagging,
 * and they would stack with the to-top button and the sound control. In
 * the flow they sit next to what they describe, they cannot cover
 * anything, and they take their space honestly.
 *
 * Each one is remembered by its own id, so dismissing the gallery's tip
 * does not take away the one on Goods, and the tip for a page you have
 * not reached yet still greets you when you get there.
 */

const read = () => {
  try {
    return new Set((localStorage.getItem(KEY) || '').split(',').filter(Boolean));
  } catch {
    return new Set();
  }
};

const write = (id) => {
  try {
    const all = read();
    all.add(id);
    localStorage.setItem(KEY, [...all].join(','));
  } catch {
    // Storage is blocked. The tip still goes away for this visit, which is
    // the whole of what dismissing has to do for something sitting in the
    // page rather than over it.
  }
};

/**
 * `keysOnly` is for a tip whose whole content is a keyboard instruction.
 * Hiding just the keys would leave an empty bar on a phone, so the bar
 * goes too — by media query, not by guessing at the device.
 */
const Tip = ({ id, accent = 'var(--c-green-lt)', keysOnly = false, children }) => {
  const [gone, setGone] = useState(() => read().has(id));

  const dismiss = useCallback(() => {
    write(id);
    setGone(true);
  }, [id]);

  if (gone) return null;

  return (
    <p className={`tip${keysOnly ? ' tip--keys' : ''}`} style={{ '--tip-accent': accent }}>
      <span className="tip__dot" aria-hidden="true" />
      <span className="tip__text">{children}</span>
      <button type="button" className="tip__x" onClick={dismiss} aria-label="Dismiss this tip">
        <svg width="11" height="11" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
          <path
            d="M1.5 1.5l11 11M12.5 1.5l-11 11"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </button>
    </p>
  );
};

/**
 * Wraps the half of a tip that only means something to somebody holding a
 * keyboard. Hidden by CSS on touch rather than by sniffing the device, so
 * the same sentence serves both and neither reads an instruction it cannot
 * follow.
 */
export const Keys = ({ children }) => <span className="tip__keys">{children}</span>;

export default Tip;
