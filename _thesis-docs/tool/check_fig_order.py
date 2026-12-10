import re, subprocess, sys
tex = open("main/3_methodology.tex", encoding="utf-8").read()
pdf = subprocess.run(["pdftotext", "build/Thesis-Proposal.pdf", "-"], capture_output=True, text=True).stdout
norm = lambda s: re.sub(r"\s+", " ", s)
P = norm(pdf)
start = P.find("CHAPTER 3")
blocks = [b.strip() for b in tex.split("\n\n") if b.strip()]
def words(b, n=6, last=False):
    b = re.sub(r"\\cite\{[^}]*\}|\\label\{[^}]*\}|\$[^$]*\$", " ", b)
    b = re.sub(r"\\textsuperscript\{([^}]*)\}", r"\1", b)
    b = re.sub(r"\\[a-zA-Z]+\*?(\[[^]]*\])?", " ", b).replace("{", " ").replace("}", " ")
    w = b.split()
    return " ".join(w[-n:] if last else w[:n])
bad = 0
for i, b in enumerate(blocks):
    m = re.search(r"\\caption\{([^}]*)\}", b)
    if not b.startswith("\\begin{figure}") or not m:
        continue
    cap = m.group(1)
    j = i + 1
    while j < len(blocks) and (blocks[j].startswith(("\\begin{figure}", "\\label", "\\section", "\\subsection", "\\subsubsection", "\\begin{spacing}", "@@"))):
        j += 1
    k = i - 1
    while k >= 0 and (blocks[k].startswith(("\\begin{figure}", "\\label", "\\section", "\\subsection", "\\subsubsection"))):
        k -= 1
    ppos = P.find(words(blocks[k], last=True), start)
    cpos = P.find(cap, ppos if ppos > 0 else start)
    npos = P.find(words(blocks[j]), cpos + len(cap)) if j < len(blocks) else len(P)
    if npos < 0: npos = len(P)
    ok = ppos < cpos < npos
    bad += not ok
    print(("OK  " if ok else "BAD ") + cap[:45].ljust(46), ppos, cpos, npos)
print("misplaced figures:", bad)
