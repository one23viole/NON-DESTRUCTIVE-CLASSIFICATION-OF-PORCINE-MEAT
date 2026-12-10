# MEATRICS corrected schematic (replaces thesis Fig 3.7 and Fig 3.8)

## Files

| File | What it is |
| --- | --- |
| `figures/fig3_7_wired.png` | Fig 3.7, every connection drawn as a wire (600 dpi) |
| `figures/fig3_7_labels.png` | Fig 3.7, power symbols and net labels (same circuit) |
| `figures/fig3_7_*_noopt.png` | Same two versions without the optional parts F1, C1-C3, R3-R4 |
| `figures/fig3_8_block_diagram.png` | Fig 3.8 system block diagram (600 dpi) |
| `pdf/*.pdf` | Full A3 sheets with title block, black and white, vector |
| `*.kicad_pro`, `*.kicad_sch` | KiCad 7 projects; open in KiCad 7 or later (symbols are embedded) |
| `build.py`, `kgen.py` | Python that writes the .kicad_sch files |
| `check.py` | Exports each netlist with kicad-cli and compares it with the intended circuit |
| `render.sh` | Exports the SVG/PDF/PNG figures |
| `block_diagram.dot` | Graphviz source of Fig 3.8 |

Put Fig 3.7 on a landscape page at full text width. At portrait width the labels print too small.

## Re-run the checks yourself

Needs KiCad 7+ (for `kicad-cli`) and Python 3; Graphviz and librsvg only for render.sh.
On Windows, run from Git Bash or WSL and point the generator at KiCad's symbol folder first,
for example `export KICAD_SYMBOL_DIR="/c/Program Files/KiCad/7.0/share/kicad/symbols"`.

```
python3 build.py            # meatrics_wired / meatrics_labels .kicad_sch + .kicad_pro
python3 build.py --no-opt   # the *_noopt variants
python3 check.py            # expect "OK" for each file and "wired == labels: True"
./render.sh                 # figures into fig/, PDFs into out/
```

`check.py` exits non-zero if any net differs from the intended connections or if the wired and
label versions are not electrically identical. KiCad 7's command line has no ERC, so run
Inspect > Electrical Rules Checker in the editor after any hand edit.

## Before finalizing

- Name the FDC1004 breakout. With an on-board 3.3 V regulator (e.g. ProtoCentral), U2 VIN stays on +5V; without one, move it to +3V3.
- Connect the charger and the switch to the pack's protected output leads (P+, P-). Wire the BM pad only if the charger module has one.
- Match the firmware: `Wire.begin(21, 22)`, FDC1004 reading CIN1 single-ended, TFT_eSPI pins as drawn.
- The figures show the intended circuit. They have not been checked against the built device.
