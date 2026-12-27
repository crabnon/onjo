import Std

/-! The opaque-canvas model in Section 3, one linear RGB channel at a time. -/
namespace Onjo
open Std Lean.Grind

variable {R : Type} [CommRing R]

def raw (s b a : R) : R := b + a * (s - b)

theorem sourceOver (s b a : R) : raw s b a = a * s + (1 - a) * b := by
  unfold raw
  grind

theorem zero (s b : R) : raw s b 0 = b := by unfold raw; grind
theorem one (s b : R) : raw s b 1 = s := by unfold raw; grind
theorem coincident (b a : R) : raw b b a = b := by unfold raw; grind

theorem difference (s b a : R) : raw s b a - b = a * (s - b) := by
  unfold raw
  grind

theorem backgroundChange (s b b' a : R) :
    raw s b' a - raw s b a = (1 - a) * (b' - b) := by
  unfold raw
  grind

theorem objectDifference (s t b a : R) :
    raw s b a - raw t b a = a * (s - t) := by
  unfold raw
  grind

/-- Signed extension used in the interactive figure. -/
theorem reversal (s b a : R) : raw s b (-a) - b = -(raw s b a - b) := by
  unfold raw
  grind

/-- Linear luminance weights commute with compositing before clipping. -/
theorem weightedSum (r g u s t v x y z a : R) :
    x * raw r s a + y * raw g t a + z * raw u v a =
      raw (x * r + y * g + z * u) (x * s + y * t + z * v) a := by
  unfold raw
  grind

variable [LT R] [DecidableLT R]

def clip (x : R) : R := if x < 0 then 0 else if 1 < x then 1 else x
def output (s b a : R) : R := clip (raw s b a)
def distance (x b : R) : R := if x < b then b - x else x - b

variable [LE R] [LawfulOrderLT R] [IsLinearOrder R] [OrderedRing R]

theorem bounded (x : R) : 0 ≤ clip x ∧ clip x ≤ 1 := by
  unfold clip
  repeat' split
  all_goals grind

theorem clipMonotone {x y : R} (h : x ≤ y) : clip x ≤ clip y := by
  unfold clip
  repeat' split
  all_goals grind

/-- With a fixed source, raising a background channel cannot raise the
    corresponding output channel in the expansion range. -/
theorem adapts {s b b' a : R} (ha : 1 ≤ a) (h : b ≤ b') :
    output s b' a ≤ output s b a := by
  have h1 : 1 - a ≤ 0 := by grind
  have h2 : 0 ≤ b' - b := by grind
  have bound := OrderedRing.mul_le_mul_of_nonneg_right h1 h2
  have change := backgroundChange s b b' a
  apply clipMonotone
  grind

theorem interpolation {s b a : R} (s0 : 0 ≤ s) (s1 : s ≤ 1)
    (b0 : 0 ≤ b) (b1 : b ≤ 1) (a0 : 0 ≤ a) (a1 : a ≤ 1) :
    output s b a = raw s b a := by
  have lower := OrderedRing.mul_le_mul_of_nonneg_left s0 a0
  have upper := OrderedRing.mul_le_mul_of_nonneg_left s1 a0
  have h : 0 ≤ 1 - a := by grind
  have low := OrderedRing.mul_le_mul_of_nonneg_left b0 h
  have high := OrderedRing.mul_le_mul_of_nonneg_left b1 h
  unfold output clip
  rw [sourceOver]
  grind

theorem expandsUp {s b a : R} (ha : 1 ≤ a) (hb : b ≤ s) (hs : s ≤ 1) :
    s ≤ output s b a := by
  have h : 0 ≤ s - b := by grind
  have bound := OrderedRing.mul_le_mul_of_nonneg_right ha h
  unfold output clip raw
  repeat' split
  all_goals grind

theorem expandsDown {s b a : R} (ha : 1 ≤ a) (hb : s ≤ b) (hs : 0 ≤ s) :
    output s b a ≤ s := by
  have h : s - b ≤ 0 := by grind
  have bound := OrderedRing.mul_le_mul_of_nonpos_right ha h
  unfold output clip raw
  repeat' split
  all_goals grind

theorem clippedDistance {s b a : R} (ha : 1 ≤ a) (s0 : 0 ≤ s) (s1 : s ≤ 1) :
    distance s b ≤ distance (output s b a) b := by
  by_cases h : s ≤ b
  · have := expandsDown ha h s0
    unfold distance
    repeat' split
    all_goals grind
  · have := expandsUp ha (show b ≤ s by grind) s1
    unfold distance
    repeat' split
    all_goals grind

section Examples
/-- Relative luminance in linear RGB, evaluated with exact rationals. -/
def luminance (r g b : Rat) : Rat := (2126 * r + 7152 * g + 722 * b) / 10000

def contrast (x y : Rat) : Rat :=
  if x < y then (y + 1/20) / (x + 1/20) else (x + 1/20) / (y + 1/20)

def blueOnYellow (a : Rat) : Rat :=
  contrast (luminance (output 0 1 a) (output 0 1 a) (output (1/2) 0 a))
    (luminance 1 1 0)

theorem contrastLoss : blueOnYellow 2 < blueOnYellow 1 := by decide +kernel

theorem collision : (1/2 : Rat) ≠ 1 ∧ output (1/2 : Rat) 0 2 = output 1 0 2 := by
  decide +kernel
end Examples
end Onjo
