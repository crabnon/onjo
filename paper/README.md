# Opacity Is Not Just Opacity

This repository contains one vector edition based on [arXiv v3](https://arxiv.org/abs/2609.14971v3) by Chunran Zhang and Tianrui Li (corresponding author), Southwest Jiaotong University. The manuscript uses the ACM `sigconf` layout with `nonacm`.

Figures 2, 7 and 8 use paths from the pinned Lucide SVGs. Figure 2’s caption identifies the vector artwork. The viewer rasterizes the edges at display time. The WebGL measurements still refer to the original rendering pipeline.

## Sources

- `markdown/00.abstract.en.md` through `07.appendix.en.md`: reviewed English sections.
- `markdown/manuscript.en.md`: complete English reader with resolved references and figures.
- [Figure sources and PDF exports](figures/).
- `main.template.tex`, `references.bib`: typesetting and bibliography.
- `review/`: local build logs and input hashes generated during compilation.

## Build

From the repository root:

```sh
python3 paper/build.py
```

Requires Python 3.12, Pandoc, Poppler (pdftotext and pdfimages), and a TeX installation providing pdfLaTeX, BibTeX, latexmk, acmart, orcidlink, stfloats and balance. The build uses existing PDF figure exports; no figure conversion or browser is required. Markdown owns the text. Generated TeX is in `paper/latex/`; layout-only float placement is handled by the generator.

Outputs are in `paper/preprint/`. To regenerate only the English reader, use `python3 paper/build.py --reader-only`.

After a successful build, `python3 paper/package.py` creates the arXiv source archive and verifies compilation in an isolated temporary directory. The archive includes a root `main.tex`, section files, PDF figures, BibTeX data and generated bibliography, and the unmodified local ACM class and styles. It excludes the compiled manuscript, build intermediates, experiments, and local paths.

The vector layout produces three underfull vertical boxes with TeX Live 2026. The package check records these in `review/archive-check.json` and rejects new layout warnings.

The supplied class and styles retain their upstream license notices. They are bundled for reproducibility; no changes are made to them. This is a named preprint, not an anonymous submission or an accepted conference paper.

## Rebuild figure inputs

The [staging script](../scripts/prepare_run.py) puts the plotting programs beside the numerical evaluator. In the staged environment, run `python figure1_data.py` after the sweep and pair runs, then `python plot_figure1.py`. The saved [figure table](../results/figure1-source.csv) can also be copied into the staged `figures/` directory to skip the computation.

Run `python plot_color_examples.py` for the palette and `python plot_timing_sweep.py` after the browser sweep.

## Vector artwork

The [SVG files](markdown/figures/) are the editable artwork for the reader. The corresponding [PDFs](figures/) are the print exports. The schematic also has a [draw.io source](figures/method.drawio). The historical filename `figure1` refers to the numerical sweep in Figures 3 and 6.

In Figures 2, 7 and 8, each `lucide-N` group contains the original paths at zero-based index N in the [manifest](../data/icons/manifest.json). The placements refer to those groups and specify the clipped color. After editing a plate, export it with librsvg from the repository root.

```sh
for stem in icon-examples-light background-gallery-1 background-gallery-2; do
  rsvg-convert --format=pdf -o "paper/figures/$stem.pdf" "paper/markdown/figures/$stem.svg"
done
python3 -m unittest discover -s tests
python3 paper/build.py
pdfimages -list paper/preprint/opacity-is-not-just-opacity.pdf
```

The last command should print only column headers. The tests compare all 4,842 icon placements with the original paths, palette, background and coefficient. The [original WebGL capture](https://github.com/ln-one/opacity-is-not-just-opacity/blob/5334792e2029b15d85a83e57d214b01c63f89829/experiments/formal-evaluation/figures/icon-examples-source.json) remains available for pixel-level comparisons.
