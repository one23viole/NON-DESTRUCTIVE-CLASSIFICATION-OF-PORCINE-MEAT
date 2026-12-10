"""Check the generated schematics against the intended circuit.

    python3 check.py

Exports a netlist from each .kicad_sch with kicad-cli, then
  1. compares every version against the intended netlist below, and
  2. confirms the wired and the net-label versions are electrically identical.
Exit code 0 = all match.
"""
import re
import subprocess
import sys

EXPECTED = {
    "+5V": {"U6.OUT+", "U1.5V", "U2.VIN", "C1.1"},
    "+3V3": {"U1.3V3", "U3.VIN", "U4.VCC", "U4.BLK", "R1.1", "R3.1", "R4.1", "C2.1"},
    "GND": {"U5.B-", "BT1.2", "U6.IN-", "U6.OUT-", "U1.GND", "U2.GND", "U3.GND", "U4.GND",
            "IDE1.-", "R2.2", "SW2.1", "C1.2", "C3.2", "C2.2"},
    "VBAT": {"U5.B+", "BT2.1", "F1.1"},
    "VBAT_FUSED": {"F1.2", "SW1.1"},
    "VBAT_SW": {"SW1.2", "U6.IN+"},
    "MID": {"U5.BM", "BT2.2", "BT1.1"},
    "SDA": {"U1.GPIO21/SDA", "U2.SDA", "U3.SDA", "R3.2"},
    "SCL": {"U1.GPIO22/SCL", "U2.SCL", "U3.SCL", "R4.2"},
    "CIN1": {"U2.CIN1", "IDE1.+"},
    "FSR": {"U1.GPIO34", "R1.2", "R2.1", "C3.1"},
    "BTN": {"U1.GPIO27", "SW2.2"},
    "SCK": {"U1.GPIO18/SCK", "U4.SCL"},
    "MOSI": {"U1.GPIO23/MOSI", "U4.SDA"},
    "TFT_RST": {"U1.GPIO4/RST", "U4.RST"},
    "TFT_DC": {"U1.GPIO2/DC", "U4.DC"},
    "TFT_CS": {"U1.GPIO5/CS", "U4.CS"},
    "SHLD1": {"U2.SHLD1"},
}
OPTIONAL_REFS = {"F1", "C1", "C2", "C3", "R3", "R4"}


def expected(opt):
    nets = []
    for name, pins in EXPECTED.items():
        if not opt:
            pins = {p for p in pins if p.split(".")[0] not in OPTIONAL_REFS}
            if name == "VBAT_FUSED":
                continue
            if name == "VBAT":
                pins = pins | {"SW1.1"}
        nets.append(frozenset(pins))
    return set(nets)


def netlist(sch):
    out = sch.replace(".kicad_sch", ".net")
    subprocess.run(["kicad-cli", "sch", "export", "netlist", "--format", "kicadsexpr", "-o", out, sch],
                   check=True, capture_output=True)
    text = open(out, encoding="utf-8").read()
    nets = set()
    for block in re.split(r"\(net \(code", text)[1:]:
        pins = set()
        for m in re.finditer(r'\(node \(ref "([^"]+)"\) \(pin "([^"]+)"\)(?: \(pinfunction "([^"]*)"\))?', block):
            ref, num, func = m.groups()
            if ref.startswith("#"):
                continue  # power symbols
            key = func if (func and not ref.startswith(("R", "C", "BT", "SW", "F"))) else num
            if ref == "IDE1":
                key = func
            pins.add(f"{ref}.{key}")
        if pins:
            nets.add(frozenset(pins))
    return nets


def show(nets):
    return "\n".join("    " + ", ".join(sorted(n)) for n in sorted(nets, key=lambda n: sorted(n)))


ok = True
for opt, suffix in ((True, ""), (False, "_noopt")):
    exp = expected(opt)
    got = {}
    for mode in ("wired", "labels"):
        sch = f"meatrics_{mode}{suffix}.kicad_sch"
        got[mode] = netlist(sch)
        missing, extra = exp - got[mode], got[mode] - exp
        status = "OK" if not missing and not extra else "MISMATCH"
        ok &= status == "OK"
        print(f"{sch}: {len(got[mode])} nets, {status}")
        if missing:
            print("  expected but not found:\n" + show(missing))
        if extra:
            print("  found but not expected:\n" + show(extra))
    same = got["wired"] == got["labels"]
    ok &= same
    print(f"  wired == labels{suffix}: {same}")
sys.exit(0 if ok else 1)
