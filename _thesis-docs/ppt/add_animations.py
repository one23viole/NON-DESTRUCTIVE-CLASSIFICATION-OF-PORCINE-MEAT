"""Add entrance animations and slide transitions to a pptxgenjs deck.

    python3 add_animations.py deck.pptx anim_plan.json

anim_plan.json (written by build_deck_5min.js):
  {"slides": {"1": {"transition": "fade" | "morph" | "none",
                    "anims": [{"name": "...", "effect": "fade|float|zoom|wipe",
                               "delay": ms, "dur": ms}, ...]}}}

Every object whose name matches an entry animates. Objects that share a name animate
together. All effects on a slide start automatically right after the slide transition
(first effect "After Previous", the rest "With Previous" plus their own delay), so the
presenter only clicks to change slides.

Morph needs PowerPoint 2019 or Microsoft 365; other apps show the fade fallback.
The file is rewritten in place.
"""
import json
import re
import sys
import zipfile
from xml.sax.saxutils import quoteattr

from lxml import etree

P = "http://schemas.openxmlformats.org/presentationml/2006/main"
PRESETS = {  # effect -> (presetID, presetSubtype) as PowerPoint writes them
    "fade": (10, 0),
    "float": (42, 0),   # Float In
    "zoom": (53, 16),   # Zoom
    "wipe": (22, 8),    # Wipe from left
}


def shape_ids(xml):
    """name -> list of (spid, kind) where kind is the element tag (sp, pic, cxnSp, ...)."""
    root = etree.fromstring(xml)
    out = {}
    for c in root.iter("{%s}cNvPr" % P):
        kind = etree.QName(c.getparent().getparent()).localname
        out.setdefault(c.get("name"), []).append((c.get("id"), kind))
        # "@title" selects the slide's title placeholder (pptxgenjs does not name placeholders)
        ph = c.getparent().find("{%s}nvPr/{%s}ph" % (P, P))
        if ph is not None and ph.get("type") in ("title", "ctrTitle"):
            out.setdefault("@title", []).append((c.get("id"), kind))
    return out


class Ids:
    def __init__(self):
        self.n = 0

    def __call__(self):
        self.n += 1
        return self.n


def tgt(spid):
    return f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl>'


def anim_prop(nid, spid, dur, attr, frm, to, frm_is_float=False):
    v0 = f'<p:fltVal val="{frm}"/>' if frm_is_float else f'<p:strVal val="{frm}"/>'
    return (f'<p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="{nid()}" dur="{dur}" fill="hold"/>{tgt(spid)}'
            f'<p:attrNameLst><p:attrName>{attr}</p:attrName></p:attrNameLst></p:cBhvr>'
            f'<p:tavLst><p:tav tm="0"><p:val>{v0}</p:val></p:tav>'
            f'<p:tav tm="100000"><p:val><p:strVal val="{to}"/></p:val></p:tav></p:tavLst></p:anim>')


def anim_effect(nid, spid, dur, flt):
    return (f'<p:animEffect transition="in" filter="{flt}"><p:cBhvr><p:cTn id="{nid()}" dur="{dur}"/>{tgt(spid)}'
            f'</p:cBhvr></p:animEffect>')


def effect(nid, spid, eff, delay, dur, node_type):
    pid, sub = PRESETS[eff]
    head = (f'<p:par><p:cTn id="{nid()}" presetID="{pid}" presetClass="entr" presetSubtype="{sub}" fill="hold" '
            f'grpId="0" nodeType="{node_type}"><p:stCondLst><p:cond delay="{delay}"/></p:stCondLst><p:childTnLst>')
    show = (f'<p:set><p:cBhvr><p:cTn id="{nid()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst>'
            f'</p:cTn>{tgt(spid)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>'
            f'<p:to><p:strVal val="visible"/></p:to></p:set>')
    if eff == "fade":
        body = anim_effect(nid, spid, dur, "fade")
    elif eff == "wipe":
        body = anim_effect(nid, spid, dur, "wipe(left)")
    elif eff == "float":
        body = (anim_effect(nid, spid, dur, "fade")
                + anim_prop(nid, spid, dur, "ppt_x", "#ppt_x", "#ppt_x")
                + anim_prop(nid, spid, dur, "ppt_y", "#ppt_y+.06", "#ppt_y"))
    elif eff == "zoom":
        body = (anim_prop(nid, spid, dur, "ppt_w", "0", "#ppt_w", True)
                + anim_prop(nid, spid, dur, "ppt_h", "0", "#ppt_h", True)
                + anim_effect(nid, spid, dur, "fade"))
    else:
        raise ValueError(eff)
    return head + show + body + "</p:childTnLst></p:cTn></p:par>"


def timing_xml(items):
    """items: list of (spid, kind, effect, delay, dur), any order."""
    items = sorted(items, key=lambda t: (t[3], int(t[0])))
    nid = Ids()
    root, main, outer, inner = nid(), nid(), nid(), nid()
    effects = "".join(effect(nid, spid, eff, delay, dur, "afterEffect" if i == 0 else "withEffect")
                      for i, (spid, kind, eff, delay, dur) in enumerate(items))
    seen, bld = set(), []
    for spid, kind, *_ in items:
        if kind == "sp" and spid not in seen:
            seen.add(spid)
            bld.append(f'<p:bldP spid="{spid}" grpId="0" animBg="1"/>')
    return (
        f'<p:timing><p:tnLst><p:par><p:cTn id="{root}" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
        f'<p:seq concurrent="1" nextAc="seek"><p:cTn id="{main}" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
        f'<p:par><p:cTn id="{outer}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/>'
        f'<p:cond evt="onBegin" delay="0"><p:tn val="{main}"/></p:cond></p:stCondLst><p:childTnLst>'
        f'<p:par><p:cTn id="{inner}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
        f'{effects}'
        f'</p:childTnLst></p:cTn></p:par>'
        f'</p:childTnLst></p:cTn></p:par>'
        f'</p:childTnLst></p:cTn>'
        f'<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
        f'<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>'
        f'</p:seq></p:childTnLst></p:cTn></p:par></p:tnLst>'
        + (f'<p:bldLst>{"".join(bld)}</p:bldLst>' if bld else "")
        + '</p:timing>'
    )


def transition_xml(kind):
    if kind == "fade":
        return '<p:transition spd="med"><p:fade/></p:transition>'
    if kind == "morph":
        return ('<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006">'
                '<mc:Choice xmlns:p159="http://schemas.microsoft.com/office/powerpoint/2015/09/main" Requires="p159">'
                '<p:transition spd="slow"><p159:morph option="byObject"/></p:transition></mc:Choice>'
                '<mc:Fallback><p:transition spd="slow"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>')
    return ""


def slide_order(z):
    """Slide part paths in presentation order."""
    pres = z.read("ppt/presentation.xml").decode()
    rels = z.read("ppt/_rels/presentation.xml.rels").decode()
    target = dict(re.findall(r'Id="(rId\d+)"[^>]*Target="([^"]+)"', rels))
    target.update({k: v for v, k in re.findall(r'Target="([^"]+)"[^>]*Id="(rId\d+)"', rels)})
    ids = re.findall(r'<p:sldId [^>]*r:id="(rId\d+)"', pres)
    return ["ppt/" + target[i].lstrip("/").replace("ppt/", "") for i in ids]


def main(deck, plan_path):
    plan = json.load(open(plan_path, encoding="utf-8"))["slides"]
    with zipfile.ZipFile(deck) as z:
        parts = {n: z.read(n) for n in z.namelist()}
        infos = {i.filename: i for i in z.infolist()}
        order = slide_order(z)
    report = []
    for idx, part in enumerate(order, start=1):
        spec = plan.get(str(idx))
        if not spec:
            continue
        xml = parts[part].decode("utf-8")
        if "<p:timing" in xml or "<p:transition" in xml:
            raise SystemExit(f"{part} already has timing or a transition; rebuild the deck first")
        ids = shape_ids(parts[part])
        items, missing = [], []
        for a in spec["anims"]:
            found = ids.get(a["name"])
            if not found:
                missing.append(a["name"])
                continue
            for spid, kind in found:
                items.append((spid, kind, a["effect"], int(a["delay"]), int(a["dur"])))
        if missing:
            raise SystemExit(f"slide {idx}: no object named {', '.join(map(quoteattr, missing))}")
        insert = transition_xml(spec.get("transition", "fade")) + (timing_xml(items) if items else "")
        if "</p:clrMapOvr>" not in xml:
            raise SystemExit(f"{part}: no p:clrMapOvr to insert after")
        xml = xml.replace("</p:clrMapOvr>", "</p:clrMapOvr>" + insert, 1)
        etree.fromstring(xml.encode("utf-8"))  # must still parse
        parts[part] = xml.encode("utf-8")
        report.append(f"slide {idx:2d}: {spec.get('transition', 'fade'):5s} transition, "
                      f"{len(items):2d} animated objects, last effect ends at "
                      f"{max((d + u for *_, d, u in items), default=0)} ms")
    with zipfile.ZipFile(deck, "w", zipfile.ZIP_DEFLATED) as z:
        for name, data in parts.items():
            z.writestr(infos[name], data)
    print("\n".join(report))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
