# Opacity Is Not Just Opacity

Can a graphic adapt to changing backgrounds with fixed source colors and a single α?

## Overview

[Demo](https://crabnon.org/research/opacity-is-not-just-opacity/) · [Paper](paper/markdown/manuscript.en.md) · [Code](src/composite.mjs) · [Lean proofs](lean/)

Above one, α amplifies the difference between source and background. Negative α reverses it. Clipping can reduce contrast.

## Installation

- **[Local demo](demo/)** — Run `python3 -m http.server 8771 --bind 127.0.0.1` from the repository root, then [open the demo](http://127.0.0.1:8771/demo/).
- **Proofs** — With Elan installed, run `(cd lean && lake build)`.

## Data

The [color grids](experiments/protocol.json) are deterministic. [Lucide 1.45.0 and Tol Vibrant](data/) are bundled with their licenses.

## Reproduction

Run `python3 scripts/check_results.py` with Python 3.12 to recompute the table from saved counts. Expect 267,937,558 improvements on 16 fixed backgrounds. [Recompute from scratch](results/REPRODUCTION.md#fresh-run).

## Results

Contrast ratio at α = 1.1 versus α = 1 across all source–background pairs in each grid.

| Population | Pairs | Improved | Worsened | Crossed 3:1 upward | Crossed 3:1 downward |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Fixed backgrounds](results/summary.csv) | 268,435,456 | 99.8145% | 0.1853% | 4.8346% | 0.0001% |
| [Stress grid](results/stress.json) | 176,558,481 | 90.3672% | 9.3318% | 4.0703% | 0.0789% |

## Citation

Chunran Zhang and Tianrui Li (corresponding author). 2026. *Opacity Is Not Just Opacity*. [arXiv:2609.14971](https://arxiv.org/abs/2609.14971v3) · [CITATION.cff](CITATION.cff)

## License

[MIT](LICENSE) for code. [Terms for the paper, artwork and data](NOTICE.md).
