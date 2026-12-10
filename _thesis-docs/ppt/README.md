# Mock proposal decks

- `MEATRICS_Mock_Proposal.pptx`: full version, 33 slides, built from Chapters 1–3. Every slide has speaker notes taken from the paper.
- `MEATRICS_Mock_Proposal_5min.pptx`: 5-minute version, 9 slides, with animations. The speaker notes are a timed script of about 610 words (about 4.7 minutes at a calm pace).

## Animations in the 5-minute deck

- Each slide's elements build in automatically after the slide appears (float in, zoom, wipe and fade, staggered over 1.3 to 2.6 seconds). The presenter only clicks to change slides.
- Slides fade into each other. Slide 1 to slide 2 uses **Morph**: the three category circles on the title slide glide into the columns of slide 2. Morph needs PowerPoint 2019 or Microsoft 365; Google Slides, Keynote and older PowerPoint show a plain fade there instead.
- Animations play only in Slide Show mode (F5).
- To change an effect, use PowerPoint's Animation Pane, or edit `anim("name", effect, delay, duration)` in `build_deck_5min.js` and rebuild.

| File | What it is |
| --- | --- |
| `MEATRICS_Mock_Proposal.pptx` | Full deck. Edit it directly in PowerPoint if you like. |
| `MEATRICS_Mock_Proposal_5min.pptx` | 5-minute deck with animations |
| `assets/` | Figures copied from `images/methodology` and `kicad/figures`, with white borders trimmed |
| `build_deck.js` | Script that generates the full deck (pptxgenjs) |
| `build_deck_5min.js` | Script that generates the 5-minute deck and its animation plan |
| `add_animations.py` | Adds the entrance animations and transitions from `anim_plan_5min.json` to the .pptx |
| `anim_plan_5min.json` | Which object animates on which slide, with what effect and timing |
| `prepare_assets.py` | Script that copies and trims the figures into `assets/` |
| `theme.json` | Deck colors and fonts (Cambria headings, Calibri body) |
| `check_facts.py` | Checks that the numbers and names on a deck's slides also appear in the .tex source |

## Rebuild after changing the paper

Edits made in PowerPoint are lost when you rebuild, so pick one way of editing and stick with it.

```
cd _thesis-docs/ppt
python3 prepare_assets.py ../.. assets
npm install pptxgenjs react react-dom react-icons sharp
node build_deck.js
python3 check_facts.py        # pip install python-pptx

# 5-minute deck (add_animations.py needs lxml: pip install lxml)
node build_deck_5min.js
python3 add_animations.py MEATRICS_Mock_Proposal_5min.pptx anim_plan_5min.json
python3 check_facts.py MEATRICS_Mock_Proposal_5min.pptx
```

Both build scripts leave the theme colors at Office defaults unless `APPLY_THEME` points at the pptx skill's `apply_theme.js`. The .pptx files here already have the theme applied.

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
