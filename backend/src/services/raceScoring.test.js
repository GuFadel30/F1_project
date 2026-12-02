import test from "node:test";
import assert from "node:assert/strict";
import { pointsForPosition } from "./raceScoring.js";

test("awards the standard points to the top ten finishers", () => {
  assert.deepEqual(Array.from({ length: 10 }, (_, index) => pointsForPosition(index)), [25, 18, 15, 12, 10, 8, 6, 4, 2, 1]);
});

test("awards no race points outside the top ten", () => {
  assert.equal(pointsForPosition(10), 0);
  assert.equal(pointsForPosition(20), 0);
});