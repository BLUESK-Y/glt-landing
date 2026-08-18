"""Extract embedded raster images from the GLT pitch deck, page by page.

Writes every image >= MIN_PX on its longest edge to out/, named
p<page>_<index>.<ext>, and prints a manifest so we can pick the right
ones for the landing page.
"""
import os
import sys

import pymupdf

PDF = r"C:\Users\Gouri\Downloads\GLT pitch deck final.pdf"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
MIN_PX = 240

os.makedirs(OUT, exist_ok=True)
doc = pymupdf.open(PDF)

rows = []
for pno in range(len(doc)):
    for i, info in enumerate(doc[pno].get_images(full=True)):
        xref = info[0]
        try:
            img = doc.extract_image(xref)
        except Exception as exc:  # pragma: no cover - diagnostic only
            print(f"  !! page {pno+1} xref {xref}: {exc}", file=sys.stderr)
            continue

        w, h, ext = img["width"], img["height"], img["ext"]
        if max(w, h) < MIN_PX:
            continue

        name = f"p{pno+1:02d}_{i}.{ext}"
        with open(os.path.join(OUT, name), "wb") as fh:
            fh.write(img["image"])
        rows.append((name, w, h, len(img["image"])))

doc.close()

print(f"{'file':<16}{'w':>6}{'h':>6}{'KB':>9}")
for name, w, h, size in rows:
    print(f"{name:<16}{w:>6}{h:>6}{size/1024:>8.0f}K")
print(f"\n{len(rows)} images -> {OUT}")
