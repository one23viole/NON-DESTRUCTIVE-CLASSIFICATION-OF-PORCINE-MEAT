"""Check that the numbers and names on the slides also appear in the thesis source.

Run from _thesis-docs/ppt:   python3 check_facts.py
Needs python-pptx (pip install python-pptx).
Each line prints OK or MISSING with where the fact was looked for.
"""
import os, re, sys
from pptx import Presentation

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.dirname(HERE)                       # _thesis-docs
REPO = os.path.dirname(DOCS)
TEX = "".join(open(os.path.join(DOCS, "main", f), encoding="utf-8").read()
              for f in ("1_introduction.tex", "2_literaturereview.tex", "3_methodology.tex"))
COVER = open(os.path.join(DOCS, "preliminaries", "coverpage.tex"), encoding="utf-8").read()
KICAD = open(os.path.join(REPO, "kicad", "build.py"), encoding="utf-8").read() if os.path.exists(os.path.join(REPO, "kicad", "build.py")) else ""

deck = Presentation(os.path.join(HERE, "MEATRICS_Mock_Proposal.pptx"))
slides = []
for shp_slide in deck.slides:
    t = []
    for sh in shp_slide.shapes:
        if sh.has_text_frame:
            t.append(sh.text_frame.text)
        if sh.has_table:
            t += [c.text for r in sh.table.rows for c in r.cells]
    slides.append(" ".join(t))
DECK = " ".join(slides)

def norm(s):
    return re.sub(r"\s+", " ", s.replace("~", " ").replace("\\%", "%")).lower()

# (text on the slide, text that must appear in the source, which source)
FACTS = [
    ("90", "ninety (90) pork specimens", TEX),
    ("30 per category", "thirty (30) specimens per category", TEX),
    ("450", "& 450", TEX),
    ("25 kHz", "25 kHz", TEX),
    ("1.5 to 3 months", "1.5 to 3 months", TEX),
    ("20 to 30 kg", "20 to 30 kg", TEX),
    ("5 to 7 months", "5 to 7 months", TEX),
    ("90 to 120 kg", "90 to 120 kg", TEX),
    ("> 18 months", "> 18 months", TEX),
    ("> 200 kg", "> 200 kg", TEX),
    ("80 / 20", "80\\% of the dependent specimens", TEX),
    ("α = 0.05", "significance level will be set at 0.05", TEX),
    ("4 °C", "4°C", TEX),
    ("7.4 V", "7.4 V LiPo Battery", TEX),
    ("IP2326", "Boost Charger Module IP2326", TEX),
    ("1.28-inch", "1.28-Inch Circular RGB Display (GC9A01)", TEX),
    ("Five-fold cross-validation", "Five-fold cross-validation", TEX),
    ("Kruskal", "Kruskal-Wallis", TEX),
    ("Carreon, Shaine Michael L.", "Carreon, Shaine Michael L.", COVER),
    ("Fabrique, Al Vincent M.", "Fabrique, Al Vincent M.", COVER),
    ("Novo, Glegel P.", "Novo, Glegel P.", COVER),
    ("Engr. Melvin Inajada", "Engr. Melvin Inajada", COVER),
    ("GPIO34", "GPIO34", KICAD),
    ("GPIO27", "GPIO27", KICAD),
]

bad = 0
for on_slide, in_src, src in FACTS:
    a = norm(on_slide) in norm(DECK)
    b = norm(in_src) in norm(src)
    status = "OK" if a and b else "MISSING"
    bad += status != "OK"
    where = "slides" if not a else "source"
    print(f"{status:8s} {on_slide!r:34s} slide={'yes' if a else 'no ':3s} source={'yes' if b else 'no'}")
print(f"\n{len(FACTS) - bad}/{len(FACTS)} facts found on both sides")
sys.exit(1 if bad else 0)
