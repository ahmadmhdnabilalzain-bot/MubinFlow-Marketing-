import { describe, expect, it } from "vitest";
import { parseWalkIn } from "../src/walk-in/spec";
import { arrivalPose, projectPoint, screenCrop, surfaceSize, targetRect }
  from "../src/walk-in/pose";
import { createFlow, slugOfHash } from "../src/walk-in/flow";

const leaf = (id: string) => ({ id, name: `MubinFlow - ${id}`,
  summary: "One line.", points: ["A point."],
  screen: { wide: `${id}.webp`, narrow: `${id}-phone.webp` } });
const spec = () => ({ brand: "MubinFlow", headline: "H", lead: "L",
  colours: { ink: "#10151C", paper: "#F4F6F8", accent: "#F7C948",
    slate: "#AEB7C4" }, links: [{ label: "Book a demo", href: "#c" }],
  contact: "Write to us.", model: "folio.glb",
  leaves: [leaf("a"), leaf("b"), leaf("c")] });

describe("walk-in data", () => {
  it("accepts a whole spec", () => {
    expect(parseWalkIn(spec()).leaves).toHaveLength(3);
  });
  it("names what is missing", () => {
    const bad = spec();
    bad.leaves[1]!.screen.wide = "";
    expect(() => parseWalkIn(bad)).toThrow(/leaves\[1\]\.screen\.wide/);
  });
  it("refuses two leaves at one address", () => {
    const bad = spec();
    bad.leaves[1]!.id = "a";
    expect(() => parseWalkIn(bad)).toThrow(/twice/);
  });
  it("refuses a colour that is not a hex colour", () => {
    const bad = spec();
    bad.colours.ink = "url(x)";
    expect(() => parseWalkIn(bad)).toThrow(/colours\.ink/);
  });
});

describe("the end of the walk-in", () => {
  // a leaf turned 20 degrees: exact unit vectors
  const c = Math.cos(Math.PI / 9), sn = Math.sin(Math.PI / 9);
  const surface = { centre: [1.7, 0.9, 0.2], right: [c, 0, -sn],
    up: [0, 1, 0], normal: [sn, 0, c], width: 1.6, height: 1.0 } as const;
  const corners = [[-1, 1], [1, 1], [-1, -1], [1, -1]] as const;
  const check = (vw: number, vh: number, aspect: number, fov: number,
    drawn = fov) => {
    const rect = targetRect(vw, aspect);
    const pose = arrivalPose(surface, rect, { width: vw, height: vh }, fov);
    for (const [sx, sy] of corners) {
      const p = [0, 1, 2].map((i) => surface.centre[i]! +
        surface.right[i]! * sx * 0.8 + surface.up[i]! * sy * 0.5) as
        [number, number, number];
      const q = projectPoint(p, pose, { width: vw, height: vh }, drawn);
      expect(q[0]).toBeCloseTo(sx < 0 ? rect.x : rect.x + rect.w, 3);
      expect(q[1]).toBeCloseTo(sy > 0 ? rect.y : rect.y + rect.h, 3);
    }
  };
  it("lands the screen on the page picture, laptop", () => {
    check(1440, 900, 1.6, 30);
  });
  it("lands it on a phone and on a wider picture", () => {
    check(390, 844, 1.6, 30);
    check(1440, 900, 1.6, 45);
  });
  it("catches a camera drawn with another lens (planted)", () => {
    expect(() => check(1440, 900, 1.6, 30, 33)).toThrow();
  });
  it("keeps a picture's own shape on the recess", () => {
    const s = surfaceSize(1600, 824, 1.6, 1.0);
    expect(s.width / s.height).toBeCloseTo(1600 / 824, 6);
    expect(s.width).toBeCloseTo(1.6, 6);
    const t = surfaceSize(1074, 1376, 1.6, 1.0);
    expect(t.width / t.height).toBeCloseTo(1074 / 1376, 6);
    expect(t.height).toBeCloseTo(1.0, 6);
  });
});

describe("a picture on the recess", () => {
  it("shows a tall capture's top across the whole width", () => {
    const c = screenCrop(1074, 1376, 1.6, 1.0);
    expect([c.width, c.height]).toEqual([1.6, 1.0]);
    // the part shown has the recess' shape: nothing is stretched
    expect(1074 / (1376 * c.shown)).toBeCloseTo(1.6, 6);
  });
  it("shows a wide picture whole", () => {
    const c = screenCrop(1600, 824, 1.6, 1.0);
    expect(c.shown).toBe(1);
    expect(c.width / c.height).toBeCloseTo(1600 / 824, 6);
  });
});

describe("ways in and out", () => {
  const rig = (hash = "") => {
    const log: string[] = [];
    const port = {
      go: (h: string) => { log.push(`go ${h}`); flow.route(slugOfHash(h)); },
      back: () => { log.push("back"); flow.route(null); },
      enter: (i: number, instant: boolean) =>
        log.push(`enter ${i}${instant ? " at once" : ""}`),
      leave: (i: number) => log.push(`leave ${i}`),
      face: (i: number) => log.push(`face ${i}`),
    };
    const flow = createFlow(["a", "b", "c"], port);
    flow.route(slugOfHash(hash), true);
    return { flow, log };
  };
  it("a press goes to the product's own address and in", () => {
    const { flow, log } = rig();
    flow.press(1);
    expect(log).toEqual(["go #/b", "enter 1"]);
    expect(flow.inside()).toBe(1);
  });
  it("closing after a press goes back in history", () => {
    const { flow, log } = rig();
    flow.press(2);
    flow.close();
    expect(log.slice(-2)).toEqual(["back", "leave 2"]);
    expect(flow.inside()).toBeNull();
    expect(flow.facing()).toBe(2);
  });
  it("a link opens inside, and its way back stays on the site", () => {
    const { flow, log } = rig("#/c");
    expect(log).toEqual(["enter 2 at once"]);
    flow.close();
    expect(log.slice(-2)).toEqual(["go #", "leave 2"]);
  });
  it("turns leaf by leaf and stops at the ends", () => {
    const { flow, log } = rig();
    flow.turn(1); flow.turn(1); flow.turn(1);
    expect(flow.facing()).toBe(2);
    expect(log).toEqual(["face 1", "face 2"]);
  });
  it("scroll progress picks the leaf", () => {
    const { flow } = rig();
    flow.scrolled(0.99);
    expect(flow.facing()).toBe(2);
    flow.scrolled(0);
    expect(flow.facing()).toBe(0);
  });
  it("ignores an unknown address and a press while inside", () => {
    const { flow, log } = rig("#/nope");
    expect(flow.inside()).toBeNull();
    flow.press(0); flow.press(1);
    expect(log.filter((l) => l.startsWith("enter"))).toEqual(["enter 0"]);
  });
});
