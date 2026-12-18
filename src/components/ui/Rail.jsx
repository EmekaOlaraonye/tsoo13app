import { useEffect, useRef, useState } from 'react';

/**
 * A row of cards that scrolls sideways on a phone and goes back to being
 * an ordinary grid above 720px.
 *
 * The site already had one of these before this component existed — the
 * six stages on the Goods page, which have scrolled horizontally with a
 * snap and a scroll-driven progress rail all along. This is that pattern,
 * lifted out so the other long stacks can use it rather than each growing
 * its own version.
 *
 * Why it is worth doing: twelve photographs stacked one per screen is
 * 4,300px of scrolling on the Team page, and nothing about it tells you
 * the twelve are one set. Sideways, they are one set, they take one
 * screen, and the next one peeking past the right edge says there is more
 * without any arrows or dots having to say it.
 *
 * ---- The keyboard ---------------------------------------------------
 *
 * A div that scrolls is unreachable by keyboard unless something in it
 * can take focus. Where the cards are links that is already true and the
 * container wants no tabindex of its own, because that is a dead stop in
 * front of links that work. Where the cards are photographs it is not
 * true, and without a tabindex the content is simply unreachable.
 *
 * So the tabindex is not a constant: it is applied only when this rail is
 * actually scrolling (it is not, above 720px) and actually has nothing
 * focusable inside it. Both are measured from the DOM rather than assumed
 * from a breakpoint, so a rail that stops overflowing because its content
 * shrank stops being a tab stop too.
 */
const Rail = ({ className = '', label, children, ...rest }) => {
  const ref = useRef(null);
  const [needsFocus, setNeedsFocus] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const measure = () => {
      const scrolls = el.scrollWidth - el.clientWidth > 4;
      const hasFocusable = !!el.querySelector('a[href], button, input, select, textarea, [tabindex]');
      setNeedsFocus(scrolls && !hasFocusable);
    };

    // ResizeObserver fires once as soon as it starts observing, which is
    // the first measurement — calling measure() here as well would set
    // state synchronously inside the effect and cascade a second render.
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [children]);

  return (
    <div
      ref={ref}
      className={`rail ${className}`.trim()}
      tabIndex={needsFocus ? 0 : undefined}
      role={needsFocus ? 'group' : undefined}
      aria-label={needsFocus ? label : undefined}
      {...rest}
    >
      {children}
    </div>
  );
};

export default Rail;
