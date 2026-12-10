# Building the thesis PDF

The scripts here compile the LaTeX in `_thesis-docs/` into `_thesis-docs/build/Thesis-Proposal.pdf`
(pdfLaTeX → Biber → pdfLaTeX ×2). Build clutter (`.aux`, `.log`, `.bbl` …) stays in `build/` and is
ignored by git; only the PDF is committed.

- **Windows:** install [MiKTeX](https://miktex.org/download), then double-click `build.bat`
  (or run `_thesis-docs\tool\build.bat`). The first run may ask MiKTeX to install missing packages.
- **macOS / Linux / WSL:** with TeX Live or MacTeX installed, run `bash _thesis-docs/tool/build.sh`.

Overleaf works too: upload `_thesis-docs/`, set the compiler to pdfLaTeX and the main document to
`0_main_CTU-CoE-Thesis-Template.tex`.
