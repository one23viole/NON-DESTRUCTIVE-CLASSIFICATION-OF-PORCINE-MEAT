# Defending the single 25 kHz frequency

The FDC1004 excites the electrode at a fixed 25 kHz. Two other groups this year measure at 6 to 20 frequencies
with an AD5933, so the panel will likely ask why this design uses only one.

## How the mango group handles the same limitation

The mango proposal also uses an FDC1004 at 25 kHz. It does not claim one frequency is enough:

1. **States it as a limitation.** Multi-frequency measurement and other properties (resistance, loss, impedance)
   are excluded because they need more complex and costly circuitry than a low-cost handheld device allows.
2. **Explains the physics.** 25 kHz lies in the beta-dispersion range, where cell membranes and ion movement shape
   the response. Findings measured at much higher frequencies are applied with caution, and the closest study in
   frequency is named.
3. **Justifies the chip.** The FDC1004's +/-15 pF range, 0.5 fF resolution, 100 pF offset and shield drivers suit
   a handheld probe. The fixed 25 kHz is named as its main limitation.
4. **Compensates in the design.** Readings are taken at one marked spot, temperature is used as a model input
   (its effect at 25 kHz is not known in advance), and repeatability is checked before data collection by
   measuring a few samples ten times, lifting and re-placing the device each time.
5. **Treats it as an open question.** Whether the 25 kHz reading can separate the classes is what the study tests.

## What to add to our manuscript

- [ ] **Scope (Section 1.5):** one sentence naming the fixed 25 kHz as a limitation, and why the FDC1004 was chosen:
      femtofarad resolution, a range that fits a handheld probe, a shield driver, and a sensing approach already
      used on tissue in the fish freshness thesis.
- [ ] **Chapter 2:** state that 25 kHz lies at the low end of the beta-dispersion range (Table 2.2), and that
      evidence from much higher frequencies applies with caution.
- [ ] **Framing:** "Whether one frequency is enough to separate the three age categories is what this study tests."
- [ ] **Chapter 3, repeatability check:** before data collection, measure a few specimens per category ten times,
      lifting and re-placing the probe between readings, and report the coefficient of variation. This also covers
      the repeatability part of Objective 3.
- [ ] **Chapter 3, model inputs:** use temperature and contact force as model inputs rather than fixed corrections,
      because their effect at 25 kHz is not known in advance.
- [ ] **Fig. 3.7 and Section 3.3.1, electrode wiring:** sensing comb to CIN1, the other comb to GND, a guard plane
      on the back of the electrode driven by SHLD1, and a short shielded cable. This is the standard FDC1004
      connection; the current figure wires the IDE between CIN1 and CIN2.

## A short answer for the defense

> "The FDC1004 measures at a fixed 25 kHz. We chose it because it resolves femtofarads, fits a handheld probe and
> has a shield driver, and because this sensing approach has already been used on tissue. 25 kHz is at the low end
> of the beta-dispersion range, where cell membranes affect the response. One frequency gives no dispersion curve
> or phase, so the study tests whether it is enough. We control what we can: temperature and contact force on every
> reading, one measurement spot, and a repeatability check before data collection. If one frequency is not enough,
> that result points the next study to multi-frequency impedance."
