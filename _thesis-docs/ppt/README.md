# Mock proposal deck

`MEATRICS_Mock_Proposal.pptx`: 33 slides, 16:9, built from Chapters 1–3 of the manuscript. Every slide has speaker notes taken from the paper.

| File | What it is |
| --- | --- |
| `MEATRICS_Mock_Proposal.pptx` | The deck. Edit it directly in PowerPoint if you like. |
| `assets/` | Figures copied from `images/methodology` and `kicad/figures`, with white borders trimmed |
| `build_deck.js` | Script that generates the deck (pptxgenjs) |
| `prepare_assets.py` | Script that copies and trims the figures into `assets/` |
| `theme.json` | Deck colors and fonts (Cambria headings, Calibri body) |
| `check_facts.py` | Checks that the numbers and names on the slides also appear in the .tex source |

## Rebuild after changing the paper

Edits made in PowerPoint are lost when you rebuild, so pick one way of editing and stick with it.

```
cd _thesis-docs/ppt
python3 prepare_assets.py ../.. assets
npm install pptxgenjs react react-dom react-icons sharp
node build_deck.js
python3 check_facts.py        # pip install python-pptx
```

`build_deck.js` leaves the theme colors at Office defaults unless `APPLY_THEME` points at the pptx skill's `apply_theme.js`. The committed .pptx already has the theme applied.

## What the deck uses that the manuscript does not yet

- **Fig. 3.7 and 3.8:** the corrected schematic (`kicad/figures/fig3_7_wired_noopt.png`) and a redrawn version of the corrected block diagram. The manuscript still has the old figures.
- **"Independent" specimens:** the deck uses "independent". The manuscript says "dependent" in 3.4.1, Table 3.2, 3.6 and 3.6.5, but it means independent.

## Fix in the manuscript before the mock

1. **Three vs five readings.** The text and Table 3.3 say five readings. Fig. 3.18 ("Receive three valid readings"), Fig. 3.20 ("Three readings completed?") and Table 3.5 ("Repeated measurement number (1-3)") say three. Slides 24 and 27 show those two flowcharts.
2. **XGBoost added late.** Table 3.8 has no XGBoost row. Section 3.6.2 compares RF only with SVM and k-NN, and 3.6.4 compares k-NN only with SVM and RF. The app's model-selection screen (Fig. 3.15) lists XGBoost, RF and SVM, but not k-NN.
3. **Wrong table reference.** Section 3.7.1 says "Table 3.6 presents the proposed software application"; it should be Table 3.8.
4. **Cull sow weight.** Section 3.2.3 says "exceeding 150 to 200 kilograms" but Table 3.6 says > 200 kg. The deck uses > 200 kg.
5. **Fig. 3.19 image** has the heading "3.4.2 Hardware Setup" inside the picture, so the heading prints twice. The deck crops it out.
6. **Fig. 3.9 onboarding** shows a "Wi-Fi Setup" step, but the system connects over BLE.
