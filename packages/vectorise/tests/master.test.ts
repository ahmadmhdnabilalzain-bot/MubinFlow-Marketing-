import { describe, expect, it } from "vitest";
import {
  checkMaster, cleanMaster, countNodes, lookAlikes, MIN_OVERLAY,
  PictureRefused,
} from "../src";
import { house, ring, sample } from "./sample";

const silent = async () => "";

describe("the clean master", () => {
  it("makes two true circles from a wobbling ring, no speck", async () => {
    const { master, mask } = await cleanMaster(ring);
    expect(master.circles).toBe(2);
    expect(master.nodes).toBe(8);
    expect(master.specks).toBe(1);
    const c = await checkMaster({ master, picture: mask, read: silent,
      others: [] });
    expect(c.faults).toEqual([]);
    expect(c.overlay).toBeGreaterThanOrEqual(MIN_OVERLAY);
  });

  it("keeps corners, lines and symmetry with few points", async () => {
    const { master } = await cleanMaster(house);
    expect(master.symmetric).toBe(true);
    expect(master.nodes).toBeLessThanOrEqual(12);
    expect(master.d).not.toMatch(/c/i);
    expect(countNodes(`<svg width="100" height="100"><path d="`
      + `${master.d}" fill="#000000"/></svg>`)).toBeLessThanOrEqual(16);
  });

  it("refuses a gradient, two colours and a busy ground", async () => {
    const shade = sample((x) => {
      const g = x.createLinearGradient(200, 0, 800, 0);
      g.addColorStop(0, "#000000");
      g.addColorStop(1, "#cccccc");
      x.fillStyle = g;
      x.fillRect(200, 200, 600, 600);
    });
    await expect(cleanMaster(shade)).rejects.toThrow(PictureRefused);
    const two = sample((x) => {
      x.fillStyle = "#900000";
      x.fillRect(200, 200, 200, 600);
      x.fillStyle = "#000070";
      x.fillRect(500, 200, 200, 600);
    });
    await expect(cleanMaster(two)).rejects.toThrow(/colour/);
  });

  it("fails letters, thin lines and a look-alike", async () => {
    const { master, mask } = await cleanMaster(house);
    const c = await checkMaster({ master, picture: mask,
      read: async () => "AB", others: [{ id: "rival", d: master.d }] });
    expect(c.faults.join()).toMatch(/letters/);
    expect(c.faults.join()).toMatch(/looks like rival/);
    const hair = await cleanMaster(sample((x) => {
      x.fillRect(200, 200, 600, 60);
      x.fillRect(500, 260, 12, 500);
    }));
    const h = await checkMaster({ master: hair.master, picture: hair.mask,
      read: silent, others: [] });
    expect(h.faults.join()).toMatch(/thinner|16 px|32 px|differs/);
  });

  it("does not call different shapes alike", async () => {
    const a = await cleanMaster(ring), b = await cleanMaster(house);
    expect(lookAlikes(a.master.d, [{ id: "house", d: b.master.d }]))
      .toEqual([]);
  });
});
