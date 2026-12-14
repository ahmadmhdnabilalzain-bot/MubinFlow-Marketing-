import test from "node:test";
import assert from "node:assert/strict";
import { worstSecond, transitions, fromYavg } from "./flash-measure.mjs";

const square = (hz, fps, secs, lo, hi) => {
  const out = [];
  for (let i = 0; i < fps * secs; i++) {
    out.push(Math.floor((i / fps) * hz * 2) % 2 === 0 ? lo : hi);
  }
  return out;
};

test("five flashes a second fails", () => {
  const s = square(5, 25, 2, 0.0, 1.0);
  const o = worstSecond(25, s);
  assert.ok(o.max > 3);
  assert.equal(o.verdict, "fail");
});

test("three flashes a second passes", () => {
  const s = square(3, 24, 2, 0.0, 1.0);
  assert.equal(worstSecond(24, s).max, 3);
  assert.equal(worstSecond(24, s).verdict, "pass");
});

test("edge: bright pair above 0.8 is not a flash", () => {
  const s = square(5, 25, 2, 0.85, 1.0);
  assert.equal(transitions(s).length, 0);
  assert.equal(worstSecond(25, s).verdict, "pass");
});

test("edge: a change under 10 percent is not a flash", () => {
  const s = square(5, 25, 2, 0.30, 0.38);
  assert.equal(transitions(s).length, 0);
});

test("yavg conversion maps legal range to 0 to 1", () => {
  assert.equal(fromYavg(16), 0);
  assert.equal(fromYavg(235), 1);
  assert.throws(() => worstSecond(0, [0, 1]));
});
