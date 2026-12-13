import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import Reveal from './ui/Reveal';
import Photo from './ui/Photo';
import { ChevronDown } from './ui/Icons';
import Tip, { Keys } from './ui/Tip';

/**
 * The short version of the journey — how one tomato actually gets from the
 * ground to the person holding it. Each stage is shown with a photograph of
 * that stage happening on the farm. It is the last thing on the Goods page.
 *
 * Six stages, set by Setho: seedlings, care, harvest, pack, delivery, shelf.
 * Two went: "Greenhouse", which was really the same beat as planting out,
 * and "Selling", which said twice over what Delivery already said — so
 * Delivery took its photograph, the run into town, which is the better
 * picture of the two.
 *
 * ---------------------------------------------------------------------------
 * Why this one is a track and not a grid
 * ---------------------------------------------------------------------------
 * It was a 3 x 2 grid, which shows all six at once and says nothing about
 * their order — the wrap breaks the line, so step 04 sits under step 01 and
 * the sequence reads as a set. This is the one block on the site that is
 * genuinely a sequence along an axis, so it runs along one: a conveyor you
 * move down, which is what the farm actually has.
 *
 * It does not hijack the page scroll. The track scrolls inside itself, with
 * snap points, arrows, and a focusable region so a keyboard can drive it.
 * Vertical scrolling over the top of it still moves the page, because a
 * page that fights the scroll wheel is worse than a grid.
 */
const steps = [
  { n: '01', label: 'Seedlings', body: 'Started here and raised here — roots before anything else.', image: '/farm/goods-seedling-roots.jpg', alt: 'A seedling held in an open hand, its roots washed clean' },
  { n: '02', label: 'Care', body: 'Watered, watched and tended, day in and day out.', image: '/farm/goods-pruning.jpg', alt: 'A gloved hand working a tomato plant with secateurs' },
  { n: '03', label: 'Harvest', body: 'Picked by hand, at the moment it is ready.', image: '/farm/harvesting.jpg', alt: 'Picking in the tunnel' },
  { n: '04', label: 'Pack', body: 'Graded, bagged and stamped with the number, not a logo.', image: '/farm/goods-sealing-bag.jpg', alt: 'Hands closing a TSOO...13 bag of tomatoes' },
  { n: '05', label: 'Delivery', body: 'Loaded and driven in ourselves, the same day it is packed.', image: '/farm/goods-loading-crates.jpg', alt: 'Crates of bagged tomatoes being loaded in town' },
  // Setho: the other shelf frame in the goods folder shows the product
  // better, and it does. goods-shelf-stocked is a wide aisle shot where the
  // 13 bags are a small part of the frame, a shopper's back takes up a third
  // of it, and another brand's packaging and a price label are both legible.
  // This one is rows of 13 bags filling the frame with the number readable
  // on them, and it names no shop.
  { n: '06', label: 'Shelf', body: 'Faced up under the number, where someone reaches for it.', image: '/farm/goods-shelf-chiller.jpg', alt: 'Rows of TSOO...13 bags faced up in a chilled display, the number showing on each' },
];

const ProcessFlow = () => {
  const trackRef = useRef(null);
  const reduced = useReducedMotion();
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  // The arrows disable themselves at each end rather than sitting there
  // looking live and doing nothing.
  const readEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 2);
    setAtEnd(el.scrollLeft >= el.scrollWidth - el.clientWidth - 2);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    readEdges();
    el.addEventListener('scroll', readEdges, { passive: true });
    window.addEventListener('resize', readEdges);
    return () => {
      el.removeEventListener('scroll', readEdges);
      window.removeEventListener('resize', readEdges);
    };
  }, [readEdges]);

  // One card plus its gap per press, so the snap points line up rather than
  // landing the track between two cards.
  const nudge = useCallback(
    (dir) => {
      const el = trackRef.current;
      if (!el) return;
      const card = el.querySelector('.flow__item');
      const step = card ? card.getBoundingClientRect().width + 20 : el.clientWidth * 0.8;
      el.scrollBy({ left: dir * step, behavior: reduced ? 'auto' : 'smooth' });
    },
    [reduced],
  );

  const back = useCallback(() => nudge(-1), [nudge]);
  const next = useCallback(() => nudge(1), [nudge]);

  return (
    <div className="flow">
      <Reveal>
        <p className="eyebrow" style={{ '--eyebrow-dot': 'var(--c-red)', marginBottom: '1rem' }}>
          Start to finish
        </p>
        <h2 className="display display--md" style={{ color: 'var(--c-green-text)', marginBottom: '0.5rem' }}>
          How one tomato<br />gets to you.
        </h2>
      </Reveal>

      {/* The track is a scroll region with snap points as well as a pair
          of arrows, and nothing on screen says so. */}
      <Tip id="flow-scroll" accent="var(--c-red)">
        The row scrolls — drag it, or use the arrows.
        <Keys> With it focused, the arrow keys move it too.</Keys>
      </Tip>

      <div className="flow__head">
        {/* Ripens green to red as you move down the line, which is what the
            line itself does. Driven by the track's own scroll position in
            CSS — no listener, nothing on the main thread. */}
        <div className="flow__rail" aria-hidden="true">
          <span className="flow__rail-fill" />
        </div>
        <div className="flow__arrows">
          <button type="button" className="flow__arrow" onClick={back} disabled={atStart} aria-label="Earlier stages">
            {/* The site's Arrow is a diagonal ↗, so turning it round gives a
                ↙ — which points at the floor, not at the previous card. A
                chevron on its side is the shape this control means. */}
            <ChevronDown size={18} style={{ transform: 'rotate(90deg)' }} />
          </button>
          <button type="button" className="flow__arrow" onClick={next} disabled={atEnd} aria-label="Later stages">
            <ChevronDown size={18} style={{ transform: 'rotate(-90deg)' }} />
          </button>
        </div>
      </div>

      {/* tabIndex makes the scroll region reachable, so a keyboard can move
          it with the arrow keys. A scrollable region that only a mouse can
          reach is a scrollable region half the people cannot use. */}
      <ol
        className="flow__track"
        ref={trackRef}
        tabIndex={0}
        aria-label="The six stages, in order from seedling to shelf"
      >
        {steps.map((step) => (
          <li className="flow__item" key={step.n}>
            <div className="flow__media">
              <Photo src={step.image} alt={step.alt} />
              <span className="flow__num">{step.n}</span>
            </div>
            <p className="flow__label">{step.label}</p>
            <p className="body-sm">{step.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default ProcessFlow;
