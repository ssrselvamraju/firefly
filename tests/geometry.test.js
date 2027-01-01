const test = require("node:test");
const assert = require("node:assert/strict");
const { bilinearPoint, pointInQuad, signedArea, validateQuad } = require("../src/geometry.js");

const quad = [{ x: .1, y: .1 }, { x: .9, y: .15 }, { x: .8, y: .9 }, { x: .2, y: .8 }];

test("accepts a convex clockwise projector quad", () => {
  assert.equal(validateQuad(quad).valid, true);
  assert.ok(signedArea(quad) > 0);
});

test("rejects crossed and counter-clockwise corners", () => {
  assert.equal(validateQuad([quad[0], quad[2], quad[1], quad[3]]).valid, false);
  assert.equal(validateQuad([...quad].reverse()).valid, false);
});

test("rejects all clockwise rotations that do not start at top left", () => {
  for (let start = 1; start < quad.length; start += 1) {
    const rotated = [...quad.slice(start), ...quad.slice(0, start)];
    assert.match(validateQuad(rotated).reason, /top-left/);
  }
});

test("rejects out-of-frame and tiny surfaces", () => {
  assert.equal(validateQuad([{ x: -.1, y: 0 }, ...quad.slice(1)]).valid, false);
  assert.equal(validateQuad([{x:.1,y:.1},{x:.11,y:.1},{x:.11,y:.11},{x:.1,y:.11}]).valid, false);
});

test("bilinear mapping preserves corners and center", () => {
  assert.deepEqual(bilinearPoint(quad, 0, 0), quad[0]);
  assert.deepEqual(bilinearPoint(quad, 1, 1), quad[2]);
  const center = bilinearPoint(quad, .5, .5);
  assert.ok(pointInQuad(center, quad));
});
