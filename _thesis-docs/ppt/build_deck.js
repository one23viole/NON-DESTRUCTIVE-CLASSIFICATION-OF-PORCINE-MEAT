// Builds MEATRICS_Mock_Proposal.pptx from the thesis content (Chapters 1-3).
// Run:  node build_deck.js            (needs pptxgenjs, react-icons, react, react-dom, sharp)
// Then: node <pptx-skill>/scripts/apply_theme.js MEATRICS_Mock_Proposal.pptx theme.json
//   or let this script call applyTheme itself when APPLY_THEME points at apply_theme.js.
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const gi = require("react-icons/gi");

const OUT = path.join(__dirname, "MEATRICS_Mock_Proposal.pptx");
const A = (f) => path.join(__dirname, "assets", f);

// ---------- theme ----------
const THEME = {
  name: "MEATRICS",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1C2430",   // body text
    lt1: "FFFFFF",
    dk2: "0F2436",   // deep navy (dark slides, titles)
    lt2: "EDF2F5",   // cool light gray (cards)
    accent1: "0E8A95", // MEATRICS teal
    accent2: "2F8F57", // piglet / immature (green)
    accent3: "A9740C", // market pig / prime (amber)
    accent4: "C2404E", // cull sow / mature (red)
    accent5: "4B4FA8", // device indigo
    accent6: "5F6B78", // slate (muted text)
    hlink: "0E8A95",
    folHlink: "4B4FA8",
  },
};
fs.writeFileSync(path.join(__dirname, "theme.json"), JSON.stringify(THEME, null, 2));
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = "MEATRICS - Mock Proposal Defense";
pres.subject = "Non-Destructive Classification of Porcine Meat According to Biological Age Categories Through Bio-Capacitance Sensing";
pres.author = "Carreon, Fabrique, Novo";
pres.company = "Cebu Technological University - Main Campus";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const SH = pres.shapes;

const CAT = [
  { key: "Piglet", group: "Immature", color: C.accent2, hex: HEX.accent2 },
  { key: "Market pig", group: "Prime", color: C.accent3, hex: HEX.accent3 },
  { key: "Cull sow", group: "Mature", color: C.accent4, hex: HEX.accent4 },
];

// ---------- layouts ----------
const FOOTER = "MEATRICS  ·  Mock Proposal Defense";
pres.defineSlideMaster({
  title: "TITLE_DARK",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.55, w: 7.6, h: 2.1,
      fontFace: THEME.headFontFace, fontSize: 28, bold: true, color: C.background1, align: "left", valign: "top", margin: 0 }, text: "" } },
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
  title: "SECTION_DARK",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 3.05, w: 11.7, h: 1.0,
      fontSize: 40, bold: true, color: C.background1, align: "left", valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.25, w: 11.0, h: 1.2,
      fontSize: 18, color: C.background2, align: "left", valign: "top", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.1, y: 6.95, w: 0.6, h: 0.3, fontSize: 10, color: C.background2, align: "right" },
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.38, w: 12.13, h: 0.85,
      fontSize: 34, bold: true, color: C.text2, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { text: { text: FOOTER, options: { x: 0.6, y: 7.0, w: 6.0, h: 0.3, fontSize: 10, color: C.accent6, margin: 0, valign: "middle" } } },
  ],
  slideNumber: { x: 12.13, y: 7.0, w: 0.6, h: 0.3, fontSize: 10, color: C.accent6, align: "right", margin: 0 },
});

// ---------- helpers ----------
const iconCache = {};
async function icon(Comp, hex = "FFFFFF") {
  const key = (Comp.displayName || Comp.name) + hex;
  if (iconCache[key]) return iconCache[key];
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + hex, size: 256 }));
  const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
  return (iconCache[key] = "image/png;base64," + buf.toString("base64"));
}
function imgSize(f) {
  // PNG width/height from the IHDR chunk
  const b = fs.readFileSync(A(f));
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}
// place an image inside a box, keeping aspect ratio; returns the placed rect
function fitImage(slide, file, x, y, w, h, opts = {}) {
  const s = imgSize(file);
  const r = s.w / s.h;
  let iw = w, ih = w / r;
  if (ih > h) { ih = h; iw = h * r; }
  const ix = opts.alignLeft ? x : x + (w - iw) / 2;
  const iy = opts.alignTop ? y : y + (h - ih) / 2;
  slide.addImage({ path: A(file), x: ix, y: iy, w: iw, h: ih, altText: opts.alt || file, objectName: opts.name || file });
  return { x: ix, y: iy, w: iw, h: ih };
}
function card(slide, x, y, w, h, fill = C.background2, name = "card") {
  slide.addShape(SH.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { type: "none" }, objectName: name });
}
async function iconDot(slide, Comp, x, y, d, fill, name = "icon") {
  slide.addShape(SH.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" }, objectName: name + " circle" });
  const p = d * 0.25;
  slide.addImage({ data: await icon(Comp), x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p, altText: name, objectName: name });
}
function numDot(slide, n, x, y, d, fill, size = 16) {
  slide.addShape(SH.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" }, objectName: "number " + n });
  slide.addText(String(n), { x, y, w: d, h: d, align: "center", valign: "middle", fontSize: size, bold: true,
    color: C.background1, margin: 0, isTextBox: true, objectName: "number text " + n });
}
function text(slide, t, o) {
  slide.addText(t, Object.assign({ isTextBox: true, margin: 0, valign: "top", fontSize: 14, color: C.text1 }, o));
}
function caption(slide, t, x, y, w) {
  text(slide, t, { x, y, w, h: 0.3, fontSize: 11, color: C.accent6, align: "center", italic: true, objectName: "caption" });
}
function arrow(slide, x1, y1, x2, y2, color = C.accent6, dash) {
  const o = { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
    line: { color, width: 1.5, endArrowType: "triangle", dashType: dash || "solid" }, objectName: "arrow" };
  if (x2 < x1) o.flipH = true;
  if (y2 < y1) o.flipV = true;
  slide.addShape(SH.LINE, o);
}
function seg(slide, x1, y1, x2, y2, color = C.accent6, dash) {
  slide.addShape(SH.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
    line: { color, width: 1.5, dashType: dash || "solid" }, objectName: "connector" });
}
const bullets = (items, o = {}) => items.map((t, i) => ({ text: t, options: Object.assign({ bullet: { indent: 16 }, paraSpaceAfter: 6, breakLine: i < items.length - 1 }, o) }));
const content = (section) => pres.addSlide({ masterName: "CONTENT", sectionTitle: section });

async function build() {
  // =====================================================================
  // OPENING
  // =====================================================================
  pres.addSection({ title: "Opening" });
  {
    const s = pres.addSlide({ masterName: "TITLE_DARK", sectionTitle: "Opening" });
    text(s, "MOCK PROPOSAL DEFENSE", { x: 0.8, y: 0.85, w: 7.0, h: 0.35, fontSize: 14, bold: true, color: C.accent1, charSpacing: 4 });
    text(s, "MEATRICS", { x: 0.8, y: 1.3, w: 7.0, h: 0.95, fontFace: THEME.headFontFace, fontSize: 54, bold: true, color: C.background1 });
    s.addText("Non-Destructive Classification of Porcine Meat According to Biological Age Categories Through Bio-Capacitance Sensing", { placeholder: "title" });
    text(s, [
      { text: "Carreon, Shaine Michael L.", options: { breakLine: true } },
      { text: "Fabrique, Al Vincent M.", options: { breakLine: true } },
      { text: "Novo, Glegel P.", options: {} },
    ], { x: 0.8, y: 4.85, w: 4.2, h: 1.0, fontSize: 16, color: C.background1, paraSpaceAfter: 2 });
    text(s, [
      { text: "Engr. Melvin Inajada", options: { bold: true, breakLine: true } },
      { text: "Thesis Adviser", options: {} },
    ], { x: 5.1, y: 4.85, w: 3.3, h: 0.7, fontSize: 16, color: C.background1 });
    text(s, "Department of Computer Engineering  ·  Cebu Technological University – Main Campus  ·  December 2026",
      { x: 0.8, y: 6.55, w: 11.7, h: 0.35, fontSize: 12, color: C.background2 });
    // three category circles: the deck's recurring motif
    const pos = [[9.05, 1.2], [10.75, 2.55], [9.05, 3.9]];
    for (let i = 0; i < 3; i++) {
      const [x, y] = pos[i];
      s.addShape(SH.OVAL, { x, y, w: 2.05, h: 2.05, fill: { color: CAT[i].color }, line: { type: "none" }, objectName: CAT[i].key + " circle" });
      s.addImage({ data: await icon(gi.GiPig), x: x + 0.68, y: y + 0.38, w: 0.7, h: 0.7, altText: "pig icon", objectName: "pig icon" });
      text(s, [
        { text: CAT[i].key, options: { bold: true, fontSize: 16, breakLine: true } },
        { text: CAT[i].group, options: { fontSize: 12 } },
      ], { x, y: y + 1.12, w: 2.05, h: 0.6, align: "center", color: C.background1 });
    }
    s.addNotes("Good morning. We are Shaine Carreon, Al Vincent Fabrique and Glegel Novo, with our adviser Engr. Melvin Inajada. Our proposed study is MEATRICS: the non-destructive classification of porcine meat according to biological age categories through bio-capacitance sensing. The three circles are the three categories we want to tell apart: piglets, regular market pigs and mature cull sows.");
  }

  {
    const s = content("Opening");
    s.addText("Presentation Outline", { placeholder: "title" });
    const parts = [
      ["01", "The Problem and Its Scope", ["Rationale", "Biological age categories", "Statement of the problem", "Objectives and significance", "Scope and limitations"]],
      ["02", "Review of Related Literature", ["Existing pork evaluation methods", "Why capacitance could reflect age", "Interdigitated electrode sensing", "Synthesis and research gap"]],
      ["03", "Methodology", ["Research workflow (IPO)", "Hardware and software design", "Samples, labels and setup", "Machine learning and statistics", "Tools and libraries"]],
    ];
    const w = 3.83, gap = 0.32;
    parts.forEach(([n, t, items], i) => {
      const x = 0.6 + i * (w + gap);
      card(s, x, 1.6, w, 5.0, C.background2, "outline card " + n);
      text(s, n, { x: x + 0.35, y: 1.9, w: 1.5, h: 0.75, fontFace: THEME.headFontFace, fontSize: 40, bold: true, color: C.accent1 });
      text(s, t, { x: x + 0.35, y: 2.75, w: w - 0.7, h: 0.85, fontFace: THEME.headFontFace, fontSize: 20, bold: true, color: C.text2 });
      text(s, bullets(items, { paraSpaceAfter: 12 }), { x: x + 0.35, y: 3.8, w: w - 0.6, h: 2.65, fontSize: 17, color: C.text1 });
    });
    s.addNotes("The presentation follows the three chapters of the manuscript: the problem and its scope, the review of related literature, and the methodology.");
  }

  // =====================================================================
  // 01 THE PROBLEM AND ITS SCOPE
  // =====================================================================
  const S1 = "The Problem and Its Scope";
  pres.addSection({ title: S1 });
  {
    const s = pres.addSlide({ masterName: "SECTION_DARK", sectionTitle: S1 });
    text(s, "01", { x: 0.8, y: 1.6, w: 3, h: 1.3, fontFace: THEME.headFontFace, fontSize: 80, bold: true, color: C.accent1 });
    s.addText("The Problem and Its Scope", { placeholder: "title" });
    s.addText("Rationale  ·  Statement of the problem  ·  Objectives  ·  Significance  ·  Scope and limitations", { placeholder: "body" });
    s.addNotes("Chapter 1: the problem and its scope.");
  }

  {
    const s = content(S1);
    s.addText("Rationale of the Study", { placeholder: "title" });
    const rows = [
      [gi.GiMeat, "Pork is a major protein source in the Philippines", "Evaluating its quality matters to consumers, vendors and the meat industry."],
      [fa.FaLayerGroup, "Age changes the meat", "A pig's biological age shapes its muscle, connective tissue, fat and water distribution."],
      [fa.FaEyeSlash, "Age is hard to see after cutting", "Once pork is divided into retail cuts, the source animal's age is difficult to judge by eye."],
      [fa.FaFlask, "Lab tests are slow or destructive", "Detailed laboratory methods often need sample preparation, special equipment or destroy the sample."],
    ];
    for (let i = 0; i < rows.length; i++) {
      const y = 1.6 + i * 1.28;
      await iconDot(s, rows[i][0], 0.6, y, 0.8, C.accent1, "rationale icon");
      text(s, [
        { text: rows[i][1], options: { bold: true, fontSize: 17, color: C.text2, breakLine: true } },
        { text: rows[i][2], options: { fontSize: 15 } },
      ], { x: 1.65, y: y - 0.02, w: 5.75, h: 1.1 });
    }
    card(s, 7.85, 1.6, 4.88, 5.0, C.text2, "proposal card");
    card(s, 8.15, 1.9, 4.28, 2.2, C.background1, "photo frame");
    fitImage(s, "pork_loin.png", 8.3, 2.0, 3.98, 2.0, { alt: "Pork loin (longissimus thoracis et lumborum)" });
    text(s, "WHAT WE PROPOSE", { x: 8.3, y: 4.35, w: 4.0, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 3 });
    text(s, "A non-destructive, objective way to classify pork by the source pig's biological age, using bio-capacitance sensing and machine learning.",
      { x: 8.3, y: 4.75, w: 4.0, h: 1.7, fontSize: 17, color: C.background1 });
    s.addNotes("Pork is an important protein source in the Philippines. The biological age of a pig is associated with changes in muscle development, connective tissue, fat and water, which affect the meat. But once pork is cut into retail portions, the age of the source animal is hard to tell by visual inspection, and visual judgment varies between evaluators. Laboratory procedures give more detail, but many require sample preparation, specialized equipment or destructive testing. Biological tissues have electrical and dielectric properties shaped by cell structure, water, proteins, lipids and ions, so we propose to investigate bio-capacitance as a non-destructive basis for classifying pork into piglet, market pig and cull sow categories.");
  }

  {
    const s = content(S1);
    s.addText("Three Biological Age Categories", { placeholder: "title" });
    const data = [
      ["1.5–3", "months", "20–30 kg", "Small muscle fibers, high moisture, negligible intramuscular fat, soluble collagen", "Lechon (whole-roasted pig)"],
      ["5–7", "months", "90–120 kg", "Fully grown fibers, moderate marbling, partially soluble collagen", "Fresh retail cuts and primal portions"],
      ["> 18", "months", "> 200 kg", "Maximum fiber size, lower moisture, heavy fat, insoluble cross-linked collagen", "Sausages, longganisa, canned meat"],
    ];
    const w = 3.83, gap = 0.32;
    for (let i = 0; i < 3; i++) {
      const x = 0.6 + i * (w + gap), d = data[i];
      card(s, x, 1.55, w, 5.15, C.background2, CAT[i].key + " card");
      s.addShape(SH.ROUNDED_RECTANGLE, { x, y: 1.55, w, h: 1.0, rectRadius: 0.12, fill: { color: CAT[i].color }, line: { type: "none" }, objectName: CAT[i].key + " header" });
      s.addShape(SH.RECTANGLE, { x, y: 2.3, w, h: 0.25, fill: { color: CAT[i].color }, line: { type: "none" }, objectName: CAT[i].key + " header base" });
      await iconDot(s, gi.GiPig, x + 0.3, 1.73, 0.64, C.text2, "pig icon");
      text(s, [
        { text: CAT[i].key, options: { bold: true, fontSize: 20, breakLine: true } },
        { text: CAT[i].group, options: { fontSize: 13 } },
      ], { x: x + 1.1, y: 1.68, w: w - 1.3, h: 0.8, color: C.background1, valign: "middle" });
      text(s, [
        { text: d[0] + " ", options: { fontFace: THEME.headFontFace, fontSize: 36, bold: true, color: CAT[i].color } },
        { text: d[1], options: { fontSize: 16, color: C.text1 } },
      ], { x: x + 0.3, y: 2.75, w: w - 0.6, h: 0.7, valign: "bottom" });
      text(s, "Live weight  " + d[2], { x: x + 0.3, y: 3.5, w: w - 0.6, h: 0.35, fontSize: 15, bold: true, color: C.text2 });
      text(s, "TISSUE", { x: x + 0.3, y: 4.05, w: 2, h: 0.25, fontSize: 11, bold: true, color: C.accent6, charSpacing: 2 });
      text(s, d[3], { x: x + 0.3, y: 4.32, w: w - 0.6, h: 1.15, fontSize: 14 });
      text(s, "MAIN USE", { x: x + 0.3, y: 5.55, w: 2, h: 0.25, fontSize: 11, bold: true, color: C.accent6, charSpacing: 2 });
      text(s, d[4], { x: x + 0.3, y: 5.82, w: w - 0.6, h: 0.7, fontSize: 14 });
    }
    s.addNotes("We classify pork into three biological age categories, based on Table 3.6. Immature: piglets at about 1.5 to 3 months and 20 to 30 kg, with small muscle fibers, high moisture, negligible intramuscular fat and soluble collagen; in the Philippines they mostly go to the lechon market. Prime: regular market pigs or fatteners at 5 to 7 months and 90 to 120 kg, the main source of fresh retail cuts. Mature: cull sows, breeding females removed from the herd, over 18 months and over 200 kg, with dense cross-linked collagen and more fat; their meat goes mainly to sausages, longganisa and canned products. These tissue differences are the biological basis for expecting different electrical responses.");
  }

  {
    const s = content(S1);
    s.addText("Statement of the Problem", { placeholder: "title" });
    text(s, "Identifying a pork sample's biological age category from the meat alone is difficult, and current approaches are either subjective, destructive, or aimed at a different question.",
      { x: 0.6, y: 1.55, w: 12.13, h: 0.85, fontSize: 18, color: C.text2 });
    const gaps = [
      [fa.FaEyeSlash, "Conventional methods fall short", "Visual assessment is subjective and varies between evaluators. Laboratory methods need destructive preparation, equipment, trained staff and time."],
      [fa.FaSearch, "Electrical studies target other questions", "Bioelectrical measurements of pork have focused on freshness, spoilage, carcass composition and quality, not the animal's age category."],
      [fa.FaThermometerHalf, "Readings depend on conditions", "Temperature, electrode contact, moisture and measurement location all affect electrical readings, so conditions must be standardized."],
    ];
    const w = 3.83, gap = 0.32;
    for (let i = 0; i < 3; i++) {
      const x = 0.6 + i * (w + gap);
      card(s, x, 2.6, w, 2.75, C.background2, "problem card");
      await iconDot(s, gaps[i][0], x + 0.3, 2.85, 0.65, C.accent4, "problem icon");
      text(s, gaps[i][1], { x: x + 1.1, y: 2.85, w: w - 1.3, h: 0.65, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
      text(s, gaps[i][2], { x: x + 0.3, y: 3.7, w: w - 0.6, h: 1.55, fontSize: 14 });
    }
    card(s, 0.6, 5.6, 12.13, 1.1, C.text2, "aim card");
    text(s, [
      { text: "AIM   ", options: { bold: true, color: C.accent1, charSpacing: 3 } },
      { text: "Develop a standard criterion and framework for classifying pork by the pig's biological age category, using a non-destructive bio-capacitance measurement system.", options: { color: C.background1 } },
    ], { x: 0.95, y: 5.6, w: 11.5, h: 1.1, fontSize: 16, valign: "middle" });
    s.addNotes("Being able to distinguish pork by the animal's age category supports meat classification, quality assessment, fair valuation and supply-chain transparency. Traditional visual and physical inspection is subjective, and laboratory methods require destructive preparation, specialized equipment, trained personnel and processing time. Modern bioimpedance and dielectric methods can examine tissue non-destructively, but in pork they have been used for freshness, spoilage, carcass composition and quality, not for the animal's biological age category. Electrical readings are also affected by temperature, electrode contact, moisture and location, so measurements must be standardized. Our aim is a standard criterion and framework for classifying pork by biological age category using a non-destructive bio-capacitance system.");
  }

  {
    const s = content(S1);
    s.addText("Objectives of the Study", { placeholder: "title" });
    const ob = [
      ["Develop", "a non-destructive bio-capacitance measurement system for measuring the electrical properties of pork samples from different biological age categories of pigs."],
      ["Establish", "classification criteria for distinguishing pork from piglets, regular market pigs and mature cull sows, based on bio-capacitance data from standardized experimental measurements."],
      ["Evaluate", "the performance of the system on three fronts:"],
    ];
    for (let i = 0; i < 3; i++) {
      const y = 1.6 + i * 1.22;
      numDot(s, i + 1, 0.6, y, 0.72, C.accent1, 20);
      text(s, [
        { text: ob[i][0] + " ", options: { bold: true, color: C.accent1 } },
        { text: ob[i][1], options: {} },
      ], { x: 1.6, y: y + 0.02, w: 11.1, h: 1.0, fontSize: 17 });
    }
    const ev = [
      [fa.FaBrain, "Classification model", "Accuracy, precision, recall, F1-score"],
      [fa.FaWaveSquare, "Measurement system", "Sensitivity, resolution, repeatability, consistency"],
      [fa.FaBalanceScale, "Classification criteria", "Validity, reliability, practical applicability"],
    ];
    const w = 3.6, gap = 0.27;
    for (let i = 0; i < 3; i++) {
      const x = 1.6 + i * (w + gap);
      card(s, x, 4.65, w, 1.95, C.background2, "evaluation card");
      await iconDot(s, ev[i][0], x + 0.25, 4.9, 0.6, C.accent5, "evaluation icon");
      text(s, ev[i][1], { x: x + 1.0, y: 4.9, w: w - 1.15, h: 0.6, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
      text(s, ev[i][2], { x: x + 0.25, y: 5.7, w: w - 0.5, h: 0.75, fontSize: 15 });
    }
    s.addNotes("Specifically, the study aims to: first, develop a non-destructive bio-capacitance measurement system for pork samples representing different biological age categories; second, establish classification criteria for piglets, regular market pigs and mature cull sows from bio-capacitance data collected under standardized measurements; and third, evaluate performance on three fronts: the classification model in terms of accuracy, precision, recall and F1-score; the measurement system in terms of sensitivity, resolution, repeatability and consistency; and the classification criteria in terms of validity, reliability and practical applicability.");
  }

  {
    const s = content(S1);
    s.addText("Significance of the Study", { placeholder: "title" });
    const ben = [
      [fa.FaStore, "Pork vendors and retailers", "A possible supplementary tool for evaluating pork, supporting more informed classification and pricing."],
      [fa.FaShoppingBasket, "Consumers", "Better information about pork characteristics, for more transparency and less uncertainty when buying."],
      [fa.FaUserShield, "Meat inspectors and regulators", "A basis for exploring additional pork assessment methods, subject to further validation."],
      [fa.FaBookOpen, "Future researchers", "A reference for developing bio-capacitance sensors and machine learning models for meat classification."],
    ];
    const w = 5.9, h = 2.35, gx = 0.33, gy = 0.3;
    for (let i = 0; i < 4; i++) {
      const x = 0.6 + (i % 2) * (w + gx), y = 1.6 + Math.floor(i / 2) * (h + gy);
      card(s, x, y, w, h, C.background2, "beneficiary card");
      await iconDot(s, ben[i][0], x + 0.35, y + 0.4, 0.85, C.accent1, "beneficiary icon");
      text(s, ben[i][1], { x: x + 1.5, y: y + 0.4, w: w - 1.8, h: 0.45, fontSize: 18, bold: true, color: C.text2 });
      text(s, ben[i][2], { x: x + 1.5, y: y + 0.9, w: w - 1.8, h: 1.25, fontSize: 15 });
    }
    s.addNotes("The study contributes to non-destructive pork evaluation in the Philippines. Pork vendors and retailers may gain a supplementary tool for classifying and pricing pork. Consumers may benefit from better information and transparency when buying. Meat inspectors and regulatory agencies may use the findings as a basis for exploring additional assessment methods, although practical use depends on further validation. And future researchers can use it as a reference for bio-capacitance sensors and machine learning in meat classification.");
  }

  {
    const s = content(S1);
    s.addText("Scope and Limitations", { placeholder: "title" });
    // scope: stat tiles
    text(s, "SCOPE", { x: 0.6, y: 1.5, w: 3, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 3 });
    const tiles = [
      ["90", "pork specimens, 30 per category"],
      ["5", "readings per specimen; the mean is the model input"],
      ["Loin", "fresh, chilled, never-frozen muscle"],
      ["4", ["models: SVM, RF,", "XGBoost, k-NN"]],
    ];
    for (let i = 0; i < 4; i++) {
      const x = 0.6 + (i % 2) * 2.95, y = 1.9 + Math.floor(i / 2) * 1.65;
      card(s, x, y, 2.75, 1.45, C.background2, "scope tile");
      text(s, tiles[i][0], { x: x + 0.25, y: y + 0.12, w: 2.3, h: 0.65, fontFace: THEME.headFontFace, fontSize: 30, bold: true, color: C.accent1 });
      const body = Array.isArray(tiles[i][1]) ? tiles[i][1].map((t, k, a) => ({ text: t, options: { breakLine: k < a.length - 1 } })) : tiles[i][1];
      text(s, body, { x: x + 0.25, y: y + 0.78, w: 2.35, h: 0.6, fontSize: 14 });
    }
    text(s, "Hardware: IDE + FDC1004 + ESP32, MLX90614 temperature, FSR402 force, GC9A01 display; data sent over BLE to a Flutter app with SQLite storage.",
      { x: 0.6, y: 5.3, w: 5.65, h: 1.3, fontSize: 14 });
    // limitations
    card(s, 6.7, 1.5, 6.03, 5.15, C.background2, "limitations card");
    text(s, "LIMITATIONS", { x: 7.0, y: 1.75, w: 3, h: 0.3, fontSize: 12, bold: true, color: C.accent4, charSpacing: 3 });
    text(s, bullets([
      "The FDC1004 excites at a fixed 25 kHz: single-frequency capacitance only, no multi-frequency characterization",
      "Tissue composition, moisture, temperature, electrode placement and contact force can affect readings",
      "90 specimens from purposive sampling; labels depend on verified source-animal records",
      "Loin only: no other cuts, frozen-thawed samples or other species",
      "Tests the feasibility of three categories, not exact age, freshness or food safety",
    ], { paraSpaceAfter: 12 }), { x: 7.0, y: 2.2, w: 5.45, h: 4.3, fontSize: 16 });
    s.addNotes("Scope: the system uses an interdigitated electrode, the FDC1004 capacitance-to-digital converter and an ESP32. The MLX90614 monitors sample temperature and the FSR402 monitors contact force. Data are shown on a GC9A01 round display and sent by Bluetooth Low Energy to a Flutter app that classifies and stores results in SQLite. We cover 90 specimens, 30 per category, mainly loin muscle, fresh, chilled and never frozen. Each specimen gets five repeated measurements, and the mean capacitance is the main input to SVM, Random Forest, XGBoost and k-NN. Limitations: the FDC1004 uses a fixed 25 kHz excitation, so this is single-frequency measurement; readings can be affected by composition, moisture, temperature, placement and contact force; the sample is 90 specimens from purposive sampling and depends on verified animal records; only loin is examined; and we test feasibility of three categories, not exact chronological age, freshness or food safety.");
  }

  // =====================================================================
  // 02 REVIEW OF RELATED LITERATURE
  // =====================================================================
  const S2 = "Review of Related Literature";
  pres.addSection({ title: S2 });
  {
    const s = pres.addSlide({ masterName: "SECTION_DARK", sectionTitle: S2 });
    text(s, "02", { x: 0.8, y: 1.6, w: 3, h: 1.3, fontFace: THEME.headFontFace, fontSize: 80, bold: true, color: C.accent1 });
    s.addText("Review of Related Literature", { placeholder: "title" });
    s.addText("Existing methods  ·  Electrical basis  ·  Interdigitated electrodes  ·  Research gap", { placeholder: "body" });
    s.addNotes("Chapter 2: review of related literature.");
  }

  {
    const s = content(S2);
    s.addText("Existing Pork Evaluation Methods", { placeholder: "title" });
    const hdr = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: 14 } });
    const yes = { text: "Yes", options: { color: C.accent2, bold: true, align: "center" } };
    const no = { text: "No", options: { color: C.accent4, bold: true, align: "center" } };
    const rows = [
      [hdr("Method"), Object.assign(hdr("Non-destructive"), {}), hdr("What it shows"), hdr("Limit for classifying by age")],
      ["Visual and physical grading", yes, "Color, marbling, firmness, pH", "Subjective; varies between evaluators"],
      ["Laboratory tests (shear force, texture, chemistry)", no, "Tenderness and composition", "Sample preparation, equipment, time"],
      ["Near-infrared spectroscopy", yes, "Composition from molecular vibrations", "Heavy preprocessing and calibration models"],
      ["Hyperspectral imaging", yes, "Spatial map of fat and contaminants", "Shows quality, not the age category"],
      ["Low-field NMR", yes, "Water states and mobility", "Fat and water signals overlap"],
      ["Computer vision", yes, "Color, texture and shape from images", "Surface features only"],
      ["Electrical / bioimpedance", yes, "Impedance and capacitance of tissue", "Used for freshness and spoilage, not age"],
    ];
    // highlight the last row: the basis of this study
    rows[7] = rows[7].map((c) => (typeof c === "string" ? { text: c, options: { fill: { color: C.background2 }, bold: true } } : { text: c.text, options: Object.assign({}, c.options, { fill: { color: C.background2 } }) }));
    s.addTable(rows, { x: 0.6, y: 1.55, w: 12.13, colW: [3.5, 1.75, 3.5, 3.38], fontSize: 14, color: C.text1,
      border: { type: "solid", pt: 0.75, color: "D5DDE3" }, rowH: 0.58, valign: "middle", margin: [0.04, 0.1, 0.04, 0.1], objectName: "methods table" });
    text(s, "Our study builds on the last row and asks a question it has not answered: can capacitance tell the age categories apart?",
      { x: 0.6, y: 6.4, w: 12.13, h: 0.45, fontSize: 14, italic: true, color: C.accent6 });
    s.addNotes("Pork is evaluated today in several ways. Visual and physical grading looks at color, marbling, firmness and pH, but depends on human judgment. Laboratory tests such as Warner-Bratzler shear force and texture profile analysis are gold standards but are destructive and slow. Near-infrared spectroscopy, hyperspectral imaging, low-field NMR and computer vision are non-destructive, but they address meat quality and composition; that does not mean they can identify the age category of the source animal. Electrical and bioimpedance methods are non-destructive and have been used for freshness, spoilage and freeze-thaw changes, which are different targets from biological age. That is the space our study works in.");
  }

  {
    const s = content(S2);
    s.addText("Why Capacitance Could Reflect Age", { placeholder: "title" });
    card(s, 0.6, 1.55, 5.3, 5.1, C.background2, "tissue card");
    text(s, "PORK AS AN ELECTRICAL MATERIAL", { x: 0.9, y: 1.8, w: 4.8, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2 });
    const tissue = [
      [fa.FaLayerGroup, "Cell membranes", "store charge like capacitors"],
      [fa.FaWaveSquare, "Fluids and ions", "conduct current like resistors"],
      [fa.FaCubes, "Water, protein, fat", "set the tissue's dielectric response"],
    ];
    for (let i = 0; i < 3; i++) {
      const y = 2.3 + i * 1.05;
      await iconDot(s, tissue[i][0], 0.9, y, 0.65, C.accent5, "tissue icon");
      text(s, [
        { text: tissue[i][1], options: { bold: true, color: C.text2, breakLine: true } },
        { text: tissue[i][2], options: {} },
      ], { x: 1.75, y: y - 0.02, w: 3.9, h: 0.8, fontSize: 15 });
    }
    text(s, "As a pig matures, its muscle fibers, collagen, fat and water change, so the tissue's capacitance may change too.",
      { x: 0.9, y: 5.5, w: 4.75, h: 1.0, fontSize: 14, italic: true, color: C.text2 });
    // expected trend (illustrative)
    text(s, "EXPECTED RESPONSE FROM THE LITERATURE", { x: 6.3, y: 1.6, w: 6.4, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2 });
    const tr = [
      [1.0, "Highest", "Very high free-water content"],
      [0.66, "Intermediate", "Mature membranes, moderate fat"],
      [0.36, "Lowest", "High fat excludes water; dense collagen"],
    ];
    for (let i = 0; i < 3; i++) {
      const y = 2.15 + i * 1.3;
      text(s, CAT[i].key, { x: 6.3, y, w: 1.6, h: 0.5, fontSize: 15, bold: true, color: CAT[i].color, valign: "middle" });
      s.addShape(SH.ROUNDED_RECTANGLE, { x: 7.95, y: y + 0.05, w: 4.75 * tr[i][0], h: 0.42, rectRadius: 0.08, fill: { color: CAT[i].color }, line: { type: "none" }, objectName: CAT[i].key + " expected bar" });
      text(s, tr[i][1], { x: 8.1, y: y + 0.05, w: 1.6, h: 0.42, fontSize: 13, bold: true, color: C.background1, valign: "middle" });
      text(s, tr[i][2], { x: 7.95, y: y + 0.55, w: 4.75, h: 0.35, fontSize: 13, color: C.text1 });
    }
    text(s, "Bar lengths are illustrative, not measured. Whether real readings follow this pattern is exactly what the study tests.",
      { x: 6.3, y: 6.0, w: 6.4, h: 0.6, fontSize: 12, italic: true, color: C.accent6 });
    s.addNotes("Biological tissue behaves electrically like a network of resistors and capacitors: intra- and extracellular fluids conduct, and cell membranes store charge. Water, proteins, lipids and ions shape the dielectric response. Table 2.3 of our review summarizes what the literature leads us to expect: piglet meat, with its very high free-water content, should show the highest capacitance; market pig meat intermediate values; and cull sow meat the lowest, because high lipid content excludes water and dense collagen restricts water mobility. These are expectations only. The bars are illustrative; the study is designed to test whether real measurements follow this pattern.");
  }

  {
    const s = content(S2);
    s.addText("Sensing with an Interdigitated Electrode", { placeholder: "title" });
    // comparison cards
    const cmp = [
      [fa.FaTimes, C.accent4, "Parallel-plate electrode", "Meat is cut to shape and sandwiched between two plates. Simple to calculate, but destructive and lab-bound."],
      [fa.FaCheck, C.accent2, "Interdigitated electrode (IDE)", "Two interlocking combs on one surface. Fringing fields arc up into meat resting on the sensor, so the sample stays intact."],
    ];
    for (let i = 0; i < 2; i++) {
      const y = 1.55 + i * 1.75;
      card(s, 0.6, y, 6.1, 1.55, C.background2, "electrode card");
      await iconDot(s, cmp[i][0], 0.85, y + 0.3, 0.6, cmp[i][1], "electrode verdict icon");
      text(s, [
        { text: cmp[i][2], options: { bold: true, fontSize: 16, color: C.text2, breakLine: true } },
        { text: cmp[i][3], options: { fontSize: 14 } },
      ], { x: 1.7, y: y + 0.22, w: 4.8, h: 1.25 });
    }
    // equation
    card(s, 0.6, 5.1, 6.1, 1.55, C.text2, "equation card");
    text(s, [
      { text: "C = ε", options: {} }, { text: "0", options: { subscript: true } },
      { text: " ε", options: {} }, { text: "r", options: { subscript: true } },
      { text: " · 2(N − 1) L · K(k) / K(k′)", options: {} },
    ], { x: 0.9, y: 5.25, w: 5.6, h: 0.55, fontFace: THEME.headFontFace, fontSize: 20, color: C.background1, valign: "middle" });
    text(s, "N fingers, overlap length L; k depends on finger width and spacing (Eq. 2.4)",
      { x: 0.9, y: 5.85, w: 5.6, h: 0.6, fontSize: 13, color: C.background2 });
    // IDE drawing (top view)
    const ox = 7.4, oy = 1.75, W = 5.0;
    card(s, 7.05, 1.55, 5.68, 5.1, C.background2, "IDE drawing card");
    s.addShape(SH.RECTANGLE, { x: ox, y: oy, w: W, h: 0.32, fill: { color: C.accent1 }, line: { type: "none" }, objectName: "IDE + bus" });
    s.addShape(SH.RECTANGLE, { x: ox, y: oy + 3.48, w: W, h: 0.32, fill: { color: C.accent5 }, line: { type: "none" }, objectName: "IDE - bus" });
    const n = 9, fw = 0.2, pitch = (W - 0.4) / (n - 1);
    for (let i = 0; i < n; i++) {
      const fx = ox + 0.2 + i * pitch - fw / 2;
      if (i % 2 === 0) s.addShape(SH.RECTANGLE, { x: fx, y: oy + 0.32, w: fw, h: 2.95, fill: { color: C.accent1 }, line: { type: "none" }, objectName: "IDE + finger" });
      else s.addShape(SH.RECTANGLE, { x: fx, y: oy + 0.53, w: fw, h: 2.95, fill: { color: C.accent5 }, line: { type: "none" }, objectName: "IDE - finger" });
    }
    text(s, [
      { text: "+ comb → FDC1004 CIN1", options: { bold: true, color: C.accent1, breakLine: true } },
      { text: "− comb → GND", options: { bold: true, color: C.accent5 } },
    ], { x: 7.4, y: 5.7, w: 5.0, h: 0.75, fontSize: 14 });
    s.addNotes("Two electrode types appear in the literature. Parallel-plate electrodes give simple, predictable capacitance, but the meat has to be cut into a precise shape and sandwiched between the plates, so the method is destructive and confined to the lab. An interdigitated electrode puts two interlocking combs on one insulating surface. Instead of passing straight through the sample, the electric field fringes up from the positive fingers into the meat lying on the sensor and back down to the negative fingers, so the sample stays intact. The IDE capacitance depends on the number of fingers, their overlap length, and the ratio of finger width to spacing, as in Eq. 2.4. In our device, the positive comb goes to the FDC1004 CIN1 input and the negative comb to ground.");
  }

  {
    const s = content(S2);
    s.addText("Synthesis and Research Gap", { placeholder: "title" });
    const f = [
      [gi.GiPig, "Biological age changes pork tissue", "muscle fibers, collagen, fat and water"],
      [fa.FaBolt, "Electrical measurements reflect tissue", "used for freshness, spoilage and quality"],
      [fa.FaBrain, "Machine learning classifies sensor data", "SVM, RF, XGBoost, k-NN and others"],
    ];
    text(s, "WHAT THE LITERATURE ESTABLISHES", { x: 0.6, y: 1.5, w: 6, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2 });
    for (let i = 0; i < 3; i++) {
      const y = 1.95 + i * 1.55;
      card(s, 0.6, y, 5.9, 1.3, C.background2, "foundation card");
      await iconDot(s, f[i][0], 0.85, y + 0.28, 0.74, C.accent1, "foundation icon");
      text(s, [
        { text: f[i][1], options: { bold: true, fontSize: 16, color: C.text2, breakLine: true } },
        { text: f[i][2], options: { fontSize: 14 } },
      ], { x: 1.85, y: y + 0.22, w: 4.5, h: 0.9 });
      arrow(s, 6.55, y + 0.65, 7.15, 4.25, C.accent6);
    }
    card(s, 7.2, 1.95, 5.53, 4.4, C.text2, "gap card");
    text(s, "THE GAP", { x: 7.55, y: 2.25, w: 4, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 3 });
    text(s, "No study has directly classified pork by the source pig's biological age category using bio-capacitance.",
      { x: 7.55, y: 2.65, w: 4.85, h: 1.6, fontFace: THEME.headFontFace, fontSize: 20, bold: true, color: C.background1 });
    text(s, "This study builds the measuring system, collects readings from all three categories, and tests whether they support classification criteria and a reliable model.",
      { x: 7.55, y: 4.45, w: 4.85, h: 1.7, fontSize: 15, color: C.background2 });
    s.addNotes("The reviewed studies give us three foundations: biological age is associated with changes in pork tissue; electrical and dielectric measurements carry information about tissue characteristics; and machine learning can classify sensor data. But no reviewed study shows that bio-capacitance can reliably distinguish pork from piglets, market pigs and cull sows. Results from freshness, spoilage, marination or freeze-thaw work cannot simply be transferred to age classification, because the targets and conditions differ, and capacitance can also be affected by breed, fat, moisture and anatomical location. So our contribution is to investigate bio-capacitance specifically for biological age, with the sensor's own sensitivity, resolution, repeatability and consistency evaluated alongside the classifier.");
  }

  // =====================================================================
  // 03 METHODOLOGY
  // =====================================================================
  const S3 = "Methodology";
  pres.addSection({ title: S3 });
  {
    const s = pres.addSlide({ masterName: "SECTION_DARK", sectionTitle: S3 });
    text(s, "03", { x: 0.8, y: 1.6, w: 3, h: 1.3, fontFace: THEME.headFontFace, fontSize: 80, bold: true, color: C.accent1 });
    s.addText("Methodology", { placeholder: "title" });
    s.addText("Workflow  ·  Hardware and software  ·  Samples and labels  ·  Experimental setup  ·  Models and analysis", { placeholder: "body" });
    s.addNotes("Chapter 3: methodology.");
  }

  {
    const s = content(S3);
    s.addText("Research Workflow (IPO)", { placeholder: "title" });
    const cols = [
      ["INPUT", C.accent5, fa.FaWaveSquare, ["Capacitance measurements from pork samples of the three biological age categories: piglets, regular market pigs and mature cull sows"]],
      ["PROCESS", C.accent1, fa.FaCogs, ["Processing and analysis of the collected measurements", "Applying classification models to find patterns linked to each age category"]],
      ["OUTPUT", C.accent2, fa.FaCheck, ["A functional bio-capacitance sensing system", "A bio-capacitance dataset from the three pork categories", "Verified age information paired with the measurements"]],
    ];
    const w = 3.7, gap = 0.515, cy = 1.85, ch = 4.4;
    for (let i = 0; i < 3; i++) {
      const x = 0.6 + i * (w + gap);
      card(s, x, cy, w, ch, C.background2, cols[i][0] + " card");
      await iconDot(s, cols[i][2], x + 0.35, cy + 0.3, 0.8, cols[i][1], cols[i][0] + " icon");
      text(s, cols[i][0], { x: x + 1.35, y: cy + 0.3, w: 2.2, h: 0.8, fontFace: THEME.headFontFace, fontSize: 24, bold: true, color: cols[i][1], valign: "middle" });
      text(s, bullets(cols[i][3], { paraSpaceAfter: 12 }), { x: x + 0.35, y: cy + 1.4, w: w - 0.6, h: ch - 1.6, fontSize: 16 });
      if (i < 2) {
        s.addShape(SH.CHEVRON, { x: x + w + 0.12, y: cy + ch / 2 - 0.25, w: 0.28, h: 0.5, fill: { color: C.accent6 }, line: { type: "none" }, objectName: "flow arrow" });
      }
    }
    s.addNotes("Table 3.1 summarizes the workflow. The input is capacitance measurements from pork samples of the three age categories. The process covers processing and analysis of those measurements and applying classification models to find patterns associated with each category. The outputs are a functional bio-capacitance sensing system, a measurement dataset from the three categories, and verified age information paired with the measurements.");
  }

  {
    const s = content(S3);
    s.addText("Device Design", { placeholder: "title" });
    fitImage(s, "exploded_view.png", 0.6, 1.5, 7.6, 5.0, { alt: "Exploded view of the MEATRICS handheld device with labeled components" });
    caption(s, "Exploded view of the device (Fig. 3.2)", 0.6, 6.55, 7.6);
    const parts = [
      ["ESP32 microcontroller", "control, display, BLE"], ["FDC1004", "capacitance-to-digital, I²C"], ["IDE", "interdigitated sensing electrode"],
      ["MLX90614", "IR surface temperature"], ["FSR402", "contact force"], ["GC9A01", "1.28-inch round display, SPI"],
      ["7.4 V LiPo battery", "portable power"], ["IP2326", "Type-C 2S charger"], ["DC-DC buck", "regulated 5 V"],
      ["Power switch", "on / off"], ["Push button", "starts a measurement"],
    ];
    for (let i = 0; i < parts.length; i++) {
      const y = 1.5 + i * 0.465;
      numDot(s, i + 1, 8.6, y + 0.04, 0.36, C.accent1, 11);
      text(s, [
        { text: parts[i][0], options: { bold: true, color: C.text2 } },
        { text: "  " + parts[i][1], options: { color: C.accent6 } },
      ], { x: 9.1, y, w: 3.63, h: 0.44, fontSize: 14, valign: "middle" });
    }
    s.addNotes("This is the exploded view of the handheld device. (1) The ESP32 is the main controller: it reads the FDC1004 over I2C, processes temperature and force, drives the display and sends data over BLE. (2) The FDC1004 converts the capacitance seen by (3) the interdigitated electrode into digital values. (4) The MLX90614 measures the sample's surface temperature without contact. (5) The FSR402 confirms consistent contact pressure before a reading is accepted. (6) The 1.28-inch GC9A01 round display shows status and readings over SPI. Power comes from (7) a 7.4 V LiPo battery charged by (8) an IP2326 Type-C 2S charger, with (9) a buck converter for the 5 V supply, (10) a power switch and (11) a push button that starts a measurement.");
  }

  {
    const s = content(S3);
    s.addText("Device Dimensions", { placeholder: "title" });
    const r1 = fitImage(s, "left_view.png", 0.6, 1.5, 5.6, 4.85, { alt: "Left-side view of the device with dimensions" });
    caption(s, "Left-side view (Fig. 3.3)", 0.6, 6.45, 5.6);
    fitImage(s, "front_rear_view.png", 6.5, 1.5, 6.23, 4.85, { alt: "Front and rear views of the device with dimensions" });
    caption(s, "Front and rear views (Fig. 3.6)", 6.5, 6.45, 6.23);
    s.addNotes("The device is a pistol-grip handheld unit made of pre-built modules in a 3D-printed housing. The left-side view shows the top and bottom covers, the grip, the power switch and the measure button; the front and rear views show the round display, the MLX90614 and FSR402 openings and the IDE window. The full set of dimensioned views is in Figures 3.3 to 3.6 of the manuscript.");
  }

  {
    const s = content(S3);
    s.addText("Schematic Diagram", { placeholder: "title" });
    const r = fitImage(s, "schematic.png", 0.6, 1.45, 9.7, 5.25, { alignLeft: true, alt: "Schematic diagram of the device, all connections drawn as wires" });
    caption(s, "Schematic of the device, all connections drawn as wires (Fig. 3.7)", r.x, r.y + r.h + 0.05, r.w);
    const nx = r.x + r.w + 0.35, nw = 12.73 - nx;
    card(s, nx, 1.45, nw, 5.25, C.background2, "schematic notes card");
    text(s, "KEY CONNECTIONS", { x: nx + 0.2, y: 1.7, w: nw - 0.4, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2 });
    text(s, bullets([
      "IDE + comb to CIN1, − comb to GND",
      "Buck 5 V feeds the ESP32 5V pin only",
      "ESP32 3V3 feeds the sensors and display",
      "Shared I²C bus: GPIO21 SDA, GPIO22 SCL",
      "FSR402 divider on GPIO34; button on GPIO27",
    ], { paraSpaceAfter: 8 }), { x: nx + 0.2, y: 2.1, w: nw - 0.35, h: 4.4, fontSize: 14 });
    s.addNotes("The schematic shows every connection as a drawn wire. Power: the IP2326 charger feeds a 2S 7.4 V pack, which goes through the power switch to a DC-DC buck converter set to 5.0 V; the 5 V output feeds only the ESP32's 5V pin, and the ESP32's 3.3 V rail feeds the MLX90614 and the display. The IDE's positive comb goes to the FDC1004 CIN1 input and the negative comb to ground, because the FDC1004 measures each CIN pin against ground. The FDC1004 and MLX90614 share the I2C bus on GPIO21 (SDA) and GPIO22 (SCL). The display uses SPI on GPIO18, 23, 4, 2 and 5. The FSR402 forms a divider with a 10 k resistor into GPIO34, and the measure button is on GPIO27 with an internal pull-up. Note: the FDC1004 breakout's VIN goes on +5V if the board has its own 3.3 V regulator; otherwise on +3V3.");
  }

  {
    const s = content(S3);
    s.addText("System Block Diagram", { placeholder: "title" });
    const box = (x, y, w, h, t, o = {}) => {
      s.addShape(SH.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.06, fill: { color: o.fill || C.background1 },
        line: { color: o.line || C.accent6, width: 1 }, objectName: "block " + t.split("\n")[0] });
      text(s, t, { x, y, w, h, align: "center", valign: "middle", fontSize: o.size || 13, bold: !!o.bold, color: o.color || C.text1, objectName: "block label" });
    };
    const group = (x, y, w, h, label) => {
      s.addShape(SH.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: C.background2 }, line: { type: "none" }, objectName: "group " + label });
      text(s, label.toUpperCase(), { x: x + 0.2, y: y + 0.08, w: w - 0.4, h: 0.28, fontSize: 11, bold: true, color: C.accent1, charSpacing: 2 });
    };
    // power row
    group(0.6, 1.45, 12.13, 1.15, "Power");
    const pw = ["USB-C 5 V input", "IP2326 2S charger", "2S LiPo 7.4 V (protected)", "Power switch", "DC-DC buck, 5.0 V out"];
    const bw = 2.05, bg = 0.32, bx0 = 0.85;
    pw.forEach((t, i) => {
      const x = bx0 + i * (bw + bg);
      box(x, 1.85, bw, 0.55, t);
      if (i < pw.length - 1) arrow(s, x + bw, 2.125, x + bw + bg, 2.125);
    });
    // sensing group
    group(0.6, 2.85, 4.75, 3.9, "Sensing");
    box(0.8, 3.3, 1.6, 0.75, "Interdigitated\nelectrode (IDE)");
    box(2.75, 3.3, 2.4, 0.75, "FDC1004 capacitance-\nto-digital  [I²C]");
    arrow(s, 2.4, 3.675, 2.75, 3.675);
    box(2.75, 4.2, 2.4, 0.7, "MLX90614 IR\ntemperature  [I²C]");
    box(2.75, 5.05, 2.4, 0.7, "FSR402 force sensor\n[ADC, GPIO34]");
    box(2.75, 5.9, 2.4, 0.65, "Measure button\n[GPIO27]");
    // control
    group(5.75, 2.85, 2.75, 3.9, "Control");
    box(5.95, 3.3, 2.35, 3.25, "ESP32\n(NodeMCU-32S)\n\nacquisition, filtering, baseline correction, contact and temperature checks",
      { fill: C.accent1, line: C.accent1, color: C.background1, size: 13 });
    [3.675, 4.55, 5.4, 6.225].forEach((y) => arrow(s, 5.15, y, 5.95, y));
    // 5 V supply into the ESP32 (dashed)
    const buckX = bx0 + 4 * (bw + bg) + bw / 2;
    seg(s, buckX, 2.4, buckX, 2.72, C.accent1, "dash");
    seg(s, 7.125, 2.72, buckX, 2.72, C.accent1, "dash");
    arrow(s, 7.125, 2.72, 7.125, 3.3, C.accent1, "dash");
    text(s, "5 V", { x: 7.25, y: 2.85, w: 0.6, h: 0.3, fontSize: 11, bold: true, color: C.accent1 });
    // display
    group(8.9, 2.85, 3.83, 1.25, "Display");
    box(9.1, 3.25, 3.43, 0.65, "GC9A01 1.28-inch round LCD  [SPI]");
    arrow(s, 8.3, 3.575, 9.1, 3.575);
    // mobile app
    group(8.9, 4.3, 3.83, 2.45, "Mobile app (Flutter)");
    box(9.1, 4.7, 3.43, 0.5, "BLE receiver");
    box(9.1, 5.4, 3.43, 0.5, "ML classifier (model chosen in app)");
    box(9.1, 6.1, 3.43, 0.5, "SQLite storage");
    arrow(s, 10.815, 5.2, 10.815, 5.4);
    arrow(s, 10.815, 5.9, 10.815, 6.1);
    arrow(s, 8.3, 4.95, 9.1, 4.95, C.accent5);
    text(s, "Bluetooth LE", { x: 8.3, y: 4.62, w: 0.8, h: 0.3, fontSize: 10, bold: true, color: C.accent5, align: "center" });
    s.addNotes("The block diagram groups the system into power, sensing, control, display and the mobile app. Power flows from USB-C through the IP2326 charger into the protected 2S pack, then the power switch and the buck converter, which supplies 5 V to the ESP32. On the sensing side, the IDE feeds the FDC1004, which reports over I2C together with the MLX90614; the FSR402 goes to the ESP32's ADC and the measure button to a GPIO. The ESP32 handles acquisition, filtering, baseline correction and the contact and temperature checks, drives the round display over SPI, and sends readings by Bluetooth Low Energy to the Flutter app, where the selected model classifies the sample and results are stored in SQLite.");
  }

  {
    const s = content(S3);
    s.addText("Software Design", { placeholder: "title" });
    const comps = [
      [fa.FaMicrochip, "ESP32 firmware", "Initializes the sensors; acquires capacitance, temperature and force; filters and baseline-corrects readings"],
      [fa.FaBluetoothB, "BLE link", "Sends each accepted reading from the device to the phone, no cable needed"],
      [fa.FaMobileAlt, "Flutter app", "Connects to the device, shows readings and results, saves and reviews history"],
      [fa.FaBrain, "ML classifier", "Uses the mean of five readings to predict immature, prime or mature"],
      [fa.FaDatabase, "SQLite logging", "Stores readings, specimen info, timestamps and results offline; exports CSV"],
    ];
    const w = 2.2, gap = 0.283;
    for (let i = 0; i < comps.length; i++) {
      const x = 0.6 + i * (w + gap);
      card(s, x, 1.75, w, 4.6, C.background2, "software card");
      await iconDot(s, comps[i][0], x + (w - 0.95) / 2, 2.1, 0.95, C.accent1, "software icon");
      text(s, comps[i][1], { x: x + 0.15, y: 3.25, w: w - 0.3, h: 0.7, fontSize: 17, bold: true, color: C.text2, align: "center", valign: "middle" });
      text(s, comps[i][2], { x: x + 0.22, y: 4.05, w: w - 0.44, h: 2.15, fontSize: 15 });
      if (i < comps.length - 1) arrow(s, x + w + 0.03, 2.575, x + w + gap - 0.03, 2.575, C.accent6);
    }
    text(s, "Data flows left to right, from sensor initialization to the stored classification result.",
      { x: 0.6, y: 6.5, w: 12.13, h: 0.35, fontSize: 13, italic: true, color: C.accent6 });
    s.addNotes("The software has five parts. The ESP32 firmware initializes the FDC1004, MLX90614, FSR402 and display, acquires the readings, and applies basic filtering and baseline correction. BLE carries the data wirelessly to the phone. The Flutter app connects to the device, shows capacitance and temperature, and presents and saves results. The machine learning module uses the representative value from five repeated measurements to predict immature, prime or mature. SQLite stores readings, specimen information, timestamps and results locally without needing the internet.");
  }

  {
    const s = content(S3);
    s.addText("Mobile App: Onboarding and Home", { placeholder: "title" });
    const r1 = fitImage(s, "onboarding.png", 0.6, 1.5, 6.6, 4.85, { alt: "MEATRICS app onboarding screens" });
    caption(s, "Onboarding pages (Fig. 3.9)", r1.x, r1.y + r1.h + 0.08, r1.w);
    const r2 = fitImage(s, "homepage.png", 7.5, 1.5, 2.45, 4.95, { alt: "MEATRICS app homepage" });
    caption(s, "Homepage (Fig. 3.10)", r2.x - 0.2, r2.y + r2.h + 0.08, r2.w + 0.4);
    text(s, "HOMEPAGE", { x: 10.25, y: 1.6, w: 2.4, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2 });
    const items = ["Connection status", "Signal strength gauge (dBm)", "Signal description", "Start assessment", "View history", "View samples", "Settings"];
    items.forEach((t, i) => {
      const y = 2.05 + i * 0.6;
      numDot(s, i + 1, 10.25, y, 0.36, C.accent1, 11);
      text(s, t, { x: 10.75, y: y - 0.05, w: 1.98, h: 0.5, fontSize: 14, valign: "middle" });
    });
    s.addNotes("On first launch, the onboarding pages introduce the app and ask the user to enable Bluetooth so the phone can pair with the ESP32 device; Get Started leads to the main interface. The homepage has seven elements: the connection status, a gauge for signal strength in dBm, a description of that signal strength, Start Assessment, View History, View Samples, and Settings at the top right.");
  }

  {
    const s = content(S3);
    s.addText("Mobile App: Results and Records", { placeholder: "title" });
    const r1 = fitImage(s, "evaluation.png", 0.6, 1.5, 6.3, 4.85, { alt: "Evaluation page showing piglet, market pig and cull sow results" });
    caption(s, "Evaluation page (Fig. 3.11)", r1.x, r1.y + r1.h + 0.08, r1.w);
    const r2 = fitImage(s, "history.png", 7.4, 1.5, 2.45, 4.95, { alt: "Readings history page" });
    caption(s, "Readings history (Fig. 3.13)", r2.x - 0.25, r2.y + r2.h + 0.08, r2.w + 0.5);
    const r3 = fitImage(s, "model_select.png", 10.2, 1.5, 2.5, 4.95, { alt: "Model selection page" });
    caption(s, "Model selection (Fig. 3.15)", r3.x - 0.25, r3.y + r3.h + 0.08, r3.w + 0.5);
    s.addNotes("The evaluation page shows the capacitance reading in picofarads, the contact-pressure status that confirms the reading is reliable, and an evaluation card with the predicted category, for example PIGLET, MARKET PIG or CULL SOW. The user can save the result or start a new test. The readings history lists every test grouped by date and sortable by date, sample or category, each with its capacitance, label, time, reading ID and color-coded category. The model selection page lets the user choose the machine learning model used for inference and shows each model's metrics.");
  }

  {
    const s = content(S3);
    s.addText("Mobile App Operation Flow", { placeholder: "title" });
    const r = fitImage(s, "app_flowchart.png", 0.6, 1.45, 12.13, 5.15, { alt: "Mobile application operation flowchart" });
    caption(s, "Mobile application operation flowchart (Fig. 3.18)", r.x, r.y + r.h + 0.05, r.w);
    s.addNotes("The user launches the app, enables Bluetooth and selects the ESP32 device, then starts an assessment, selects or enters the specimen ID, receives the readings, and the app calculates the mean capacitance and applies the selected trained model. The predicted age category is displayed, and the user can save the result and view it in the history, or start a new assessment.");
  }

  {
    const s = content(S3);
    s.addText("Pork Samples and Data Design", { placeholder: "title" });
    const st = [["90", "pork specimens", "30 per category"], ["5", "readings per specimen", "for repeatability"], ["450", "total readings", "150 per category"], ["1", "muscle: the loin", "longissimus thoracis et lumborum"]];
    const w = 2.85, gap = 0.243;
    st.forEach((d, i) => {
      const x = 0.6 + i * (w + gap);
      card(s, x, 1.55, w, 1.95, C.background2, "sample stat");
      text(s, d[0], { x: x + 0.3, y: 1.7, w: w - 0.6, h: 0.85, fontFace: THEME.headFontFace, fontSize: 44, bold: true, color: C.accent1 });
      text(s, [
        { text: d[1], options: { bold: true, color: C.text2, breakLine: true } },
        { text: d[2], options: { color: C.accent6 } },
      ], { x: x + 0.3, y: 2.6, w: w - 0.5, h: 0.8, fontSize: 14 });
    });
    text(s, "HANDLING AND CONDITIONS", { x: 0.6, y: 3.85, w: 6, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2 });
    text(s, bullets([
      "Purposive sampling; each specimen preferably from a different pig, so specimens are independent observations",
      "Fresh, chilled, never-frozen pork; about 4 °C storage and a fixed post-mortem interval (provisional, set after piloting)",
      "Temperature, time since slaughter, location and handling recorded at every test",
      "A pilot test with a few samples per category comes first",
    ], { paraSpaceAfter: 7 }), { x: 0.6, y: 4.25, w: 8.0, h: 2.55, fontSize: 15 });
    fitImage(s, "pork_loin.png", 9.0, 3.85, 3.73, 2.3, { alt: "Pork loin" });
    caption(s, "Pork loin, the sampling site (Fig. 3.1)", 9.0, 6.25, 3.73);
    s.addNotes("We will use purposive sampling to obtain 90 pork specimens, 30 from each category, as in Table 3.2. Each specimen should preferably come from a different identifiable pig so that specimens are independent biological observations; if two specimens come from one animal, that link is documented. Each specimen gets five repeated readings, for 450 readings in total (Table 3.3); the repeated readings measure repeatability and are not counted as extra samples. Samples come from the loin muscle, fresh, chilled and never frozen, with storage at about 4 degrees C and a consistent post-mortem interval as provisional conditions to be confirmed by a pilot test. Tissue temperature, time since slaughter, location and handling are recorded for every measurement.");
  }

  {
    const s = content(S3);
    s.addText("Criteria for Labeling Age Categories", { placeholder: "title" });
    const hdr = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 } } });
    const rows = [[hdr("Category"), hdr("Swine group"), hdr("Age range"), hdr("Typical live weight"), hdr("Production and reproductive status")]];
    const body = [
      ["Immature", "Piglets", "1.5 to 3 months", "20 to 30 kg", "Early development; raised for lechon"],
      ["Prime", "Regular market pigs (fatteners)", "5 to 7 months", "90 to 120 kg", "Grower-finisher stage; standard retail pork"],
      ["Mature", "Mature cull sows", "> 18 months", "> 200 kg", "Former breeding females removed from the herd"],
    ];
    body.forEach((r, i) => rows.push([
      { text: r[0], options: { bold: true, color: C.background1, fill: { color: CAT[i].color } } },
      r[1], r[2], r[3], r[4],
    ]));
    s.addTable(rows, { x: 0.6, y: 1.55, w: 12.13, colW: [1.6, 2.75, 1.85, 1.95, 3.98], fontSize: 14, color: C.text1,
      border: { type: "solid", pt: 0.75, color: "D5DDE3" }, rowH: [0.5, 0.72, 0.72, 0.72], valign: "middle", margin: [0.04, 0.1, 0.04, 0.1], objectName: "labeling table" });
    const rules = [
      [fa.FaBookOpen, "Labels come from farm records", "chronological age, production history, live weight and reproductive status"],
      [fa.FaFilter, "Unclear records are excluded", "specimens with missing or conflicting records stay out of the dataset"],
      [fa.FaLink, "Readings inherit one label", "a specimen's five readings share its label and are not separate samples"],
      [fa.FaLayerGroup, "No data leakage", "specimens from the same pig stay in the same train or test partition"],
    ];
    const w = 5.9, h = 1.05;
    for (let i = 0; i < 4; i++) {
      const x = 0.6 + (i % 2) * (w + 0.33), y = 4.5 + Math.floor(i / 2) * (h + 0.2);
      card(s, x, y, w, h, C.background2, "labeling rule");
      await iconDot(s, rules[i][0], x + 0.22, y + 0.2, 0.62, C.accent1, "rule icon");
      text(s, [
        { text: rules[i][1], options: { bold: true, color: C.text2, breakLine: true } },
        { text: rules[i][2], options: {} },
      ], { x: x + 1.05, y: y + 0.12, w: w - 1.2, h: 0.85, fontSize: 14 });
    }
    s.addNotes("Each specimen is labeled immature, prime or mature from verified information about the source animal: farm records, chronological age, production history, live weight when available, and reproductive status, following Table 3.6. Piglets are supported by records of early development and lechon production; market pigs by market-weight status; cull sows by reproductive history and culling status. Specimens with insufficient or conflicting records are excluded. The five readings from one specimen inherit its label and are not treated as separate biological samples, and during evaluation all measurements from the same source animal stay in the same partition to prevent data leakage.");
  }

  {
    const s = content(S3);
    s.addText("Hardware Setup and Measurement", { placeholder: "title" });
    const r1 = fitImage(s, "hardware_setup.png", 0.6, 1.45, 4.9, 5.15, { alt: "Device pressed against a pork chop at the target area" });
    caption(s, "Hardware setup (Fig. 3.19)", r1.x, r1.y + r1.h + 0.05, r1.w);
    const r2 = fitImage(s, "measure_flowchart.png", 5.9, 1.45, 6.83, 5.15, { alt: "Hardware measurement process flowchart" });
    caption(s, "Hardware measurement process (Fig. 3.20)", r2.x, r2.y + r2.h + 0.05, r2.w);
    s.addNotes("Before testing, the device is initialized and baseline-calibrated. The probe is positioned at the designated location on the specimen. The ESP32 checks contact force from the FSR402 and temperature from the MLX90614; if contact is not acceptable, the probe is adjusted. It then acquires capacitance from the FDC1004, validates each reading, and repeats until the required readings are complete, then sends them over BLE. Each specimen gets five repeated readings, accepted only when the contact and stability conditions are met.");
  }

  {
    const s = content(S3);
    s.addText("Data Transmission and Storage", { placeholder: "title" });
    const r = fitImage(s, "data_flowchart.png", 0.6, 1.45, 6.7, 5.15, { alignLeft: true, alt: "Data transmission and storage process flowchart" });
    caption(s, "Data transmission and storage process (Fig. 3.22)", r.x, r.y + r.h + 0.05, r.w);
    const hdr = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 } } });
    const rows = [[hdr("Field sent over BLE"), hdr("Description")],
      ["Measurement ID", "Unique ID of the reading"], ["Capacitance", "Measured capacitance in pF"], ["Temperature", "Surface temperature in °C"],
      ["Contact status", "Whether probe contact meets the condition"], ["Timestamp", "Date and time of measurement"], ["Specimen ID", "Identifier of the pork sample"],
      ["Predicted category", "Immature, prime or mature"]];
    const tx = r.x + r.w + 0.4, tw = 12.73 - tx;
    s.addTable(rows, { x: tx, y: 1.55, w: tw, colW: [tw * 0.42, tw * 0.58], fontSize: 14, color: C.text1,
      border: { type: "solid", pt: 0.75, color: "D5DDE3" }, rowH: 0.52, valign: "middle", margin: [0.04, 0.1, 0.04, 0.1], objectName: "fields table" });
    text(s, "Records go to SQLite on the phone, linked by specimen ID, and export to CSV for analysis.",
      { x: tx, y: 5.95, w: tw, h: 0.7, fontSize: 14, italic: true, color: C.accent6 });
    s.addNotes("The ESP32 receives capacitance from the FDC1004 over I2C, performs baseline correction, filtering and validation, and transmits accepted readings over BLE. Each transmission carries the capacitance value, measurement identifier and status information (Table 3.4). The app groups the five readings under the specimen ID, calculates the mean, and the selected model predicts the category. Records are stored in SQLite with the animal ID, specimen ID, reading ID, raw and processed capacitance, temperature, measurement number, timestamp, verified category and predicted category (Table 3.5), and can be exported to CSV.");
  }

  {
    const s = content(S3);
    s.addText("Candidate Machine Learning Models", { placeholder: "title" });
    const m = [
      ["Support Vector Machine", "SVM", "Finds the boundary with the widest margin between classes; RBF kernel for non-linear patterns.", "Tuned: C and kernel parameters; features scaled on training data only"],
      ["Random Forest", "RF", "Many decision trees, each on random samples and features, vote on the class.", "Tuned: number of trees and maximum depth, by cross-validation"],
      ["Extreme Gradient Boosting", "XGBoost", "Trees built one after another, each correcting the last; L1 and L2 regularization curb overfitting.", "Tuned: learning rate, maximum depth and number of estimators"],
      ["k-Nearest Neighbors", "k-NN", "Assigns the majority class among the k closest training samples by Euclidean distance (Eq. 3.1).", "Tuned: k and distance settings; features scaled"],
    ];
    const w = 5.9, h = 2.38;
    m.forEach((d, i) => {
      const x = 0.6 + (i % 2) * (w + 0.33), y = 1.5 + Math.floor(i / 2) * (h + 0.22);
      card(s, x, y, w, h, C.background2, d[1] + " card");
      s.addShape(SH.ROUNDED_RECTANGLE, { x: x + 0.3, y: y + 0.3, w: 1.5, h: 0.55, rectRadius: 0.08, fill: { color: C.accent5 }, line: { type: "none" }, objectName: d[1] + " tag" });
      text(s, d[1], { x: x + 0.3, y: y + 0.3, w: 1.5, h: 0.55, fontSize: 15, bold: true, color: C.background1, align: "center", valign: "middle" });
      text(s, d[0], { x: x + 2.0, y: y + 0.3, w: w - 2.2, h: 0.55, fontSize: 17, bold: true, color: C.text2, valign: "middle" });
      text(s, d[2], { x: x + 0.3, y: y + 1.0, w: w - 0.6, h: 0.75, fontSize: 14 });
      text(s, d[3], { x: x + 0.3, y: y + 1.75, w: w - 0.6, h: 0.5, fontSize: 13, color: C.accent6, italic: true });
    });
    text(s, "Input to every model: one record per specimen, its mean capacitance from five readings, labeled with the verified category.",
      { x: 0.6, y: 6.55, w: 12.13, h: 0.35, fontSize: 13, bold: true, color: C.text2 });
    s.addNotes("We compare four supervised classifiers. SVM finds the boundary that maximizes the margin between classes; we will consider the RBF kernel because the relationship between tissue and capacitance may not be linear, with the regularization and kernel parameters chosen by validation and scaling fitted on the training data only. Random Forest combines many decision trees trained on random samples and feature subsets and takes a majority vote. XGBoost builds trees sequentially, each correcting the errors of the previous ones, with L1 and L2 regularization, tuned by five-fold cross-validation. k-NN assigns the majority class among the k nearest training samples using Euclidean distance. Because the FDC1004 measures at a single fixed frequency, the input is one representative mean capacitance per specimen.");
  }

  {
    const s = content(S3);
    s.addText("Model Training and Selection", { placeholder: "title" });
    const steps = [
      ["Clean", "Check missing, invalid and mislabeled readings"],
      ["Summarize", "Mean of five readings per specimen; raw kept for repeatability"],
      ["Split", "Stratified 80 / 20 by specimen; same-pig specimens together"],
      ["Tune", "Five-fold cross-validation on the training set"],
      ["Test", "Run the chosen model once on the held-out 20%"],
      ["Report", "Accuracy, precision, recall, F1, confusion matrix"],
    ];
    const w = 1.86, gap = 0.194;
    steps.forEach((d, i) => {
      const x = 0.6 + i * (w + gap);
      card(s, x, 1.55, w, 2.9, C.background2, "pipeline step");
      numDot(s, i + 1, x + 0.25, 1.8, 0.55, C.accent1, 16);
      text(s, d[0], { x: x + 0.25, y: 2.5, w: w - 0.4, h: 0.4, fontSize: 17, bold: true, color: C.text2 });
      text(s, d[1], { x: x + 0.25, y: 2.95, w: w - 0.35, h: 1.4, fontSize: 14 });
      if (i < steps.length - 1) arrow(s, x + w + 0.01, 2.075, x + w + gap - 0.01, 2.075, C.accent6);
    });
    // split bar
    text(s, "HOW THE 90 SPECIMENS ARE USED", { x: 0.6, y: 4.65, w: 8, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 2 });
    const bx = 0.6, by = 5.1, bw = 12.13, trW = bw * 0.8;
    for (let k = 0; k < 5; k++) {
      s.addShape(SH.RECTANGLE, { x: bx + k * trW / 5, y: by, w: trW / 5, h: 0.7, fill: { color: C.accent1 }, line: { color: C.background1, width: 2 }, objectName: "fold " + (k + 1) });
      text(s, "Fold " + (k + 1), { x: bx + k * trW / 5, y: by, w: trW / 5, h: 0.7, fontSize: 14, bold: true, color: C.background1, align: "center", valign: "middle" });
    }
    s.addShape(SH.RECTANGLE, { x: bx + trW, y: by, w: bw - trW, h: 0.7, fill: { color: C.accent4 }, line: { color: C.background1, width: 2 }, objectName: "test partition" });
    text(s, "Test", { x: bx + trW, y: by, w: bw - trW, h: 0.7, fontSize: 14, bold: true, color: C.background1, align: "center", valign: "middle" });
    text(s, "Training, about 80% (≈ 72 specimens): each fold takes a turn as the validation set", { x: bx, y: by + 0.8, w: trW - 1.4, h: 0.35, fontSize: 14, color: C.text1 });
    text(s, "About 20% (≈ 18), unseen in training", { x: bx + trW - 1.3, y: by + 0.8, w: bw - trW + 1.3, h: 0.35, fontSize: 14, color: C.text1, align: "right" });
    s.addNotes("Before training, the data are checked for missing values, invalid measurements and inconsistent specimen IDs. The five readings per specimen are summarized into a mean capacitance; the raw readings are kept for the repeatability analysis. The specimen-level data are split before model selection: about 80 percent for training and 20 percent for final testing, stratified so each category is represented, with all specimens from the same pig in the same partition. With 90 specimens, that is roughly 72 for training and 18 for testing. Five-fold cross-validation inside the training set compares the four models and picks their settings. The chosen model is then evaluated once on the untouched test set, reporting accuracy, precision, recall, F1-score and a confusion matrix, interpreted in light of the number of specimens.");
  }

  {
    const s = content(S3);
    s.addText("Statistical Analysis", { placeholder: "title" });
    const box = (x, y, w, h, t, fill, color, name, bold) => {
      s.addShape(SH.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { type: "none" }, objectName: name });
      text(s, t, { x: x + 0.1, y, w: w - 0.2, h, fontSize: 15, bold: !!bold, color, align: "center", valign: "middle" });
    };
    box(0.6, 2.75, 2.6, 1.3, "Mean capacitance per specimen, by category", C.background2, C.text2, "stats input", true);
    arrow(s, 3.2, 3.4, 3.65, 3.4);
    s.addShape(SH.DIAMOND, { x: 3.65, y: 2.45, w: 2.5, h: 1.9, fill: { color: C.accent5 }, line: { type: "none" }, objectName: "assumption check" });
    text(s, "ANOVA assumptions met?", { x: 4.05, y: 2.95, w: 1.7, h: 0.9, fontSize: 14, bold: true, color: C.background1, align: "center", valign: "middle" });
    seg(s, 4.9, 2.45, 4.9, 1.95); arrow(s, 4.9, 1.95, 6.6, 1.95);
    text(s, "Yes", { x: 5.0, y: 1.6, w: 0.6, h: 0.3, fontSize: 13, bold: true, color: C.accent2 });
    box(6.6, 1.55, 2.6, 0.8, "One-way ANOVA", C.accent1, C.background1, "anova", true);
    seg(s, 4.9, 4.35, 4.9, 4.85); arrow(s, 4.9, 4.85, 6.6, 4.85);
    text(s, "No", { x: 5.0, y: 4.45, w: 0.6, h: 0.3, fontSize: 13, bold: true, color: C.accent4 });
    box(6.6, 4.45, 2.6, 0.8, "Kruskal–Wallis test", C.accent1, C.background1, "kruskal", true);
    arrow(s, 9.2, 1.95, 9.75, 3.05); arrow(s, 9.2, 4.85, 9.75, 3.75);
    s.addShape(SH.ROUNDED_RECTANGLE, { x: 9.75, y: 2.6, w: 2.98, h: 1.6, rectRadius: 0.08, fill: { color: C.background2 }, line: { type: "none" }, objectName: "post hoc" });
    text(s, [
      { text: "If significant at α = 0.05", options: { bold: true, breakLine: true } },
      { text: "a post hoc test finds which groups differ", options: {} },
    ], { x: 9.9, y: 2.6, w: 2.68, h: 1.6, fontSize: 15, color: C.text2, align: "center", valign: "middle" });
    card(s, 0.6, 5.65, 12.13, 1.0, C.text2, "interpretation card");
    text(s, "A significant group difference does not by itself prove that individual samples can be classified. The classification results remain the main evidence.",
      { x: 0.95, y: 5.65, w: 11.45, h: 1.0, fontSize: 15, color: C.background1, valign: "middle" });
    s.addNotes("Statistical analysis checks whether mean capacitance differs among the three categories before we look at classification. We use one-way ANOVA if its distribution and variance assumptions hold, and the Kruskal-Wallis test as the nonparametric alternative if they do not. If the overall test is significant at alpha 0.05, a post hoc test identifies which categories differ. A significant difference between group means does not by itself show that individual samples can be classified accurately, so the classification results remain the primary basis for evaluating the system.");
  }

  {
    const s = content(S3);
    s.addText("Tools and Libraries", { placeholder: "title" });
    const g = [
      [fa.FaMicrochip, "Device firmware", [["Wire.h", "I²C communication"], ["ProtoCentral FDC1004", "capacitance readings"], ["MLX90614 driver", "surface temperature"], ["TFT_eSPI", "GC9A01 display"], ["ESP32 BLE", "BLE to the app"]]],
      [fa.FaMobileAlt, "Mobile app", [["Flutter", "user interface"], ["flutter_blue_plus", "BLE connection to the ESP32"], ["sqflite", "SQLite storage"]]],
      [fa.FaPython, "Data and machine learning", [["Python + VS Code", "development environment"], ["NumPy, pandas", "numbers and dataset handling"], ["scikit-learn", "SVM, RF, k-NN, scaling, CV, metrics"], ["XGBoost", "gradient-boosted trees"]]],
    ];
    const w = 3.83, gap = 0.32;
    for (let i = 0; i < 3; i++) {
      const x = 0.6 + i * (w + gap);
      card(s, x, 1.55, w, 5.1, C.background2, "tools card");
      await iconDot(s, g[i][0], x + 0.3, 1.8, 0.75, C.accent1, "tools icon");
      text(s, g[i][1], { x: x + 1.2, y: 1.8, w: w - 1.4, h: 0.75, fontSize: 18, bold: true, color: C.text2, valign: "middle" });
      g[i][2].forEach((it, k) => {
        text(s, [
          { text: it[0], options: { bold: true, color: C.text2, breakLine: true } },
          { text: it[1], options: { color: C.accent6 } },
        ], { x: x + 0.3, y: 2.85 + k * 0.74, w: w - 0.5, h: 0.7, fontSize: 14 });
      });
    }
    s.addNotes("For the firmware we use Wire.h for I2C, the ProtoCentral FDC1004 library, an MLX90614 driver, TFT_eSPI for the round display and the ESP32 BLE library. The Flutter app uses flutter_blue_plus for BLE and sqflite for SQLite. The data and machine learning work is in Python in VS Code, with NumPy and pandas for data handling, scikit-learn for SVM, Random Forest, k-NN, scaling, cross-validation and metrics, and the XGBoost library for gradient boosting.");
  }

  // =====================================================================
  // CLOSING
  // =====================================================================
  pres.addSection({ title: "Closing" });
  {
    const s = pres.addSlide({ masterName: "CLOSING_DARK", sectionTitle: "Closing" });
    text(s, "MEATRICS", { x: 0.8, y: 1.3, w: 7.0, h: 0.5, fontSize: 16, bold: true, color: C.accent1, charSpacing: 4 });
    s.addText("Thank you", { placeholder: "title" });
    text(s, "We welcome your questions and suggestions.", { x: 0.8, y: 3.2, w: 7.6, h: 0.5, fontSize: 20, color: C.background2 });
    text(s, "Carreon, Shaine Michael L.  ·  Fabrique, Al Vincent M.  ·  Novo, Glegel P.", { x: 0.8, y: 5.6, w: 11.7, h: 0.4, fontSize: 15, color: C.background1 });
    text(s, "Adviser: Engr. Melvin Inajada  ·  BS Computer Engineering, CTU – Main Campus", { x: 0.8, y: 6.05, w: 11.7, h: 0.4, fontSize: 13, color: C.background2 });
    const pos = [[9.05, 1.2], [10.75, 2.55], [9.05, 3.9]];
    for (let i = 0; i < 3; i++) {
      const [x, y] = pos[i];
      s.addShape(SH.OVAL, { x, y, w: 2.05, h: 2.05, fill: { color: CAT[i].color }, line: { type: "none" }, objectName: CAT[i].key + " circle" });
      s.addImage({ data: await icon(gi.GiPig), x: x + 0.68, y: y + 0.38, w: 0.7, h: 0.7, altText: "pig icon", objectName: "pig icon" });
      text(s, [
        { text: CAT[i].key, options: { bold: true, fontSize: 16, breakLine: true } },
        { text: CAT[i].group, options: { fontSize: 12 } },
      ], { x, y: y + 1.12, w: 2.05, h: 0.6, align: "center", color: C.background1 });
    }
    s.addNotes("Thank you. We welcome the panel's questions and suggestions.");
  }

  await pres.writeFile({ fileName: OUT });
  if (process.env.APPLY_THEME) {
    const { applyTheme } = require(process.env.APPLY_THEME);
    await applyTheme(OUT, THEME);
  }
  console.log("wrote", OUT);
}

build().catch((e) => { console.error(e); process.exit(1); });
