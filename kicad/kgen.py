"""Tiny KiCad 7 schematic writer (no dependencies).

Places library symbols (copied from the installed KiCad libraries) and custom
block symbols, draws wires/labels/junctions, and writes a .kicad_sch file.
"""
import os
import re
import uuid as _uuid

KICAD_SYM = (os.environ.get("KICAD_SYMBOL_DIR") or os.environ.get("KICAD8_SYMBOL_DIR")
             or os.environ.get("KICAD7_SYMBOL_DIR") or "/usr/share/kicad/symbols")
TEXT = 1.27  # mm; build.py may raise this for print legibility


def uid():
    return str(_uuid.uuid4())


def _extract(lib, name):
    t = open(f"{KICAD_SYM}/{lib}.kicad_sym", encoding="utf-8").read()
    i = t.find(f'\n  (symbol "{name}"')
    if i < 0:
        raise KeyError(f"{lib}:{name}")
    j = i + 1
    depth = 0
    for k in range(j, len(t)):
        if t[k] == "(":
            depth += 1
        elif t[k] == ")":
            depth -= 1
            if depth == 0:
                return t[j:k + 1]


def _pins_from_block(text):
    """Return {pin_number: (x, y, name)} in library coordinates (y up)."""
    pins = {}
    for m in re.finditer(r'\(pin \w+ \w+\s*\(at ([-\d.]+) ([-\d.]+) [-\d.]+\)\s*\(length [\d.]+\)(?:\s*hide)?\s*'
                         r'\(name "([^"]*)".*?\(number "([^"]*)"', text, re.S):
        x, y, name, num = float(m.group(1)), float(m.group(2)), m.group(3), m.group(4)
        pins[num] = (x, y, name)
    return pins


class LibSymbol:
    def __init__(self, lib_id, text, pins, power=False):
        self.lib_id, self.text, self.pins, self.power = lib_id, text, pins, power


def stock(lib, name):
    raw = _extract(lib, name)
    text = raw.replace(f'(symbol "{name}"', f'(symbol "{lib}:{name}"', 1)
    return LibSymbol(f"{lib}:{name}", text, _pins_from_block(raw), power=(lib == "power"))


def _fmt(v):
    s = f"{v:.4f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def block_symbol(name, width, height, pins, body_text=None, text_at=(0, 0), text_size=None):
    """Custom rectangular block.

    pins: list of (pin_name, number, side, pos, etype); side in L/R/T/B;
    pos is the distance in mm from the top (L/R) or from the left (T/B) edge.
    width/height in mm (use multiples of 2.54 so pins land on the grid).
    """
    L = 2.54
    hw, hh = width / 2, height / 2
    lines = [f'(symbol "custom:{name}" (pin_numbers hide) (pin_names (offset 0.762)) (in_bom yes) (on_board yes)',
             f'  (property "Reference" "U" (at {_fmt(-hw)} {_fmt(hh + 1.27)} 0) (effects (font (size 1.27 1.27)) (justify left)))',
             f'  (property "Value" "{name}" (at {_fmt(-hw)} {_fmt(-hh - 1.27)} 0) (effects (font (size 1.27 1.27)) (justify left)))',
             '  (property "Footprint" "" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))',
             '  (property "Datasheet" "" (at 0 0 0) (effects (font (size 1.27 1.27)) hide))',
             f'  (symbol "{name}_0_1"',
             f'    (rectangle (start {_fmt(-hw)} {_fmt(hh)}) (end {_fmt(hw)} {_fmt(-hh)}) (stroke (width 0.254) (type default)) (fill (type background)))']
    if body_text:
        bt = body_text.replace("\n", "\\n")
        text_size = text_size or TEXT
        lines.append(f'    (text "{bt}" (at {_fmt(text_at[0])} {_fmt(text_at[1])} 0) (effects (font (size {text_size} {text_size}))))')
    lines.append('  )')
    lines.append(f'  (symbol "{name}_1_1"')
    libpins = {}
    for pname, num, side, pos, etype in pins:
        if side == "L":
            x, y, a = -hw - L, hh - pos, 0
        elif side == "R":
            x, y, a = hw + L, hh - pos, 180
        elif side == "T":
            x, y, a = -hw + pos, hh + L, 270
        else:
            x, y, a = -hw + pos, -hh - L, 90
        lines.append(f'    (pin {etype} line (at {_fmt(x)} {_fmt(y)} {a}) (length {L}) '
                     f'(name "{pname}" (effects (font (size {TEXT} {TEXT})))) (number "{num}" (effects (font (size {TEXT} {TEXT})))))')
        libpins[num] = (x, y, pname)
    lines.append('  )')
    lines.append(')')
    return LibSymbol(f"custom:{name}", "\n".join(lines), libpins)


def _xform(px, py, rot, mirror=None):
    """Library point (y up) -> schematic offset (y down) for KiCad rotation rot (deg CCW)."""
    x, y = px, -py
    if mirror == "x":   # mirror about horizontal axis
        y = -y
    elif mirror == "y":
        x = -x
    r = rot % 360
    if r == 0:
        return x, y
    if r == 90:
        return y, -x
    if r == 180:
        return -x, -y
    if r == 270:
        return -y, x
    raise ValueError(rot)


class Placed:
    def __init__(self, sym, ref, value, at, rot, mirror):
        self.sym, self.ref, self.value, self.at, self.rot, self.mirror = sym, ref, value, at, rot, mirror
        self.uuid = uid()
        self.extra_props = []

    def pin(self, key):
        """Absolute position of a pin by number or by name."""
        if key in self.sym.pins:
            px, py, _ = self.sym.pins[key]
        else:
            hits = [v for v in self.sym.pins.values() if v[2] == key]
            if len(hits) != 1:
                raise KeyError(f"{self.ref}: pin {key!r}")
            px, py, _ = hits[0]
        dx, dy = _xform(px, py, self.rot, self.mirror)
        return (round(self.at[0] + dx, 3), round(self.at[1] + dy, 3))


class Schematic:
    def __init__(self, project, title, paper="A3"):
        self.project, self.title, self.paper = project, title, paper
        self.uuid = uid()
        self.libs = {}
        self.items = []
        self.symbols = []
        self.comments = []

    def use(self, sym):
        self.libs[sym.lib_id] = sym
        return sym

    def place(self, sym, ref, value, at, rot=0, mirror=None, ref_at=None, val_at=None, hide_ref=False, hide_val=False):
        self.use(sym)
        p = Placed(sym, ref, value, at, rot, mirror)
        p.ref_at, p.val_at, p.hide_ref, p.hide_val = ref_at, val_at, hide_ref, hide_val
        self.symbols.append(p)
        return p

    def power(self, sym, at, rot=0, value=None, val_at=None):
        n = sum(1 for s in self.symbols if s.sym.power) + 1
        name = value or sym.lib_id.split(":")[1]
        is_gnd = name == "GND"
        val_at = val_at or (at[0] - 0.25 * 2.54 * len(name) * TEXT / 1.27, at[1] - 1.6 * 2.54)
        return self.place(sym, f"#PWR{n:03d}", name, at, rot, val_at=val_at, hide_val=is_gnd)

    def wire(self, *pts):
        for a, b in zip(pts, pts[1:]):
            if a == b:
                continue
            self.items.append(f'(wire (pts (xy {_fmt(a[0])} {_fmt(a[1])}) (xy {_fmt(b[0])} {_fmt(b[1])})) '
                              f'(stroke (width 0) (type default)) (uuid {uid()}))')

    def dashed(self, *pts):
        """Graphic (non-electrical) dashed line, e.g. a guard/shield indication."""
        for a, b in zip(pts, pts[1:]):
            self.items.append(f'(polyline (pts (xy {_fmt(a[0])} {_fmt(a[1])}) (xy {_fmt(b[0])} {_fmt(b[1])})) '
                              f'(stroke (width 0) (type dash)) (uuid {uid()}))')

    def junction(self, p):
        self.items.append(f'(junction (at {_fmt(p[0])} {_fmt(p[1])}) (diameter 0) (color 0 0 0 0) (uuid {uid()}))')

    def label(self, name, p, angle=0, justify="left bottom"):
        self.items.append(f'(label "{name}" (at {_fmt(p[0])} {_fmt(p[1])} {angle}) '
                          f'(effects (font (size {TEXT} {TEXT})) (justify {justify})) (uuid {uid()}))')

    def glabel(self, name, p, angle=0, shape="bidirectional"):
        just = "right" if angle == 180 else "left"
        self.items.append(f'(global_label "{name}" (shape {shape}) (at {_fmt(p[0])} {_fmt(p[1])} {angle}) '
                          f'(effects (font (size 1.27 1.27)) (justify {just})) (uuid {uid()}) '
                          f'(property "Intersheetrefs" "${{INTERSHEET_REFS}}" (at 0 0 0) (effects (font (size 1.27 1.27)) hide)))')

    def text(self, s, p, size=None, justify="left bottom"):
        size = size or TEXT
        s = s.replace('"', '\\"')
        self.items.append(f'(text "{s}" (at {_fmt(p[0])} {_fmt(p[1])} 0) '
                          f'(effects (font (size {size} {size})) (justify {justify})) (uuid {uid()}))')

    def no_connect(self, p):
        self.items.append(f'(no_connect (at {_fmt(p[0])} {_fmt(p[1])}) (uuid {uid()}))')

    def _symbol_sexpr(self, p):
        x, y = p.at
        mir = f" (mirror {p.mirror})" if p.mirror else ""
        rx, ry = p.ref_at or (x + 2.54, y - 2.54)
        vx, vy = p.val_at or (x + 2.54, y + 2.54)
        hide_r = " hide" if (p.hide_ref or p.sym.power) else ""
        hide_v = " hide" if p.hide_val else ""
        fa = p.rot % 180  # keep field text horizontal on rotated symbols
        out = [f'(symbol (lib_id "{p.sym.lib_id}") (at {_fmt(x)} {_fmt(y)} {p.rot}){mir} (unit 1)',
               f'  (in_bom yes) (on_board yes) (dnp no) (uuid {p.uuid})',
               f'  (property "Reference" "{p.ref}" (at {_fmt(rx)} {_fmt(ry)} {fa}) (effects (font (size {TEXT} {TEXT})) (justify left){hide_r}))',
               f'  (property "Value" "{p.value}" (at {_fmt(vx)} {_fmt(vy)} {fa}) (effects (font (size {TEXT} {TEXT})) (justify left){hide_v}))',
               f'  (property "Footprint" "" (at {_fmt(x)} {_fmt(y)} 0) (effects (font (size 1.27 1.27)) hide))',
               f'  (property "Datasheet" "~" (at {_fmt(x)} {_fmt(y)} 0) (effects (font (size 1.27 1.27)) hide))']
        for num in p.sym.pins:
            out.append(f'  (pin "{num}" (uuid {uid()}))')
        out.append(f'  (instances (project "{self.project}" (path "/{self.uuid}" (reference "{p.ref}") (unit 1))))')
        out.append(')')
        return "\n".join(out)

    def write(self, path, date="", rev="", company="", comments=()):
        tb = [f'(title_block (title "{self.title}") (date "{date}") (rev "{rev}") (company "{company}")']
        for i, c in enumerate(comments, 1):
            tb.append(f'  (comment {i} "{c}")')
        tb.append(')')
        parts = [f'(kicad_sch (version 20230121) (generator eeschema)',
                 f'(uuid {self.uuid})',
                 f'(paper "{self.paper}")',
                 "\n".join(tb),
                 '(lib_symbols',
                 *[s.text for s in self.libs.values()],
                 ')',
                 *self.items,
                 *[self._symbol_sexpr(p) for p in self.symbols],
                 '(sheet_instances (path "/" (page "1")))',
                 ')']
        with open(path, "w", encoding="utf-8") as f:
            f.write("\n".join(parts) + "\n")
