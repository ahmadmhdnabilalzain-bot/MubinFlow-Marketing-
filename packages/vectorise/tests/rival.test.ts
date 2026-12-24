import { describe, expect, it } from "vitest";
import { cleanMaster, lookAlikes, pictureShapes } from "../src";
import { house, ring, sample } from "./sample";

// a rival's logo as a picture: two colours, a tinted ground, and the
// mark beside a bar that stands for its wordmark
const rival = sample((x) => {
  x.fillStyle = "#f4ead5";
  x.fillRect(0, 0, 1024, 1024);
  x.fillStyle = "#b03a2e";
  x.beginPath();
  for (const [i, [a, b]] of [[256, 90], [425, 235], [380, 235], [380, 415],
    [132, 415], [132, 235], [87, 235]].entries()) {
    x[i ? "lineTo" : "moveTo"](a!, b!);
  }
  x.fill();
  x.fillStyle = "#1f618d";
  x.fillRect(480, 220, 450, 90);
});

describe("a rival's logo from its picture", () => {
  it("finds our symbol inside their lockup, whatever its colours",
    async () => {
      const others = [{ id: "rival Palm",
        shapes: await pictureShapes(rival) }];
      const near = await cleanMaster(house);
      expect(lookAlikes(near.master.d, others)).toEqual(
        [expect.stringMatching(/^looks like rival Palm/)]);
      const far = await cleanMaster(ring);
      expect(lookAlikes(far.master.d, others)).toEqual([]);
    });

  it("refuses a picture with no mark in it", async () => {
    await expect(pictureShapes(sample(() => {}))).rejects.toThrow(
      /no mark/);
  });
});
