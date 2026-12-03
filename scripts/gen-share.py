"""Cut a 1200x630 share card for each page.

Every link to this site used to show the same picture, because the share
tags lived in one index.html that every route was served from. Now each
page carries its own, cut from a photograph that is already on that page —
so a link to the Team looks like the Team.

1200x630 is what Facebook, WhatsApp, LinkedIn and X all read. Most of the
farm's photographs are 4:3 or upright, so each one gets a focus point: the
fraction of the way down the frame that the crop should centre on, because
the middle of a photograph is usually not the subject of it.

    python scripts/gen-share.py
"""
import os

from PIL import Image

W, H = 1200, 630
OUT = 'public/share'

# route -> (source photograph, vertical focus 0.0 top .. 1.0 bottom)
CARDS = {
    'grows': ('public/farm/rows-wide.jpg', 0.50),
    # Composed down a central avenue, so the middle is right.
    'journey': ('public/farm/rows-avenue.jpg', 0.50),
    'goods': ('public/farm/bag-over-pile.jpg', 0.45),
    # Upright group shot, and the crew stand across the LOWER third of it —
    # 0.40 pointed the crop at empty sky and cut their heads off.
    'team': ('public/farm/team-thirteen-backs.jpg', 0.68),
    'news': ('public/farm/minister-tour.jpg', 0.45),
    'gallery': ('public/farm/tunnels-sunset.jpg', 0.55),
    # Was bag-in-hand, which cropped to a blank stretch of bag with the
    # logo cut in half. The crates going out says more about following the
    # farm than a close-up of plastic does.
    'follow': ('public/farm/roadside-stall.jpg', 0.45),
    'contact-us': ('public/farm/farm-gate.jpg', 0.50),
}

os.makedirs(OUT, exist_ok=True)

for name, (src, focus) in CARDS.items():
    if not os.path.exists(src):
        raise SystemExit(f'missing source: {src}')
    with Image.open(src) as im:
        im = im.convert('RGB')
        # Cover: scale so the frame is filled, then take the 1200x630 window
        # at the focus point.
        scale = max(W / im.width, H / im.height)
        size = (round(im.width * scale), round(im.height * scale))
        big = im.resize(size, Image.LANCZOS)
        left = (big.width - W) // 2
        top = round((big.height - H) * focus)
        top = max(0, min(top, big.height - H))
        big.crop((left, top, left + W, top + H)).save(
            os.path.join(OUT, name + '.jpg'), 'JPEG', quality=84, optimize=True, progressive=True
        )
    print(f'{os.path.getsize(os.path.join(OUT, name + ".jpg")) / 1024:6.0f} KB  {name}.jpg  from {os.path.basename(src)}')

print(f'\n{len(CARDS)} cards in {OUT}/ (home and sitemap reuse the existing share-card.jpg)')
