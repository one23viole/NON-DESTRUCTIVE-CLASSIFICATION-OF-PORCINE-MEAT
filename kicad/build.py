"""Generate the corrected device schematic (replacement for thesis Fig 3.7) as KiCad 7 files.

    python3 build.py            -> meatrics_wired.kicad_sch   (every connection drawn as a wire)
                                   meatrics_labels.kicad_sch  (power symbols + net labels)
    python3 build.py --no-opt   -> *_noopt.kicad_sch, the same without the optional parts

Both versions describe the same circuit; check.py compares their netlists.
Coordinates below are in grid units of 2.54 mm (100 mil); y grows downward.
"""
import sys
import kgen
from kgen import Schematic, stock, block_symbol, LibSymbol

kgen.TEXT = 1.5  # mm; larger than the KiCad default so the figure stays legible when scaled to a page

OPT = "--no-opt" not in sys.argv
SUFFIX = "" if OPT else "_noopt"
u = 2.54


def P(x, y):
    return (round(x * u, 3), round(y * u, 3))


# ---------------------------------------------------------------- symbols
R = stock("Device", "R")
RV = stock("Device", "R_Variable")
C = stock("Device", "C")
CP = stock("Device", "C_Polarized")
CELL = stock("Device", "Battery_Cell")
FUSE = stock("Device", "Fuse")
SPST = stock("Switch", "SW_SPST")
PUSH = stock("Switch", "SW_Push")
GND = stock("power", "GND")
P5 = stock("power", "+5V")
P33 = stock("power", "+3V3")


def B(name, w, h, pins, text, tx=0.0, ty=0.0):
    """Module block. pins: (name, side, position in grid units, electrical type).
    tx, ty: body-text offset from the centre in grid units (y down)."""
    return block_symbol(name, w * u, h * u,
                        [(n, str(i + 1), s, p * u, t) for i, (n, s, p, t) in enumerate(pins)],
                        text, (tx * u, -ty * u))


ESP = B("ESP32_NodeMCU-32S", 14, 16, [
    ("5V", "T", 2, "power_in"), ("3V3", "T", 10, "power_out"),
    ("GPIO21/SDA", "L", 3, "bidirectional"), ("GPIO22/SCL", "L", 5, "bidirectional"),
    ("GPIO18/SCK", "R", 3, "output"), ("GPIO23/MOSI", "R", 5, "output"), ("GPIO4/RST", "R", 7, "output"),
    ("GPIO2/DC", "R", 9, "output"), ("GPIO5/CS", "R", 11, "output"),
    ("GPIO27", "B", 2, "input"), ("GND", "B", 6, "power_in"), ("GPIO34", "B", 10, "input")],
    "ESP32\nNodeMCU-32S", -1.9, 1.0)
FDC = B("FDC1004_breakout", 10, 8, [
    ("VIN", "T", 5, "power_in"), ("GND", "B", 5, "power_in"),
    ("SHLD1", "L", 2, "no_connect"), ("CIN1", "L", 5, "passive"),
    ("SDA", "R", 3, "bidirectional"), ("SCL", "R", 5, "input")],
    "FDC1004\nbreakout", 0.4, 0.4)
MLX = B("MLX90614_GY-906", 10, 8, [
    ("VIN", "L", 2, "power_in"), ("GND", "B", 5, "power_in"),
    ("SDA", "R", 2, "bidirectional"), ("SCL", "R", 4, "input")],
    "MLX90614\n(GY-906)", 0, -0.7)
TFT = B("GC9A01_1.28in_LCD", 10, 16, [
    ("VCC", "T", 3, "power_in"), ("BLK", "T", 7, "input"), ("GND", "B", 5, "power_in"),
    ("SCL", "L", 3, "input"), ("SDA", "L", 5, "input"), ("RST", "L", 7, "input"),
    ("DC", "L", 9, "input"), ("CS", "L", 11, "input")],
    "GC9A01\n1.28 in\nround LCD", 1.2, 0)
CHG = B("IP2326_2S_charger", 10, 10, [
    ("B+", "R", 2, "passive"), ("BM", "R", 5, "passive"), ("B-", "R", 8, "passive")],
    "IP2326 2S\ncharger\n(USB-C 5 V in)", -0.8, 0)
BUCK = B("DC-DC_buck_5V", 8, 8, [
    ("IN+", "L", 2, "passive"), ("OUT+", "R", 2, "power_out"),
    ("IN-", "B", 2, "passive"), ("OUT-", "B", 6, "power_out")],
    "DC-DC buck\nset 5.0 V", 0, -0.6)

IDE = LibSymbol("custom:IDE", """(symbol "custom:IDE" (pin_numbers hide) (pin_names hide) (in_bom yes) (on_board yes)
  (property "Reference" "IDE" (at 6.35 2.54 0) (effects (font (size 1.27 1.27)) (justify left)))
  (property "Value" "IDE" (at 6.35 0 0) (effects (font (size 1.27 1.27)) (justify left)))
  (property "Footprint" "" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
  (property "Datasheet" "" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))
  (symbol "IDE_0_1"
    (rectangle (start -5.08 5.08) (end 5.08 -5.08) (stroke (width 0.254) (type default)) (fill (type background)))
    (polyline (pts (xy 0 5.08) (xy 0 3.81)) (stroke (width 0.254) (type default)) (fill (type none)))
    (polyline (pts (xy 0 -5.08) (xy 0 -3.81)) (stroke (width 0.254) (type default)) (fill (type none)))
    (polyline (pts (xy -3.81 3.81) (xy 3.81 3.81)) (stroke (width 0.254) (type default)) (fill (type none)))
    (polyline (pts (xy -3.81 -3.81) (xy 3.81 -3.81)) (stroke (width 0.254) (type default)) (fill (type none)))
    (polyline (pts (xy -3.175 3.81) (xy -3.175 -2.54)) (stroke (width 0.254) (type default)) (fill (type none)))
    (polyline (pts (xy -0.635 3.81) (xy -0.635 -2.54)) (stroke (width 0.254) (type default)) (fill (type none)))
    (polyline (pts (xy 1.905 3.81) (xy 1.905 -2.54)) (stroke (width 0.254) (type default)) (fill (type none)))
    (polyline (pts (xy -1.905 -3.81) (xy -1.905 2.54)) (stroke (width 0.254) (type default)) (fill (type none)))
    (polyline (pts (xy 0.635 -3.81) (xy 0.635 2.54)) (stroke (width 0.254) (type default)) (fill (type none)))
    (polyline (pts (xy 3.175 -3.81) (xy 3.175 2.54)) (stroke (width 0.254) (type default)) (fill (type none)))
    (text "+" (at 1.524 6.604 0) (effects (font (size 1.5 1.5))))
    (text "-" (at 1.524 -6.604 0) (effects (font (size 1.5 1.5))))
  )
  (symbol "IDE_1_1"
    (pin passive line (at 0 7.62 270) (length 2.54) (name "+" (effects (font (size 1.27 1.27)))) (number "1" (effects (font (size 1.27 1.27)))))
    (pin passive line (at 0 -7.62 90) (length 2.54) (name "-" (effects (font (size 1.27 1.27)))) (number "2" (effects (font (size 1.27 1.27)))))
  )
)""", {"1": (0, 7.62, "+"), "2": (0, -7.62, "-")})


def build(mode):
    wired = mode == "wired"
    title = "MEATRICS bio-capacitance device: corrected schematic (" + ("fully wired" if wired else "net labels") + ")"
    s = Schematic(f"meatrics_{mode}{SUFFIX}", title)
    W = s.wire

    def J(x, y):
        s.junction(P(x, y))

    def blk(sym, ref, value, x, y, rx, ry):
        return s.place(sym, ref, value, P(x, y), ref_at=P(rx, ry), hide_val=True)

    def two(sym, ref, value, x, y, rot=0, lx=None, ly=None):
        lx = x + 1.2 if lx is None else lx
        ly = y - 0.5 if ly is None else ly
        return s.place(sym, ref, value, P(x, y), rot, ref_at=P(lx, ly), val_at=P(lx, ly + 1.2))

    def gnd(x, y):
        s.power(GND, P(x, y))

    def p5(x, y):
        s.power(P5, P(x, y))

    def p33(x, y):
        s.power(P33, P(x, y))

    def lab(name, x, y, side):
        s.label(name, P(x, y), 0 if side == "right" else 180, "left bottom" if side == "right" else "right bottom")

    def hbus(y, xs):
        """Horizontal bus through the tap points xs (sorted); dots on interior taps."""
        for a, b in zip(xs, xs[1:]):
            W(P(a, y), P(b, y))
        for x in xs[1:-1]:
            J(x, y)

    # ======================================================== placement (shared)
    blk(CHG, "U5", "IP2326 2S charger module", 20, 14, 15.2, 8.4)
    two(CELL, "BT2", "3.7 V cell", 32, 13)
    two(CELL, "BT1", "3.7 V cell", 32, 16)
    s.text("2S pack, 7.4 V, with protection board:\\nP+/P- = output leads, BAL = balance lead", P(34.2, 20.4), size=1.1)
    s.text("P+", P(28.4, 10.6), size=1.2); s.text("BAL", P(28.0, 13.6), size=1.2); s.text("P-", P(28.4, 16.6), size=1.2)
    s.place(SPST, "SW1", "Power switch", P(43, 11), ref_at=P(41, 8.3), val_at=P(41, 9.3))
    if OPT:
        s.place(FUSE, "F1", "1 A (opt.)", P(37, 11), 90, ref_at=P(35.4, 8.3), val_at=P(35.4, 9.3))
        s.place(CP, "C1", "100uF (opt.)", P(60, 12.5), ref_at=P(61, 12.2), val_at=P(61, 13.4))
    blk(BUCK, "U6", "DC-DC buck module, 5 V out", 52, 13, 48.2, 8.4)

    blk(ESP, "U1", "ESP32 NodeMCU-32S", 73, 40, 66.2, 31.4)
    blk(FDC, "U2", "FDC1004 breakout (ProtoCentral)", 22, 36, 17.2, 31.4)
    blk(MLX, "U3", "MLX90614 GY-906 module", 22, 51, 17.2, 46.4)
    blk(TFT, "U4", "GC9A01 1.28in round LCD", 98, 40, 93.2, 31.4)
    s.place(IDE, "IDE1", "IDE sensor", P(13, 40), ref_at=P(10.6, 45.4), val_at=P(10.6, 46.6))

    two(RV, "R1", "FSR402", 80, 53.5)
    two(R, "R2", "10k", 80, 57.5)
    s.place(PUSH, "SW2", "Measure button", P(68, 53), 90, ref_at=P(65.2, 52.6), val_at=P(60.6, 53.8))
    if OPT:
        two(C, "C3", "100nF (opt.)", 85, 56.5)
        two(R, "R3", "4.7k (opt.)", 36, 30.5)
        two(R, "R4", "4.7k (opt.)", 45, 30.5)
        two(C, "C2", "10uF (opt.)", 107, 31.5)

    # SHLD1 is the FDC1004 active-shield output: drawn as a graphic to the electrode guard
    s.dashed(P(16, 34), P(13.5, 34))
    s.text("to guard /\\nshield (opt.)", P(14.9, 33.6), size=0.9, justify="right bottom")

    # ======================================================== wiring common to both versions
    # charger <-> 2S pack
    W(P(26, 11), P(32, 11)); J(32, 11)
    W(P(26, 14), P(32, 14)); J(32, 14)
    W(P(26, 17), P(32, 17)); J(32, 17)
    # pack + -> fuse -> switch -> buck IN+
    if OPT:
        W(P(32, 11), P(35.5, 11)); W(P(38.5, 11), P(41, 11))
    else:
        W(P(32, 11), P(41, 11))
    W(P(45, 11), P(47, 11))
    # buck OUT+
    if OPT:
        W(P(57, 11), P(60, 11)); J(60, 11); W(P(60, 11), P(68, 11))
    else:
        W(P(57, 11), P(68, 11))
    # IDE: + comb -> CIN1
    W(P(16, 37), P(13, 37))
    # FSR divider node, button
    W(P(80, 55), P(80, 56)); J(80, 56)
    if OPT:
        W(P(80, 55), P(85, 55)); J(80, 55)
    W(P(76, 49), P(76, 56), P(80, 56))      # GPIO34 -> divider node (direct in both versions)
    W(P(68, 49), P(68, 51))                 # GPIO27 -> button

    if wired:
        # ---------------- ground: power-row line (y 21), left trunk (x 6), bottom rail (y 62)
        W(P(32, 17), P(32, 21))
        W(P(50, 18), P(50, 21))
        W(P(54, 18), P(54, 21))
        hbus(21, [6, 32, 50, 54] + ([60] if OPT else []))
        if OPT:
            W(P(60, 14), P(60, 21))
        W(P(6, 21), P(6, 43)); J(6, 43); W(P(6, 43), P(6, 62))
        W(P(22, 41), P(22, 43), P(13, 43)); J(13, 43); W(P(13, 43), P(6, 43))
        hbus(62, [6, 22, 68, 72, 80] + ([85] if OPT else []) + [98] + ([107] if OPT else []))
        W(P(22, 56), P(22, 62))             # MLX GND
        W(P(68, 55), P(68, 62))             # button
        W(P(72, 49), P(72, 62))             # ESP GND
        W(P(80, 59), P(80, 62))             # R2
        W(P(98, 49), P(98, 62))             # LCD GND
        if OPT:
            W(P(85, 58), P(85, 62))         # C3
            W(P(107, 33), P(107, 62))       # C2

        # ---------------- +5V rail (y 24)
        W(P(68, 11), P(68, 24)); J(68, 24); W(P(68, 24), P(68, 31))
        W(P(22, 24), P(68, 24))
        W(P(22, 31), P(22, 24))
        # ---------------- +3V3 rail (y 27), left corridor (x 10), right corridor (x 104)
        hbus(27, [10] + ([36, 45] if OPT else []) + [76, 96, 100, 104])
        W(P(76, 31), P(76, 27))
        W(P(96, 31), P(96, 27)); W(P(100, 31), P(100, 27))
        W(P(16, 49), P(10, 49), P(10, 27))
        if OPT:
            W(P(104, 27), P(104, 30)); J(104, 30); W(P(104, 30), P(104, 52))
            W(P(104, 30), P(107, 30))
            W(P(36, 27), P(36, 29)); W(P(45, 27), P(45, 29))
        else:
            W(P(104, 27), P(104, 52))
        W(P(104, 52), P(80, 52))

        # ---------------- I2C bus
        hbus(35, [28, 30] + ([36] if OPT else []) + [65])
        hbus(37, [28, 32] + ([45] if OPT else []) + [65])
        W(P(28, 49), P(30, 49), P(30, 35))  # MLX SDA
        W(P(28, 51), P(32, 51), P(32, 37))  # MLX SCL
        if OPT:
            W(P(36, 32), P(36, 35)); W(P(45, 32), P(45, 37))
        # ---------------- SPI to the LCD
        for y in (35, 37, 39, 41, 43):
            W(P(81, y), P(92, y))
        # rail names
        s.text("+5V", P(23, 23.6)); s.text("+5V", P(22.4, 29.8), size=1.2)
        s.text("+3V3", P(11, 26.6)); s.text("GND", P(7, 61.6)); s.text("GND", P(7, 20.6))
    else:
        # ---------------- power symbols
        W(P(32, 17), P(32, 18.5)); gnd(32, 18.5)
        W(P(50, 18), P(50, 19)); gnd(50, 19)
        W(P(54, 18), P(54, 19)); gnd(54, 19)
        if OPT:
            W(P(60, 14), P(60, 15.5)); gnd(60, 15.5)
        W(P(68, 11), P(68, 9)); p5(68, 9)
        W(P(68, 31), P(68, 29.5)); p5(68, 29.5)
        W(P(76, 31), P(76, 29.5)); p33(76, 29.5)
        W(P(22, 31), P(22, 29.5)); p5(22, 29.5)
        W(P(16, 49), P(14, 49)); s.power(P33, P(14, 49), val_at=P(10.9, 48.7))
        W(P(96, 31), P(96, 29.5)); p33(96, 29.5)
        W(P(100, 31), P(100, 29.5)); p33(100, 29.5)
        W(P(80, 52), P(80, 51)); p33(80, 51)
        W(P(22, 41), P(22, 42)); gnd(22, 42)
        W(P(13, 43), P(13, 44)); gnd(13, 44)
        W(P(22, 56), P(22, 57)); gnd(22, 57)
        W(P(68, 55), P(68, 56)); gnd(68, 56)
        W(P(72, 49), P(72, 50.5)); gnd(72, 50.5)
        W(P(80, 59), P(80, 60)); gnd(80, 60)
        W(P(98, 49), P(98, 50)); gnd(98, 50)
        if OPT:
            W(P(85, 58), P(85, 59)); gnd(85, 59)
            W(P(36, 29), P(36, 28)); p33(36, 28)
            W(P(45, 29), P(45, 28)); p33(45, 28)
            W(P(36, 32), P(36, 33)); lab("SDA", 36, 33, "right")
            W(P(45, 32), P(45, 33)); lab("SCL", 45, 33, "right")
            W(P(107, 30), P(107, 29)); p33(107, 29)
            W(P(107, 33), P(107, 34)); gnd(107, 34)
        # ---------------- net labels
        for (x, y, n, side) in [(28, 35, "SDA", "right"), (28, 37, "SCL", "right"),
                                (28, 49, "SDA", "right"), (28, 51, "SCL", "right"),
                                (65, 35, "SDA", "left"), (65, 37, "SCL", "left")]:
            x2 = x + 2 if side == "right" else x - 2
            W(P(x, y), P(x2, y)); lab(n, x2, y, side)
        for y, n in [(35, "SCK"), (37, "MOSI"), (39, "TFT_RST"), (41, "TFT_DC"), (43, "TFT_CS")]:
            W(P(81, y), P(82, y)); lab(n, 82, y, "right")
            W(P(92, y), P(91, y)); lab(n, 91, y, "left")

    # ======================================================== notes
    n1 = ("(opt.) = optional protection part. " if OPT else "") + \
         "U2 VIN: +5V when the breakout has an on-board 3.3 V regulator (e.g. ProtoCentral); otherwise +3V3."
    n2 = "LCD pins SCL/SDA are SPI clock/data, not I2C. GPIO27 uses INPUT_PULLUP." + \
         (" Fit R3/R4 only if the modules have no I2C pull-ups." if OPT else "")
    n3 = "Connect U5 BM to the pack balance lead only if the charger module has a BM pad."
    s.text(n1, P(6, 66)); s.text(n2, P(6, 68)); s.text(n3, P(6, 70))

    out = f"meatrics_{mode}{SUFFIX}.kicad_sch"
    with open(out.replace(".kicad_sch", ".kicad_pro"), "w") as f:  # minimal project file; KiCad fills in defaults
        f.write('{"meta": {"filename": "%s", "version": 1}}\n' % out.replace(".kicad_sch", ".kicad_pro"))
    s.write(out, date="2026-12-10", rev="B", company="CTU BS CpE thesis: Carreon, Fabrique, Novo",
            comments=["Corrected wiring; replaces Fig 3.7 (rev A)."])
    return out


if __name__ == "__main__":
    for m in ("wired", "labels"):
        print(build(m))
