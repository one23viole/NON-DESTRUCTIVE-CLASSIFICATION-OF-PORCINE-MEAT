#!/bin/sh
# Export the four schematics (B&W SVG + PDF) and crop 300/600-dpi PNGs into fig/
set -e
cd "$(dirname "$0")"
rm -rf out fig; mkdir -p out fig
for f in meatrics_wired meatrics_labels meatrics_wired_noopt meatrics_labels_noopt; do
  kicad-cli sch export svg -b -e -n -o out $f.kicad_sch >/dev/null 2>&1
  kicad-cli sch export pdf -b -o out/$f.pdf $f.kicad_sch >/dev/null 2>&1
  rsvg-convert -b white -z 6 out/$f.svg -o out/$f.png
done
dot -Tsvg block_diagram.dot -o out/block_diagram.svg
rsvg-convert -b white -z 5 out/block_diagram.svg -o out/block_diagram.png
python3 -I - <<'PY'
from PIL import Image, ImageOps
import glob, os
Image.MAX_IMAGE_PIXELS = None
for p in sorted(glob.glob('out/*.png')):
    im = Image.open(p).convert('RGB'); bb = ImageOps.invert(im).getbbox()
    pad = 60; c = im.crop((max(bb[0]-pad, 0), max(bb[1]-pad, 0), bb[2]+pad, bb[3]+pad))
    name = os.path.basename(p)
    c.save('fig/' + name, dpi=(600, 600)); print(name, c.size)
PY
