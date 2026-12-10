# Ideas from this year's other bio-capacitance proposals

Three other proposals this year use the same theme. The panel will compare ours with them.

| | Mango sweetness | Chicken frozen storage | Eggplant internal rot | Ours (pork age) |
| --- | --- | --- | --- | --- |
| Sensor | FDC1004, copper IDE, DS18B20 | AD5933, 4 spring pins 6 mm apart, DS18B20 | AD5933, fixture holding the fruit | FDC1004, IDE, MLX90614, FSR402 |
| Frequencies | 25 kHz only | 20 frequencies, 5-100 kHz, with phase | 6 frequencies, 10-100 kHz, with phase | 25 kHz only |
| Label reference | Brix and pH, cutoffs from a taste panel | Known days frozen, plus drip loss | Fruit cut open after measuring | Farm records |
| Samples | About 50 + 50 mangoes | 112 cubes from 8 breasts | 1,000 eggplants | 90 loin specimens |
| Baseline model | Logistic regression and LDA among 10 models | Drip-loss-only model | None stated | None yet |
| Validation split | Held-out mangoes | Leave one breast out | Per eggplant | Per specimen, same animal together |
| Sourcing and timeline | Named market and month | One named supplier, about ten weeks | Cebu City public markets | Not stated yet |

## Worth adopting

- [ ] **A simple baseline model.** Logistic regression on mean capacitance, or cut-off values from the group
      means. SVM, Random Forest, XGBoost and k-NN only count as better if they beat it.
- [ ] **A named source and timeline for the samples.** The piggery and second source, how many cull sows and
      piglets per month, and the number of weeks of collection.
- [ ] **A physical reference on a subset.** Moisture (oven drying) or visible fat on some specimens would show
      whether capacitance follows them, as Table 2.3 predicts. Optional, if time allows.
- [ ] **An explicit "feasibility only" sentence in the scope.** For example: "With 90 specimens from one source,
      the results show whether the approach can work; they are not meant for grading or regulatory decisions."
- [ ] **Electrode specifications.** The other groups give sizes (for example a 24 x 40 mm IDE, or 4 pins 6 mm
      apart). Give the IDE's outer size, finger width, gap, finger count, substrate and insulating overlay.

## Where ours is already as strong

- **Labels:** farm records are an objective reference, like cutting the eggplant open.
- **Validation split:** per specimen with same-animal specimens kept together, as strict as the chicken and
  eggplant designs.
- **Measurement control:** ours is the only one that measures contact force as well as temperature, which matters
  for soft meat.
