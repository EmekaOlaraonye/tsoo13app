import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { Sun, Moon, Monitor } from './Icons';

export const THEME_KEY = 'tsoo13-theme';

/**
 * Light / Dark / System.
 *
 * Light is the default, and it is the absence of a choice: no data-theme
 * attribute at all. Dark and System each write the attribute, and the
 * stylesheet does the rest — the media query fires only for
 * [data-theme='system'].
 *
 * Light rather than System as the default is deliberate. Light is the
 * site's design, a white canvas with brand-colour moments, and a first
 * visit should show it to everybody — including the many people whose phone
 * turns itself dark at sunset without them having asked any website for it.
 * Dark is there for whoever wants it; it is just not assumed.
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
    return v === 'dark' || v === 'system' ? v : 'light';
  } catch {
    // Private windows and blocked storage both throw. Light is the right
    // fallback for the same reason it is the default.
    return 'light';
  }
};

let current = typeof document === 'undefined' ? 'light' : read();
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
    if (value === 'light') localStorage.removeItem(THEME_KEY);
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
  const theme = useSyncExternalStore(subscribe, () => current, () => 'light');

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
