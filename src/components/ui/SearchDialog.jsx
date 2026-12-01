import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from './Icons';

/**
 * Site search.
 *
 * A native <dialog>, not a div pretending to be one. showModal() gives the
 * focus trap, the Esc key, the inert background and the ::backdrop for
 * nothing — all the parts people usually reimplement badly.
 *
 * The index is 24KB of JSON built from the real pages by
 * scripts/gen-search.mjs, and it is pulled in by dynamic import the first
 * time somebody opens this. Nobody pays for search who does not use it.
 *
 * The matching is deliberately plain: every word you type has to appear
 * somewhere in the entry, and a hit in the title outranks one in the body.
 * No fuzzy matching — on a site of 251 headings, fuzzy mostly means wrong.
 */
const score = (entry, words) => {
  const title = entry.t.toLowerCase();
  const body = entry.b.toLowerCase();
  const page = entry.pg.toLowerCase();
  let total = 0;
  for (const w of words) {
    if (title.startsWith(w)) total += 10;
    else if (title.includes(w)) total += 6;
    else if (page.includes(w)) total += 3;
    else if (body.includes(w)) total += 2;
    else return 0; // every word must land somewhere
  }
  return total;
};

const SearchDialog = () => {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const [index, setIndex] = useState(null);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    if (index) return;
    const mod = await import('../../searchIndex.json');
    setIndex(mod.default);
  }, [index]);

  const show = useCallback(() => {
    load();
    setOpen(true);
    dialogRef.current?.showModal();
    // The dialog has to be open before the input can take focus.
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [load]);

  const hide = useCallback(() => {
    setOpen(false);
    setQ('');
    setActive(0);
    dialogRef.current?.close();
  }, []);

  // "/" the way every search box on the web answers to it, and Ctrl/Cmd+K
  // the way every command palette does. Neither fires while you are typing
  // in something else.
  useEffect(() => {
    const onKey = (e) => {
      const el = document.activeElement;
      const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
      if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [show]);

  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = !index || !words.length
    ? []
    : index
        .map((e) => ({ e, s: score(e, words) }))
        .filter((r) => r.s > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, 12)
        .map((r) => r.e);

  const go = useCallback(
    (entry) => {
      hide();
      navigate(entry.p + (entry.h || ''));
    },
    [hide, navigate],
  );

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      go(results[active]);
    }
  };

  return (
    <>
      <button type="button" className="searchbtn" onClick={show} aria-label="Search the site">
        <Search size={16} aria-hidden="true" />
        <span className="searchbtn__hint" aria-hidden="true">Search</span>
      </button>

      <dialog
        ref={dialogRef}
        className="sdlg"
        onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === dialogRef.current) hide(); }}
        aria-label="Search the site"
      >
        <div className="sdlg__inner">
          <div className="sdlg__field">
            <Search size={18} aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              className="sdlg__input"
              placeholder="Search the site…"
              aria-label="Search the site"
              value={q}
              onChange={(e) => { setQ(e.target.value); setActive(0); }}
              onKeyDown={onKeyDown}
              autoComplete="off"
            />
            <button type="button" className="sdlg__close" onClick={hide}>Close</button>
          </div>

          {/* aria-live so a screen reader hears the count change rather than
              being left to guess whether anything happened. */}
          <p className="sdlg__count" role="status" aria-live="polite">
            {!open || !words.length
              ? 'Type to search across every page.'
              : results.length === 0
                ? `Nothing matches “${q.trim()}”.`
                : `${results.length} result${results.length === 1 ? '' : 's'}`}
          </p>

          {results.length > 0 && (
            <ul className="sdlg__list">
              {results.map((entry, i) => (
                <li key={`${entry.p}${entry.h}${entry.t}`}>
                  <button
                    type="button"
                    className={`sdlg__hit${i === active ? ' is-active' : ''}`}
                    onClick={() => go(entry)}
                    onMouseEnter={() => setActive(i)}
                  >
                    <span className="sdlg__hit-t">{entry.t}</span>
                    {entry.b && <span className="sdlg__hit-b">{entry.b}</span>}
                    <span className="sdlg__hit-p">{entry.pg}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </dialog>
    </>
  );
};

export default SearchDialog;
