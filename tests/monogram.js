import assert from "node:assert/strict";
import { geometry } from "../src/monogram.js";

// Verify stable point correspondence across the whole morph, including subframes.
let previous;
for (let frame = 0; frame <= 384; frame++) {
  const t = frame / 120;
  const { shape, bridges } = geometry(t);
  assert.equal(shape.match(/M/g)?.length, 4);
  assert.equal(shape.match(/Z/g)?.length, 4);
  assert.doesNotMatch(shape + bridges, /NaN|Infinity/);
  const points = shape.match(/-?[\d.]+/g).map(Number);
  if (previous) {
    assert.equal(points.length, previous.length);
    const delta = Math.max(...points.map((x, i) => Math.abs(x - previous[i])));
    assert.ok(delta < 42, `Contour jumped ${delta} units at ${t}s`);
  }
  previous = points;
  if (t >= 1.91) assert.equal(bridges, "");
}
assert.ok(geometry(0.75).bridges);
assert.equal(geometry(0).bridges, "");
assert.deepEqual(geometry(3.2), geometry(3.7));
const final = geometry(3.2).shape;
assert.deepEqual(final.match(/M[\d.]+ [\d.]+/g), [
  "M304 459",
  "M412 542",
  "M624.5 353",
  "M744.5 461",
]);
console.log("Four continuous MH contours and settled silhouette verified");
