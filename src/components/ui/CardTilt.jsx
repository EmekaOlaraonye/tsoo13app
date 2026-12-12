import { useEffect } from 'react';

/**
 * Cards lean towards the pointer.
 *
 * Mounted once, in Layout. One passive pointermove listener on the document
 * finds whichever .card is under the pointer and writes two custom
 * properties on it; the transform itself lives in CSS. The alternative —
 * a listener per card — would mean around thirty of them on the News page
 * alone, all firing on every mouse move.
 *
 * Deliberately small: four degrees at the corners. A card that swings
 * fifteen degrees is a toy, and this one has a photograph of a farm on it.
 *
 * It does nothing at all on a coarse pointer, where there is no cursor to
 * lean towards, and nothing under prefers-reduced-motion. Neither of those
 * groups loses anything, because the 3D entrance in Reveal is what gives
 * the page its depth and that one runs for everybody.
 */
const MAX_DEG = 4;

const CardTilt = () => {
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || still.matches) return undefined;

    let current = null;
    let frame = 0;
    let pending = null;

    const clear = (el) => {
      if (!el) return;
      el.classList.remove('is-tilting');
      el.style.removeProperty('--tilt-x');
      el.style.removeProperty('--tilt-y');
    };

    const apply = () => {
      frame = 0;
      if (!pending) return;
      const { el, x, y } = pending;
      const r = el.getBoundingClientRect();
      // -1 .. 1 from the centre of the card.
      const px = (x - r.left) / r.width * 2 - 1;
      const py = (y - r.top) / r.height * 2 - 1;
      // rotateX is driven by vertical position and inverted: pointer near
      // the top should tip the top edge away, not towards.
      el.style.setProperty('--tilt-x', `${(-py * MAX_DEG).toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${(px * MAX_DEG).toFixed(2)}deg`);
    };

    const onMove = (e) => {
      const el = e.target instanceof Element ? e.target.closest('.card') : null;
      if (el !== current) {
        clear(current);
        current = el;
        if (el) el.classList.add('is-tilting');
      }
      if (!el) return;
      pending = { el, x: e.clientX, y: e.clientY };
      // One update a frame at most. Without this a fast mouse queues
      // hundreds of layout reads a second for no visible gain.
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const onLeave = () => {
      clear(current);
      current = null;
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    // A card can be scrolled out from under a motionless pointer, which
    // leaves it stuck mid-lean otherwise.
    window.addEventListener('scroll', onLeave, { passive: true });

    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onLeave);
      if (frame) cancelAnimationFrame(frame);
      clear(current);
    };
  }, []);

  return null;
};

export default CardTilt;
