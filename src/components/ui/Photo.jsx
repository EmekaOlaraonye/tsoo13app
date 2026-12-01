import { useEffect, useRef, useState } from 'react';
import { photoMeta } from '../../photoData';

/**
 * A photograph from public/farm, with the slow-connection case handled.
 *
 * Two things a bare <img> doesn't do here:
 *
 *  1. Blur-up. A 20px version of the same picture is inlined as a data URI
 *     and painted as the element's own background, so the frame carries the
 *     right colour and rough composition from the first paint instead of
 *     sitting white. Scaling 20px across a 300px box blurs it for free — no
 *     filter needed. The background is dropped once the real file lands.
 *
 *  2. Reserved space. The intrinsic width/height go on the element, so the
 *     browser can size the box before the bytes arrive and the page stops
 *     reflowing as each photo appears. CSS still controls the rendered size;
 *     these attributes only establish the ratio.
 *
 * Anything not in the manifest degrades to a plain lazy <img>.
 */
/**
 * The default `sizes`. Most photographs on this site sit in a grid cell:
 * nearly full width on a phone, about half on a tablet, about a third on a
 * desktop. Anything that is actually full-bleed — the hero, the bands —
 * passes sizes="100vw" and gets the big file where it needs it.
 *
 * Worth being concrete about what this buys. A phone at 390px asks for
 * roughly 92vw at 2x, which is about 718px, so it takes the 800 and
 * downloads 40% of the bytes. A desktop at 1280 asks for about a third of
 * the width, 410px, and also takes the 800. The same desktop on a retina
 * screen asks for 820px and takes the original, which is right.
 */
const DEFAULT_SIZES = '(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 32vw';

const Photo = ({ src, alt = '', className, style, eager = false, sizes = DEFAULT_SIZES, ...rest }) => {
  const meta = photoMeta(src);

  // scripts/gen-small.py writes <name>-800.jpg beside every photograph over
  // 840px on its long edge. The manifest knows the original's width, so the
  // srcset can be built without a second lookup.
  const small =
    meta && meta.w && Math.max(meta.w, meta.h) > 840 && src.endsWith('.jpg')
      ? `${src.slice(0, -4)}-800.jpg`
      : null;
  const ref = useRef(null);
  const [loaded, setLoaded] = useState(false);

  // A cached image can finish before React attaches onLoad, which would leave
  // the placeholder up for good — so check the element's own state on mount.
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true);
  }, []);

  const placeholder =
    meta && !loaded
      ? {
          backgroundImage: `url("${meta.lqip}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
      : null;

  return (
    <img
      ref={ref}
      src={src}
      srcSet={small ? `${small} 800w, ${src} ${meta.w}w` : undefined}
      sizes={small ? sizes : undefined}
      alt={alt}
      width={meta?.w}
      height={meta?.h}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
      className={className}
      style={{ ...placeholder, ...style }}
      {...rest}
    />
  );
};

export default Photo;
