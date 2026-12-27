// Owner's order, task 4: every route of the app declares its own agent
// (door-seats.ts). A new page, route or action folder with none goes red.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { DOOR_SEATS, doorSeat } from "../src/server/door-seats";

const APP = fileURLToPath(new URL("../src/app", import.meta.url));
const door = (f: string) => /(^|\/)(page\.tsx|route\.tsx?)$/.test(f)
  || (/\.tsx?$/.test(f) && /^["']use server["']/m.test(
    readFileSync(path.join(APP, f), "utf8")));
const routes = [...new Set((readdirSync(APP, { recursive: true }) as
  string[]).filter(door).map((f) => `/${f.replace(/\/?[\w-]+\.tsx?$/, "")}`
  .replace(/\/$/, "") || "/"))].sort();

describe("every route has its own agent", () => {
  it("finds the app's routes", () => {
    expect(routes.length).toBeGreaterThan(50);
  });

  it("none is left to a parent or a default", () => {
    expect(routes.filter((r) => !(r in DOOR_SEATS))).toEqual([]);
  });

  it("no entry names a route that is gone", () => {
    expect(Object.keys(DOOR_SEATS).filter((r) => !routes.includes(r)))
      .toEqual([]);
  });

  it("a new route has no agent", () => {
    expect(doorSeat("/client/brand-new")).toBeUndefined();
    expect(doorSeat("/brand-new")).toBeUndefined();
  });
});
