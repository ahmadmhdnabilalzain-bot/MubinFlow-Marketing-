import { describe, expect, it } from "vitest";
import type { Pose } from "../src/walk-in/pose";
import { step, type Trip } from "../src/walk-in/trip";

const rest: Pose = { position: [0, 0, 50], target: [0, 0, 0],
  up: [0, 1, 0] };
const end: Pose = { position: [0, 0, 10], target: [0, 0, 0],
  up: [0, 1, 0] };

describe("the walk in", () => {
  it("hands over while the last sliver of growth is left", () => {
    const trip: Trip = { leaf: 0, t: 0, dir: 1, end, done: () => {} };
    let at = step(trip, 16, rest);
    while (!at.over) at = step(trip, 16, rest);
    // the page's words are up before the camera would have stopped
    expect(trip.t).toBeLessThan(0.93);
    expect(Math.abs(at.pose.position[2] - 10)).toBeLessThan(1.2);
  });
});
