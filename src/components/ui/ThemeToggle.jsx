import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { Sun, Moon, Monitor } from './Icons';

export const THEME_KEY = 'tsoo13-theme';

/**
 * Light / Dark / System.
 *
 * System is the default, and it is the absence of a choice: nothing in
 * storage means follow the machine. Light and Dark each write the key, so
 * what is stored always means "this reader asked for something other than
 * what their device says".
 *
 * This was Light for a while, on the argument that light is the site's
 * design and a first visit should show it to everybody. Setho's call to
 * change it, and the better one: a reader whose phone has gone dark has
 * already told somebody what they want, and the site is now worth looking
 * at in either theme, which it was not when that decision was taken.
 *
 * The same read happens in a blocking script in index.html before the first
 * paint, so a reader who chose dark never gets a white flash on the way in.
 *
 * The state is module-level rather than per-component because this control
 * is mounted twice — once on the bar, once inside the mobile menu — and two
 * copies of useState meant clicking one left the other showing the wrong
 * option selected. There is one theme, so there is one piece of state.
 */
const OPTIONS = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

const read = () => {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === 'dark' || v === 'light' ? v : 'system';
  } catch {
    // Private windows and blocked storage both throw. System is the right
    // fallback for the same reason it is the default.
    return 'system';
  }
};

let current = typeof document === 'undefined' ? 'system' : read();
const listeners = new Set();

const apply = (value) => {
  const root = document.documentElement;
  if (value === 'light') root.removeAttribute('data-theme');
  else root.dataset.theme = value;

  // Keep the browser chrome in step, or the address bar stays white above a
  // dark page on a phone.
  const dark =
    value === 'dark' ||
    (value === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#14150F' : '#FFFFFF');
};

const setTheme = (value) => {
  current = value;
  try {
    if (value === 'system') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, value);
  } catch {
    // The choice still holds for this page.
  }
  apply(value);
  listeners.forEach((l) => l());
};

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const ThemeToggle = () => {
  const theme = useSyncExternalStore(subscribe, () => current, () => 'system');

  // On System, follow the operating system if it changes while the page is
  // open — otherwise the theme-color meta goes stale at sunset.
  useEffect(() => {
    if (theme !== 'system') return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => apply('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);

  const choose = useCallback((value) => () => setTheme(value), []);

  const index = OPTIONS.findIndex((o) => o.value === theme);

  return (
    <div
      className="theme"
      role="radiogroup"
      aria-label="Colour theme"
      style={{ '--i': index < 0 ? 2 : index }}
    >
      {/* The selected state is a tomato that slides, not a rectangle that
          lights up. Three icons in a pill is a control any site could have;
          the fruit is the one shape that is only ever this farm's. It uses
          the same --tomato-mask the section eyebrows do, so it is literally
          the same tomato, not a second drawing of one. */}
      <span className="theme__thumb" aria-hidden="true" />
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={theme === value}
          className={`theme__opt${theme === value ? ' is-on' : ''}`}
          onClick={choose(value)}
          title={label}
        >
          <Icon size={15} aria-hidden="true" />
          <span className="sr-only">{label}</span>
        </button>
      ))}
    </div>
  );
};

export default ThemeToggle;
