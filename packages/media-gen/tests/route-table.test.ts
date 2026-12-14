// The route table: dated rows from the price modules, cheapest first.
import { describe, expect, it } from "vitest";
import { cheapestRoute, routeTable, type RouteRow } from "../src/route-table";

describe("routeTable", () => {
  it("gives every row a price, a unit and the day it was read", () => {
    for (const r of routeTable()) {
      expect(r.micros, r.row).toBeGreaterThan(0);
      expect(r.readAt, r.row).toMatch(/^\d{4}-\d\d-\d\d$/);
      expect(r.unit, r.row).not.toBe("");
    }
  });
});

describe("cheapestRoute", () => {
  it("picks the cheaper route to Happy Wan and marks the floor", () => {
    const c = cheapestRoute("film-from-words", "Happy Wan");
    expect(c?.best.route).toBe("higgsfield");
    expect(c?.best.micros).toBe(50_000);
    expect(c?.ranked).toHaveLength(2);
    expect(c?.warnings[0]).toContain("floor");
  });
  it("flags a host estimate above the dated list price", () => {
    const c = cheapestRoute("film-from-still", "Seedance 2.5",
      { "bytedance/seedance-2.5/image-to-video": 1_164_000 });
    expect(c?.best.route).toBe("higgsfield");
    expect(c?.warnings.join(" ")).toContain("above the list price");
  });
  it("is silent when the estimate is at or under the list price", () => {
    const c = cheapestRoute("film-from-words", "Kling 3.0 Pro",
      { "fal-ai/kling-video/v3/pro/text-to-video": 168_000 });
    expect(c?.warnings).toEqual([]);
  });
  it("returns nothing for an unknown model", () => {
    expect(cheapestRoute("film-from-words", "Nope")).toBeUndefined();
  });
});

describe("fal Wan 3.0 routes", () => {
  it("holds fal and Higgsfield for words and for a still", () => {
    for (const job of ["film-from-words", "film-from-still"] as const) {
      for (const m of ["Wan 3.0", "Wan 3.0 Prime"]) {
        const c = cheapestRoute(job, m);
        const routes = new Set(c?.ranked.map((r) => r.route));
        expect(routes, `${job} ${m}`).toEqual(
          new Set(["fal", "higgsfield"]));
      }
    }
  });
  it("never picks a 480p row for client work, but ranks it off", () => {
    const c = cheapestRoute("film-from-words", "Wan 3.0");
    expect(c?.ranked.some((r) => r.size === "480p")).toBe(false);
    const open = cheapestRoute("film-from-words", "Wan 3.0", {},
      { clientWork: false });
    expect(open?.ranked.some((r) => r.size === "480p")).toBe(true);
  });
  it("chooses fal at 1080p over a dearer Higgsfield floor", () => {
    const rows = routeTable().filter((r) => r.model === "Wan 3.0"
      && r.job === "film-from-words" && r.size !== "480p")
      .map((r): RouteRow => r.route === "higgsfield"
        ? { ...r, micros: 300_000 } : r);
    const c = cheapestRoute("film-from-words", "Wan 3.0", {},
      { rows });
    expect(c?.best.route).toBe("fal");
    expect(c?.best.size).toBe("720p");
    const only1080 = rows.filter((r) => r.size !== "720p");
    const d = cheapestRoute("film-from-words", "Wan 3.0", {},
      { rows: only1080 });
    expect(d?.best).toMatchObject({ route: "fal", size: "1080p",
      micros: 200_000 });
  });
  it("never chooses a barred row even when it is cheapest", () => {
    const rows = routeTable().filter((r) => r.model === "Wan 3.0 Prime"
      && r.job === "film-from-still").map((r): RouteRow => ({ ...r,
        micros: r.size === "480p" ? 1 : r.micros }));
    const c = cheapestRoute("film-from-still", "Wan 3.0 Prime", {},
      { rows });
    expect(c?.best.size).not.toBe("480p");
  });
});

describe("the studio picture route", () => {
  it("holds our RunPod worker, priced per GPU second", () => {
    const c = cheapestRoute("picture-from-words", "Z-Image-Turbo");
    expect(c?.best.route).toBe("runpod");
    expect(c?.best.row).toBe("serverless:gpu-24gb-pro-second");
    expect(c?.best.readAt).toBe("2026-12-14");
    expect(c?.warnings).toEqual([]);
  });
});
