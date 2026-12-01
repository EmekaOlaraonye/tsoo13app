"""Second, smaller copy of every photograph, for the slots that are small.

The site was serving one file per photograph, around 1400px on the long
edge, into every slot that asked for it — including a card drawn at 380px
and a phone screen 390px wide. A phone was downloading four times the
pixels it could show.

This writes <name>-800.jpg beside each original. Photo.jsx offers both in a
srcset and the browser picks; the original is still there for the lightbox
and the full-bleed bands, which genuinely want it.

Re-run after adding photographs. Existing derivatives are skipped unless
--force is passed, so it is cheap to run again.

    python scripts/gen-small.py [--force]
"""
import glob
import os
import sys

from PIL import Image

EDGE = 800
FORCE = '--force' in sys.argv
SRC = 'public/farm'

made = skipped = 0
before = after = 0

for path in sorted(glob.glob(os.path.join(SRC, '*.jpg'))):
    if path.endswith(f'-{EDGE}.jpg'):
        continue
    out = path[:-4] + f'-{EDGE}.jpg'
    if os.path.exists(out) and not FORCE:
        skipped += 1
        continue
    with Image.open(path) as im:
        # Anything already at or under the target is left alone — a second
        # copy of the same size is pure waste.
        if max(im.size) <= EDGE + 40:
            skipped += 1
            continue
        scale = EDGE / max(im.size)
        size = (round(im.width * scale), round(im.height * scale))
        im.convert('RGB').resize(size, Image.LANCZOS).save(
            out, 'JPEG', quality=80, optimize=True, progressive=True
        )
    before += os.path.getsize(path)
    after += os.path.getsize(out)
    made += 1

print(f'{made} derivatives written, {skipped} skipped')
if made:
    print(f'originals {before / 1024 / 1024:.1f} MB -> small {after / 1024 / 1024:.1f} MB '
          f'({100 * after / before:.0f}% of the weight for the slots that fit them)')
