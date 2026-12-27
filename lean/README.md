# Formal results

From the repository root, with Elan installed, run

```sh
cd lean
lake build
lake env lean Audit.lean
```

The [toolchain](lean-toolchain) pins Lean 4. The project uses only the standard library. [Audit.lean](Audit.lean) prints the axioms used by each theorem.

## What the proofs say

[Onjo.lean](Onjo.lean) models one channel of an opaque canvas in linear RGB. The identities use a commutative ring. The order results use a linearly ordered ring with decidable comparisons. These assumptions permit exact arithmetic and exclude floating-point rounding.

| Claim | Theorems |
| --- | --- |
| Section 3.1. The difference formula agrees with source-over on an opaque canvas. | `sourceOver`, `zero`, `one`, `coincident` |
| Section 3.2. Unclipped differences scale by α. Linear luminance commutes with the computation. | `difference`, `weightedSum` |
| For inputs and α in [0, 1], clipping is inactive. | `bounded`, `clipMonotone`, `interpolation` |
| Section 3.3. Changing the background by Δ changes the raw output by (1 − α)Δ. For α ≥ 1, increasing a background channel cannot increase the clipped output channel. | `backgroundChange`, `adapts` |
| Section 3.4. The common background cancels between two raw outputs. For a source in [0, 1] and α ≥ 1, clipping preserves or increases each channel’s distance from the background. | `objectDifference`, `expandsUp`, `expandsDown`, `clippedDistance` |
| Section 3.2. Negating α reverses the displacement before clipping. | `reversal` |

## Why contrast can fall

Take a linear RGB source (0, 0, ½) on yellow (1, 1, 0). At α = 2 the red and green channels clip to zero. Blue reaches one. The source gets brighter and closer to the background in luminance, even though its blue channel moves farther away. `contrastLoss` proves the ratio falls using exact rational arithmetic. In `collision`, two different sources both saturate to one on black.

The proofs cover the mathematical model. The [JavaScript tests](../tests/composite.test.mjs) exercise the implementation. The [numerical replay](../results/REPRODUCTION.md) and browser timings are empirical evidence.
