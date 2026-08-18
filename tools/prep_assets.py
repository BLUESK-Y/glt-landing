"""Resize + convert the picked pitch-deck images into web assets.

Reads the raw extraction in tools/out/ and writes optimised WebP into
client/public/assets/. Each entry produces a full-size image and, where
`thumb` is set, a smaller variant used by the map hover cards.
"""
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "tools", "out")
DST = os.path.join(ROOT, "client", "public", "assets")

# source -> (output stem, max width, make a 480px thumb?)
PICKS = [
    ("p03_1.png", "hub-product", 1200, False),
    ("p03_2.png", "hub-counter", 1200, True),
    ("p06_1.png", "counter-wide", 1100, True),
    ("p05_5.jpeg", "store-welgate", 1200, True),
    ("p05_6.jpeg", "store-spring", 1200, True),
    ("p05_4.jpeg", "store-gg", 1000, True),
    ("p02_1.jpeg", "problem-wall", 1000, False),
    ("p11_3.jpeg", "workshop", 1200, False),
    ("p17_0.jpeg", "dashboard", 1400, False),
]

os.makedirs(DST, exist_ok=True)


def save(img, path, width):
    if img.width > width:
        height = round(img.height * width / img.width)
        img = img.resize((width, height), Image.LANCZOS)
    img.save(path, "WEBP", quality=82, method=6)
    return img.size, os.path.getsize(path)


for src, stem, width, thumb in PICKS:
    with Image.open(os.path.join(SRC, src)) as im:
        im = im.convert("RGB")
        size, nbytes = save(im.copy(), os.path.join(DST, f"{stem}.webp"), width)
        print(f"{stem+'.webp':<26}{size[0]:>5}x{size[1]:<5}{nbytes/1024:>7.0f}K")
        if thumb:
            size, nbytes = save(im.copy(), os.path.join(DST, f"{stem}-sm.webp"), 480)
            print(f"{stem+'-sm.webp':<26}{size[0]:>5}x{size[1]:<5}{nbytes/1024:>7.0f}K")

print(f"\n-> {DST}")
