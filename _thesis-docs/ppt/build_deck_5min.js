// Builds MEATRICS_Mock_Proposal_5min.pptx: a 9-slide, ~5-minute version of the proposal.
// Writes anim_plan_5min.json next to it; add_animations.py then adds the
// entrance animations and slide transitions to the .pptx.
//   node build_deck_5min.js
//   python3 add_animations.py MEATRICS_Mock_Proposal_5min.pptx anim_plan_5min.json
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const gi = require("react-icons/gi");

const OUT = path.join(__dirname, "MEATRICS_Mock_Proposal_5min.pptx");
const PLAN = path.join(__dirname, "anim_plan_5min.json");
const A = (f) => path.join(__dirname, "assets", f);
const THEME = JSON.parse(fs.readFileSync(path.join(__dirname, "theme.json"), "utf8"));

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.title = "MEATRICS - 5-minute Mock Proposal";
pres.subject = "Non-Destructive Classification of Porcine Meat According to Biological Age Categories Through Bio-Capacitance Sensing";
pres.author = "Carreon, Fabrique, Novo";
pres.company = "Cebu Technological University - Main Campus";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const SH = pres.shapes;
const CAT = [
  { key: "Piglet", group: "Immature", color: C.accent2 },
  { key: "Market pig", group: "Prime", color: C.accent3 },
  { key: "Cull sow", group: "Mature", color: C.accent4 },
];

// ---------- layouts (same frame as the full deck) ----------
pres.defineSlideMaster({
  title: "TITLE_DARK",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.55, w: 7.6, h: 2.1,
      fontSize: 28, bold: true, color: C.background1, align: "left", valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CLOSING_DARK",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 1.85, w: 7.6, h: 1.15,
      fontSize: 54, bold: true, color: C.background1, align: "left", valign: "middle", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.38, w: 12.13, h: 0.85,
      fontSize: 34, bold: true, color: C.text2, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { text: { text: "MEATRICS  ·  Mock Proposal", options: { x: 0.6, y: 7.0, w: 6.0, h: 0.3, fontSize: 10, color: C.accent6, margin: 0, valign: "middle" } } },
  ],
  slideNumber: { x: 12.13, y: 7.0, w: 0.6, h: 0.3, fontSize: 10, color: C.accent6, align: "right", margin: 0 },
});

// ---------- animation plan ----------
// Objects that share a name animate together. Names starting with "!!" are Morph pairs.
const plan = { slides: {} };
let slideNo = 0;
function newSlide(master, section, transition = "fade") {
  slideNo++;
  plan.slides[slideNo] = { transition, anims: [] };
  return pres.addSlide({ masterName: master, sectionTitle: section });
}
// effect: fade | float | zoom | wipe ; delay and dur in ms, counted from the end of the transition
function anim(name, effect, delay, dur = 500) {
  plan.slides[slideNo].anims.push({ name, effect, delay, dur });
}

// ---------- helpers ----------
const iconCache = {};
async function icon(Comp, hex = "FFFFFF") {
  const key = (Comp.displayName || Comp.name) + hex;
  if (iconCache[key]) return iconCache[key];
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + hex, size: 256 }));
  const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
  return (iconCache[key] = "image/png;base64," + buf.toString("base64"));
}
function imgSize(f) { const b = fs.readFileSync(A(f)); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }
function fitImage(s, file, x, y, w, h, name, alt) {
  const r0 = imgSize(file), r = r0.w / r0.h;
  let iw = w, ih = w / r;
  if (ih > h) { ih = h; iw = h * r; }
  const o = { x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih };
  s.addImage({ path: A(file), ...o, altText: alt, objectName: name });
  return o;
}
function text(s, t, o) {
  s.addText(t, Object.assign({ isTextBox: true, margin: 0, valign: "top", fontSize: 15, color: C.text1 }, o));
}
function card(s, x, y, w, h, fill, name) {
  s.addShape(SH.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { type: "none" }, objectName: name });
}
async function iconDot(s, Comp, x, y, d, fill, name) {
  s.addShape(SH.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" }, objectName: name });
  const p = d * 0.25;
  s.addImage({ data: await icon(Comp), x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p, altText: "icon", objectName: name });
}
function numDot(s, n, x, y, d, fill, size, name) {
  s.addShape(SH.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" }, objectName: name });
  text(s, String(n), { x, y, w: d, h: d, align: "center", valign: "middle", fontSize: size, bold: true, color: C.background1, objectName: name });
}
function arrow(s, x1, y1, x2, y2, name, color = C.accent6) {
  s.addShape(SH.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
    line: { color, width: 1.5, endArrowType: "triangle" }, flipV: y2 < y1, objectName: name });
}
// three category circles; used on the title, categories and closing slides (Morph pairs on 1 -> 2)
async function catCircles(s, pos, d, labelBelow) {
  for (let i = 0; i < 3; i++) {
    const [x, y] = pos[i];
    s.addShape(SH.OVAL, { x, y, w: d, h: d, fill: { color: CAT[i].color }, line: { type: "none" }, objectName: "!!cat" + i });
    const iw = labelBelow ? d * 0.46 : d * 0.34;
    s.addImage({ data: await icon(gi.GiPig), x: x + (d - iw) / 2, y: labelBelow ? y + (d - iw) / 2 : y + d * 0.18, w: iw, h: iw, altText: "pig icon", objectName: "!!pig" + i });
    if (labelBelow) {
      text(s, [
        { text: CAT[i].key, options: { bold: true, fontSize: 22, color: CAT[i].color, breakLine: true } },
        { text: CAT[i].group, options: { fontSize: 14, color: C.accent6 } },
      ], { x: x - 0.8, y: y + d + 0.12, w: d + 1.6, h: 0.75, align: "center", objectName: "!!lbl" + i });
    } else {
      text(s, [
        { text: CAT[i].key, options: { bold: true, fontSize: 16, breakLine: true } },
        { text: CAT[i].group, options: { fontSize: 12 } },
      ], { x, y: y + d * 0.55, w: d, h: 0.6, align: "center", color: C.background1, objectName: "!!lbl" + i });
    }
  }
}

async function build() {
  // ===================================================== 1 TITLE
  pres.addSection({ title: "Introduction" });
  {
    const s = newSlide("TITLE_DARK", "Introduction", "fade");
    text(s, "MOCK PROPOSAL DEFENSE", { x: 0.8, y: 0.85, w: 7.0, h: 0.35, fontSize: 14, bold: true, color: C.accent1, charSpacing: 4, objectName: "kicker" });
    text(s, "MEATRICS", { x: 0.8, y: 1.3, w: 7.0, h: 0.95, fontFace: THEME.headFontFace, fontSize: 54, bold: true, color: C.background1, objectName: "wordmark" });
    s.addText("Non-Destructive Classification of Porcine Meat According to Biological Age Categories Through Bio-Capacitance Sensing", { placeholder: "title" });
    text(s, [
      { text: "Carreon, Shaine Michael L.", options: { breakLine: true } },
      { text: "Fabrique, Al Vincent M.", options: { breakLine: true } },
      { text: "Novo, Glegel P.", options: {} },
    ], { x: 0.8, y: 4.85, w: 4.2, h: 1.0, fontSize: 16, color: C.background1, objectName: "names" });
    text(s, [
      { text: "Engr. Melvin Inajada", options: { bold: true, breakLine: true } },
      { text: "Thesis Adviser", options: {} },
    ], { x: 5.1, y: 4.85, w: 3.3, h: 0.7, fontSize: 16, color: C.background1, objectName: "names" });
    text(s, "Department of Computer Engineering  ·  Cebu Technological University – Main Campus  ·  December 2026",
      { x: 0.8, y: 6.55, w: 11.7, h: 0.35, fontSize: 12, color: C.background2, objectName: "school" });
    await catCircles(s, [[9.05, 1.2], [10.75, 2.55], [9.05, 3.9]], 2.05, false);
    anim("kicker", "fade", 0, 400);
    anim("wordmark", "float", 150, 600);
    anim("@title", "fade", 300, 600);
    anim("!!cat0", "zoom", 400, 450); anim("!!pig0", "zoom", 400, 450); anim("!!lbl0", "fade", 550, 400);
    anim("!!cat1", "zoom", 600, 450); anim("!!pig1", "zoom", 600, 450); anim("!!lbl1", "fade", 750, 400);
    anim("!!cat2", "zoom", 800, 450); anim("!!pig2", "zoom", 800, 450); anim("!!lbl2", "fade", 950, 400);
    anim("names", "fade", 1100, 500);
    anim("school", "fade", 1300, 500);
    s.addNotes("[about 15 s]  Good morning, panel. We are Shaine Carreon, Al Vincent Fabrique and Glegel Novo, with our adviser Engr. Melvin Inajada. Our proposal is MEATRICS: the non-destructive classification of porcine meat according to biological age categories through bio-capacitance sensing.");
  }

  // ===================================================== 2 CATEGORIES (Morph from the title)
  {
    const s = newSlide("CONTENT", "Introduction", "morph");
    s.addText("Three Categories, One Question", { placeholder: "title" });
    const colX = [0.6, 4.75, 8.9], w = 3.83, d = 1.45;
    await catCircles(s, colX.map((x) => [x + (w - d) / 2, 1.45]), d, true);
    const det = [["1.5–3", "20–30 kg", "High moisture, very little fat"], ["5–7", "90–120 kg", "Moderate marbling, firmer fibers"], ["> 18", "> 200 kg", "More fat, tough cross-linked collagen"]];
    for (let i = 0; i < 3; i++) {
      const x = colX[i], nm = "detail" + i;
      text(s, [
        { text: det[i][0] + " ", options: { fontFace: THEME.headFontFace, fontSize: 30, bold: true, color: CAT[i].color } },
        { text: "months  ·  " + det[i][1], options: { fontSize: 15, color: C.text1 } },
      ], { x, y: 3.85, w, h: 0.6, align: "center", valign: "bottom", objectName: nm });
      text(s, det[i][2], { x: x + 0.3, y: 4.55, w: w - 0.6, h: 0.65, align: "center", fontSize: 15, color: C.accent6, objectName: nm });
      anim(nm, "float", 150 + i * 200, 500);
    }
    card(s, 0.6, 5.55, 12.13, 1.15, C.text2, "question");
    text(s, [
      { text: "OUR QUESTION   ", options: { bold: true, color: C.accent1, charSpacing: 3, fontSize: 13 } },
      { text: "Can bio-capacitance tell these three apart, without cutting into the meat?", options: { color: C.background1, fontSize: 20, fontFace: THEME.headFontFace, bold: true } },
    ], { x: 0.95, y: 5.55, w: 11.5, h: 1.15, valign: "middle", objectName: "question" });
    anim("question", "float", 900, 600);
    s.addNotes("[about 30 s]  Pork comes from pigs at three biological stages. Piglets, about 1.5 to 3 months old, mostly go to the lechon market. Regular market pigs, 5 to 7 months, supply most retail cuts. Cull sows are breeding females removed from the herd, over 18 months old. As pigs mature, the water, fat and collagen in their muscle change. So our question is: can bio-capacitance tell these three categories apart without cutting into the meat?");
  }

  // ===================================================== 3 PROBLEM AND GAP
  pres.addSection({ title: "The Problem" });
  {
    const s = newSlide("CONTENT", "The Problem");
    s.addText("The Problem", { placeholder: "title" });
    const rows = [
      [fa.FaEyeSlash, "Visual inspection is subjective", "Once pork is cut into retail portions, age is hard to judge by eye, and judgments vary between evaluators."],
      [fa.FaFlask, "Lab tests are destructive and slow", "They need sample preparation, special equipment, trained staff and time."],
      [fa.FaBolt, "Electrical studies ask other questions", "Bioimpedance work on pork has targeted freshness, spoilage and quality, not the animal's age."],
    ];
    for (let i = 0; i < 3; i++) {
      const y = 1.6 + i * 1.72, nm = "problem" + i;
      card(s, 0.6, y, 6.9, 1.5, C.background2, nm);
      await iconDot(s, rows[i][0], 0.9, y + 0.35, 0.8, C.accent4, nm);
      text(s, [
        { text: rows[i][1], options: { bold: true, fontSize: 18, color: C.text2, breakLine: true } },
        { text: rows[i][2], options: { fontSize: 15 } },
      ], { x: 1.95, y: y + 0.2, w: 5.35, h: 1.15, valign: "middle", objectName: nm });
      anim(nm, "float", i * 250, 500);
    }
    card(s, 7.9, 1.6, 4.83, 4.94, C.text2, "gap");
    text(s, "THE GAP", { x: 8.3, y: 1.95, w: 4, h: 0.3, fontSize: 13, bold: true, color: C.accent1, charSpacing: 3, objectName: "gap" });
    text(s, "No study has classified pork by the source pig's biological age category using bio-capacitance.",
      { x: 8.3, y: 2.45, w: 4.05, h: 2.2, fontFace: THEME.headFontFace, fontSize: 23, bold: true, color: C.background1, objectName: "gap" });
    text(s, "MEATRICS investigates whether it can be done, non-destructively.",
      { x: 8.3, y: 4.85, w: 4.05, h: 1.3, fontSize: 17, color: C.background2, objectName: "gap" });
    anim("gap", "zoom", 900, 600);
    s.addNotes("[about 40 s]  Once pork is cut into retail portions, its age category is hard to tell. Visual inspection is subjective and varies between evaluators. Laboratory methods give detail, but many are destructive and need sample preparation, special equipment, trained staff and time. Bioimpedance and dielectric methods are non-destructive, but in pork they have been used for freshness, spoilage and quality, not for the animal's age. So no study has yet classified pork by the source pig's biological age category using bio-capacitance. That is the gap MEATRICS addresses.");
  }

  // ===================================================== 4 OBJECTIVES
  pres.addSection({ title: "Objectives" });
  {
    const s = newSlide("CONTENT", "Objectives");
    s.addText("Objectives of the Study", { placeholder: "title" });
    const ob = [
      ["Develop", "a non-destructive bio-capacitance measurement system for pork samples from the three age categories"],
      ["Establish", "classification criteria for piglets, market pigs and cull sows from standardized bio-capacitance data"],
      ["Evaluate", null],
    ];
    const w = 3.83, gap = 0.32;
    for (let i = 0; i < 3; i++) {
      const x = 0.6 + i * (w + gap), nm = "obj" + i;
      card(s, x, 1.6, w, 5.0, C.background2, nm + "card");
      numDot(s, i + 1, x + 0.35, 1.9, 0.95, C.accent1, 28, nm + "num");
      text(s, ob[i][0], { x: x + 1.5, y: 1.9, w: w - 1.7, h: 0.95, fontFace: THEME.headFontFace, fontSize: 26, bold: true, color: C.text2, valign: "middle", objectName: nm + "txt" });
      if (ob[i][1]) {
        text(s, ob[i][1], { x: x + 0.35, y: 3.15, w: w - 0.7, h: 3.2, fontSize: 18, objectName: nm + "txt" });
      } else {
        const ev = [["Model", ["accuracy, precision,", "recall, F1-score"]], ["Sensor", ["sensitivity, resolution,", "repeatability, consistency"]], ["Criteria", ["validity, reliability,", "practical applicability"]]];
        text(s, ev.flatMap((e, k) => [
          { text: e[0], options: { bold: true, color: C.accent5, breakLine: true } },
          ...e[1].map((line, j) => ({ text: line, options: { breakLine: !(k === ev.length - 1 && j === e[1].length - 1), paraSpaceAfter: j === e[1].length - 1 ? 10 : 0 } })),
        ]), { x: x + 0.35, y: 3.15, w: w - 0.7, h: 3.3, fontSize: 16, objectName: nm + "txt" });
      }
      anim(nm + "card", "fade", i * 300, 400);
      anim(nm + "num", "zoom", i * 300 + 100, 450);
      anim(nm + "txt", "float", i * 300 + 200, 500);
    }
    s.addNotes("[about 35 s]  We have three objectives. First, develop a non-destructive bio-capacitance measurement system for pork samples from the three age categories. Second, establish classification criteria for piglets, market pigs and cull sows from bio-capacitance data collected under standardized conditions. Third, evaluate the work on three fronts: the classification model by accuracy, precision, recall and F1-score; the sensor by sensitivity, resolution, repeatability and consistency; and the criteria by validity, reliability and practical applicability.");
  }

  // ===================================================== 5 SYSTEM
  pres.addSection({ title: "Methodology" });
  {
    const s = newSlide("CONTENT", "Methodology");
    s.addText("How MEATRICS Works", { placeholder: "title" });
    card(s, 0.6, 1.55, 6.3, 5.1, C.background2, "device");
    fitImage(s, "exploded_view.png", 0.8, 1.75, 5.9, 4.2, "device", "Exploded view of the handheld device");
    text(s, "Handheld device: pre-built modules in a 3D-printed housing", { x: 0.8, y: 6.05, w: 5.9, h: 0.4, fontSize: 13, italic: true, color: C.accent6, align: "center", objectName: "device" });
    anim("device", "fade", 0, 600);
    const steps = [
      ["Touch", "The electrode rests on the meat; nothing is cut"],
      ["Sense", "The FDC1004 turns capacitance into digital values"],
      ["Check", "The ESP32 confirms temperature and contact force"],
      ["Send", "Readings go to the phone over Bluetooth Low Energy"],
      ["Classify", "A machine learning model predicts the age category"],
      ["Save", "Results are stored in SQLite and export to CSV"],
    ];
    for (let i = 0; i < steps.length; i++) {
      const y = 1.6 + i * 0.86, nm = "step" + i;
      numDot(s, i + 1, 7.3, y + 0.06, 0.55, C.accent1, 15, nm);
      text(s, [
        { text: steps[i][0], options: { bold: true, color: C.text2, breakLine: true, fontSize: 17 } },
        { text: steps[i][1], options: { fontSize: 14 } },
      ], { x: 8.05, y, w: 4.68, h: 0.78, objectName: nm });
      if (i < steps.length - 1) arrow(s, 7.575, y + 0.64, 7.575, y + 0.89, nm);
      anim(nm, "float", 400 + i * 220, 450);
    }
    s.addNotes("[about 45 s]  This is the handheld device: pre-built modules in a 3D-printed housing. The interdigitated electrode rests on the meat, so nothing is cut. The FDC1004 converts the capacitance into digital values. The ESP32 checks the sample's temperature with an MLX90614 and the contact force with an FSR402, so readings are taken under consistent conditions. Accepted readings go to the phone over Bluetooth Low Energy. In the Flutter app, a machine learning model predicts the age category, and results are saved in SQLite and can be exported to CSV.");
  }

  // ===================================================== 6 SAMPLES
  {
    const s = newSlide("CONTENT", "Methodology");
    s.addText("Samples and Measurements", { placeholder: "title" });
    const st = [["90", "pork specimens", "30 per category, from verified farm records"], ["5", "readings per specimen", "averaged into one value per specimen"], ["450", "readings in total", "150 per category"], ["Loin", "muscle only", "fresh, chilled, never frozen"]];
    for (let i = 0; i < 4; i++) {
      const x = 0.6 + (i % 2) * 3.55, y = 1.6 + Math.floor(i / 2) * 2.55, nm = "stat" + i;
      card(s, x, y, 3.35, 2.3, C.background2, nm);
      text(s, st[i][0], { x: x + 0.35, y: y + 0.2, w: 2.8, h: 0.95, fontFace: THEME.headFontFace, fontSize: 48, bold: true, color: C.accent1, objectName: nm });
      text(s, [
        { text: st[i][1], options: { bold: true, color: C.text2, breakLine: true } },
        { text: st[i][2], options: { color: C.accent6 } },
      ], { x: x + 0.35, y: y + 1.2, w: 2.75, h: 0.95, fontSize: 15, objectName: nm });
      anim(nm, "zoom", i * 220, 450);
    }
    card(s, 7.9, 1.6, 4.83, 4.85, C.background2, "setup");
    fitImage(s, "hardware_setup.png", 8.1, 1.75, 4.43, 4.15, "setup", "Device pressed against a pork chop");
    text(s, "Probe on the loin; temperature and contact checked before each reading", { x: 8.1, y: 5.9, w: 4.43, h: 0.5, fontSize: 13, italic: true, color: C.accent6, align: "center", objectName: "setup" });
    anim("setup", "fade", 900, 600);
    s.addNotes("[about 35 s]  We will use purposive sampling to get 90 pork specimens, 30 per category, each labeled from verified farm records, preferably one specimen per pig. All samples are loin muscle, fresh, chilled and never frozen. Each specimen gets five repeated readings, 450 in total; the five readings are averaged into one value per specimen, and the repeats also tell us how repeatable the sensor is. A pilot test with a few samples comes first.");
  }

  // ===================================================== 7 ANALYSIS
  {
    const s = newSlide("CONTENT", "Methodology");
    s.addText("From Readings to a Verdict", { placeholder: "title" });
    text(s, "FOUR CANDIDATE MODELS", { x: 0.6, y: 1.5, w: 6, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2, objectName: "models" });
    const models = ["SVM", "Random Forest", "XGBoost", "k-NN"];
    models.forEach((m, i) => {
      const x = 0.6 + i * 3.08, nm = "model" + i;
      card(s, x, 1.9, 2.89, 0.8, C.accent5, nm);
      text(s, m, { x, y: 1.9, w: 2.89, h: 0.8, fontSize: 19, bold: true, color: C.background1, align: "center", valign: "middle", objectName: nm });
      anim(nm, "zoom", i * 180, 400);
    });
    anim("models", "fade", 0, 300);
    text(s, "SPLIT BY SPECIMEN, SAME-PIG SAMPLES KEPT TOGETHER", { x: 0.6, y: 3.0, w: 8, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2, objectName: "splitlbl" });
    const bx = 0.6, by = 3.4, bw = 12.13, trW = bw * 0.8;
    for (let k = 0; k < 5; k++) {
      s.addShape(SH.RECTANGLE, { x: bx + k * trW / 5, y: by, w: trW / 5, h: 0.65, fill: { color: C.accent1 }, line: { color: C.background1, width: 2 }, objectName: "split" });
      text(s, "Fold " + (k + 1), { x: bx + k * trW / 5, y: by, w: trW / 5, h: 0.65, fontSize: 15, bold: true, color: C.background1, align: "center", valign: "middle", objectName: "split" });
    }
    s.addShape(SH.RECTANGLE, { x: bx + trW, y: by, w: bw - trW, h: 0.65, fill: { color: C.accent4 }, line: { color: C.background1, width: 2 }, objectName: "split" });
    text(s, "Test 20%", { x: bx + trW, y: by, w: bw - trW, h: 0.65, fontSize: 15, bold: true, color: C.background1, align: "center", valign: "middle", objectName: "split" });
    text(s, "80% for training, with five-fold cross-validation to compare and tune the models", { x: bx, y: by + 0.75, w: trW, h: 0.35, fontSize: 14, objectName: "split" });
    anim("splitlbl", "fade", 800, 300);
    anim("split", "wipe", 900, 800);
    const cards = [
      [fa.FaChartBar, "Score the best model", "Accuracy, precision, recall, F1-score and a confusion matrix on the unseen 20%"],
      [fa.FaBalanceScale, "Test group differences", "One-way ANOVA, or Kruskal–Wallis if its assumptions fail, at α = 0.05"],
    ];
    for (let i = 0; i < 2; i++) {
      const x = 0.6 + i * 6.23, nm = "eval" + i;
      card(s, x, 4.85, 5.9, 1.8, C.background2, nm);
      await iconDot(s, cards[i][0], x + 0.3, 5.3, 0.85, C.accent1, nm);
      text(s, [
        { text: cards[i][1], options: { bold: true, fontSize: 18, color: C.text2, breakLine: true } },
        { text: cards[i][2], options: { fontSize: 15 } },
      ], { x: x + 1.4, y: 4.85, w: 4.3, h: 1.8, valign: "middle", objectName: nm });
      anim(nm, "float", 1800 + i * 250, 500);
    }
    s.addNotes("[about 40 s]  For classification we compare four models: Support Vector Machine, Random Forest, XGBoost and k-Nearest Neighbors. The data are split by specimen, with samples from the same pig kept together: 80 percent for training, where five-fold cross-validation compares and tunes the models, and 20 percent held back. The chosen model is scored once on that unseen 20 percent with accuracy, precision, recall, F1-score and a confusion matrix. We also test whether mean capacitance differs between the groups using one-way ANOVA, or Kruskal-Wallis if ANOVA's assumptions are not met, at alpha 0.05.");
  }

  // ===================================================== 8 SCOPE, LIMITS, SIGNIFICANCE
  {
    const s = newSlide("CONTENT", "Methodology");
    s.addText("Scope, Limits and Significance", { placeholder: "title" });
    const cols = [
      ["SCOPE", C.accent1, ["90 loin specimens across three age categories", "One handheld device built on the FDC1004 and ESP32", "Four models: SVM, RF, XGBoost and k-NN"], "scope"],
      ["LIMITS", C.accent4, ["Single fixed 25 kHz frequency", "Readings can shift with temperature, moisture and contact", "Classifies categories, not exact age, freshness or food safety"], "limits"],
    ];
    cols.forEach((c, i) => {
      const x = 0.6 + i * 6.23;
      card(s, x, 1.55, 5.9, 3.3, C.background2, c[3]);
      text(s, c[0], { x: x + 0.35, y: 1.8, w: 4, h: 0.3, fontSize: 13, bold: true, color: c[1], charSpacing: 3, objectName: c[3] });
      text(s, c[2].map((t, k) => ({ text: t, options: { bullet: { indent: 16 }, paraSpaceAfter: 10, breakLine: k < c[2].length - 1 } })),
        { x: x + 0.35, y: 2.25, w: 5.25, h: 2.45, fontSize: 17, objectName: c[3] });
      anim(c[3], "float", i * 300, 500);
    });
    text(s, "WHO BENEFITS", { x: 0.6, y: 5.1, w: 4, h: 0.3, fontSize: 13, bold: true, color: C.accent1, charSpacing: 3, objectName: "benefit" });
    const ben = [[fa.FaStore, "Vendors and retailers"], [fa.FaShoppingBasket, "Consumers"], [fa.FaUserShield, "Meat inspectors"], [fa.FaBookOpen, "Future researchers"]];
    for (let i = 0; i < 4; i++) {
      const x = 0.6 + i * 3.08, nm = "benefit" + i;
      card(s, x, 5.5, 2.89, 1.15, C.background2, nm);
      await iconDot(s, ben[i][0], x + 0.22, 5.7, 0.75, C.accent1, nm);
      text(s, ben[i][1], { x: x + 1.1, y: 5.5, w: 1.7, h: 1.15, fontSize: 15, bold: true, color: C.text2, valign: "middle", objectName: nm });
      anim(nm, "zoom", 900 + i * 180, 400);
    }
    anim("benefit", "fade", 800, 300);
    s.addNotes("[about 30 s]  Our scope is 90 loin specimens across the three categories, one handheld device built on the FDC1004 and ESP32, and four candidate models. The main limits: the FDC1004 measures at a single fixed 25 kHz frequency, readings can shift with temperature, moisture and contact, and we classify categories, not exact age, freshness or food safety. If it works, vendors and retailers gain a supplementary classification tool, consumers get more transparency, meat inspectors get a basis for new assessment methods, and future researchers get a reference for bio-capacitance sensing in meat.");
  }

  // ===================================================== 9 THANK YOU
  pres.addSection({ title: "Closing" });
  {
    const s = newSlide("CLOSING_DARK", "Closing", "fade");
    text(s, "MEATRICS", { x: 0.8, y: 1.3, w: 7.0, h: 0.5, fontSize: 16, bold: true, color: C.accent1, charSpacing: 4, objectName: "kicker" });
    s.addText("Thank you", { placeholder: "title" });
    text(s, "We welcome your questions and suggestions.", { x: 0.8, y: 3.2, w: 7.6, h: 0.5, fontSize: 20, color: C.background2, objectName: "welcome" });
    text(s, "Carreon, Shaine Michael L.  ·  Fabrique, Al Vincent M.  ·  Novo, Glegel P.", { x: 0.8, y: 5.6, w: 7.8, h: 0.4, fontSize: 15, color: C.background1, objectName: "names" });
    text(s, "Adviser: Engr. Melvin Inajada  ·  BS Computer Engineering, CTU – Main Campus", { x: 0.8, y: 6.05, w: 7.8, h: 0.4, fontSize: 13, color: C.background2, objectName: "names" });
    await catCircles(s, [[9.05, 1.2], [10.75, 2.55], [9.05, 3.9]], 2.05, false);
    anim("welcome", "fade", 0, 500);
    for (let i = 0; i < 3; i++) { anim("!!cat" + i, "zoom", 200 + i * 200, 450); anim("!!pig" + i, "zoom", 200 + i * 200, 450); anim("!!lbl" + i, "fade", 350 + i * 200, 400); }
    anim("names", "fade", 900, 500);
    s.addNotes("[about 5 s]  Thank you. We welcome your questions and suggestions.");
  }

  await pres.writeFile({ fileName: OUT });
  if (process.env.APPLY_THEME) {
    const { applyTheme } = require(process.env.APPLY_THEME);
    await applyTheme(OUT, THEME);
  }
  fs.writeFileSync(PLAN, JSON.stringify(plan, null, 2));
  console.log("wrote", OUT, "and", PLAN);
}
build().catch((e) => { console.error(e); process.exit(1); });
