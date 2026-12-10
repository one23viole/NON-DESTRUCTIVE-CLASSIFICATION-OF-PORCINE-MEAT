"""Copy and trim the thesis figures used in the deck.
Run from the repo root:  python3 prepare_assets.py <repo-root> <assets-dir>"""
import sys, os
from PIL import Image, ImageChops

repo, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
M = os.path.join(repo, "_thesis-docs/images/methodology")
K = os.path.join(repo, "kicad/figures")

def trim(im, pad=12):
    rgb = im.convert("RGB")
    bg = Image.new("RGB", rgb.size, (255, 255, 255))
    diff = ImageChops.difference(rgb, bg).convert("L").point(lambda p: 255 if p > 18 else 0)
    box = diff.getbbox()
    if not box:
        return rgb
    l, t, r, b = box
    return rgb.crop((max(l - pad, 0), max(t - pad, 0), min(r + pad, rgb.width), min(b + pad, rgb.height)))

jobs = {
    "pork_loin.png":        (os.path.join(M, "fig3-1.png"), None),
    # row 0 of the source is a stray gray rule from the PDF crop
    "exploded_view.png":    (os.path.join(M, "fig3-2.png"), (0, 2, None, None)),
    "left_view.png":        (os.path.join(M, "fig3-3.png"), None),
    "front_rear_view.png":  (os.path.join(M, "fig3-6.png"), None),
    "onboarding.png":       (os.path.join(M, "fig3-9.png"), None),
    "homepage.png":         (os.path.join(M, "fig3-10.png"), None),
    "evaluation.png":       (os.path.join(M, "fig3-11.png"), None),
    "history.png":          (os.path.join(M, "fig3-13.png"), None),
    "model_select.png":     (os.path.join(M, "fig3-15.png"), None),
    "app_flowchart.png":    (os.path.join(M, "fig3-18.png"), None),
    # the source image has the heading "3.4.2 Hardware Setup" baked into its top 125 px
    "hardware_setup.png":   (os.path.join(M, "fig3-19.png"), (0, 125, None, None)),
    "measure_flowchart.png":(os.path.join(M, "fig3-19b.png"), None),
    "data_flowchart.png":   (os.path.join(M, "fig3-21.png"), None),
    # corrected schematic without optional parts; footnotes below the drawing are cut off
    "schematic.png":        (os.path.join(K, "fig3_7_wired_noopt.png"), (0, 0, None, 0.885)),
}
for name, (src, crop) in jobs.items():
    im = Image.open(src)
    if crop:
        l, t, r, b = crop
        r = im.width if r is None else r
        b = im.height if b is None else (int(im.height * b) if isinstance(b, float) else b)
        im = im.crop((l, t, r, b))
    im = trim(im)
    if max(im.size) > 3000:          # keep the deck small; 3000 px is plenty for a 13.3 in slide
        im.thumbnail((3000, 3000), Image.LANCZOS)
    im.save(os.path.join(out, name), optimize=True)
    print(f"{name:24s} {im.size}")
