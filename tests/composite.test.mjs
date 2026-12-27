import assert from "node:assert/strict";
import test from "node:test";
import { composite, decode, encode, contrast } from "../src/composite.mjs";

test("zero returns the background and one returns the source", () => {
  const source = decode("#ee7733");
  const background = decode("#181818");
  assert.deepEqual(encode(composite(source, background, 0)), [24, 24, 24]);
  assert.deepEqual(encode(composite(source, background, 1)), [238, 119, 51]);
});

test("the midpoint is computed in linear light", () => {
  assert.deepEqual(encode(composite(decode("#ffffff"), decode("#000000"), 0.5)), [188, 188, 188]);
});

test("expansion clips both endpoints and leaves equal channels alone", () => {
  assert.deepEqual(encode(composite(decode("#ee1180"), decode("#11ee80"), 2)), [255, 0, 128]);
});

test("contrast ranges from 1 to 21 and can fall above alpha one", () => {
  const black = decode("#000000");
  assert.equal(contrast(black, black), 1);
  assert.equal(contrast(black, decode("#ffffff")), 21);
  const blue = decode("#0000cf");
  const yellow = decode("#ffff00");
  assert.ok(contrast(composite(blue, yellow, 1.4), yellow) < contrast(blue, yellow));
});

test("negative alpha reflects the source through the background before clipping", () => {
  const source = [0.25, 0.75, 0.5];
  const background = [0.5, 0.5, 0.5];
  assert.deepEqual(composite(source, background, -1), [0.75, 0.25, 0.5]);
  assert.deepEqual(composite(source, background, -2.5), [1, 0, 0.5]);
});

test("one coefficient adapts the logo body to both backgrounds", () => {
  const body = decode("#f05b50");
  for (const [hex, original, adjusted] of [
    ["#eeeeee", "2.87", "3.52"],
    ["#181818", "5.34", "5.78"],
  ]) {
    const bg = decode(hex);
    assert.equal(contrast(body, bg).toFixed(2), original);
    assert.equal(contrast(composite(body, bg, 1.1), bg).toFixed(2), adjusted);
  }
});

test("identical colors cannot be separated by changing alpha", () => {
  const color = decode("#8275bc");
  for (const alpha of [-2.5, -1, 0, 0.5, 1, 1.1, 2.5]) {
    assert.deepEqual(composite(color, color, alpha), color);
  }
});

test("expansion never shrinks a channel difference after clipping", () => {
  for (const source of [0, 0.2, 0.5, 0.75, 1]) {
    for (const background of [0, 0.2, 0.5, 0.75, 1]) {
      for (const alpha of [1, 1.1, 2.5]) {
        const [out] = composite([source], [background], alpha);
        assert.ok(out >= 0 && out <= 1);
        assert.ok(Math.abs(out - background) + 1e-12 >= Math.abs(source - background));
      }
    }
  }
});

test("the two exact Lean counterexamples also occur in the renderer", () => {
  const blue = [0, 0, 0.5];
  const yellow = [1, 1, 0];
  const fullBlue = composite(blue, yellow, 2);
  assert.deepEqual(fullBlue, [0, 0, 1]);
  assert.ok(contrast(fullBlue, yellow) < contrast(blue, yellow));
  assert.deepEqual(composite([0.5], [0], 2), composite([1], [0], 2));
});
