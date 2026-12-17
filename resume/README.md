# LaTeX Resume Source

Place your `.tex` file (e.g., `resume.tex` or `main.tex`) and `.cls` class file in this `resume/` directory.

Whenever you edit and commit/push changes inside `resume/` to `main`:
1. `.github/workflows/build-resume.yml` automatically compiles the `.tex` file (using the `.cls` file right next to it) via `xu-cheng/latex-action`.
2. The compiled PDF is named `Soham_Chitimali_Resume.pdf` and replaces the previous `Soham_Chitimali_Resume.pdf` asset on the `resume` GitHub Release.
3. Every link pointing to `https://github.com/sohamchitimali/sohamchitimali/releases/latest/download/Soham_Chitimali_Resume.pdf` immediately serves the updated PDF.
