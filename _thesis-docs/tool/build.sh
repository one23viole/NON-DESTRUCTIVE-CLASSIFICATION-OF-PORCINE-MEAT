#!/usr/bin/env bash
# Build the thesis PDF into _thesis-docs/build/Thesis-Proposal.pdf
# Needs a TeX installation with pdflatex and biber (TeX Live, MacTeX or MiKTeX).
# Usage: bash _thesis-docs/tool/build.sh   (from anywhere)
set -u
cd "$(dirname "$0")/.." || exit 1
MAIN=0_main_CTU-CoE-Thesis-Template
JOB=Thesis-Proposal
OUT=build
for t in pdflatex biber; do
  command -v "$t" >/dev/null || { echo "ERROR: $t not found. Install a TeX distribution first."; exit 1; }
done
mkdir -p "$OUT/main" "$OUT/preliminaries" "$OUT/supplementary" "$OUT/include"
run_latex() {
  pdflatex -interaction=nonstopmode -output-directory="$OUT" -jobname="$JOB" "$MAIN.tex" > /dev/null
  if [ $? -ne 0 ]; then
    echo "ERROR: pdflatex failed ($1). First error in $OUT/$JOB.log:"
    grep -m1 -A4 '^!' "$OUT/$JOB.log"
    exit 1
  fi
}
echo "[1/4] pdflatex";  run_latex "pass 1"
echo "[2/4] biber"
biber --input-directory="$OUT" --output-directory="$OUT" "$JOB" > /dev/null || { echo "ERROR: biber failed, see $OUT/$JOB.blg"; exit 1; }
echo "[3/4] pdflatex";  run_latex "pass 2"
echo "[4/4] pdflatex";  run_latex "pass 3"
grep -q "Citation .* undefined" "$OUT/$JOB.log" && echo "WARNING: some citations are undefined, see $OUT/$JOB.log"
echo "Done: _thesis-docs/$OUT/$JOB.pdf"
