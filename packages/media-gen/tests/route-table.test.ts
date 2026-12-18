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
  it("holds only the three allowed models", () => {
    expect(new Set(routeTable().map((r) => r.model))).toEqual(
      new Set(["Nano Banana 3", "Muse Video 2.0", "Happy Wan"]));
  });
});

describe("cheapestRoute", () => {
  it("prices Muse at USD 0.05 a second", () => {
    const c = cheapestRoute("film-from-words", "Muse Video 2.0");
    expect(c?.best).toMatchObject({ route: "higgsfield", micros: 50_000,
      size: "720p" });
  });
  it("never picks a 480p Happy Wan row for client work", () => {
    const c = cheapestRoute("film-from-words", "Happy Wan");
    expect(c?.ranked.some((r) => r.size === "480p")).toBe(false);
    expect(c?.best.micros).toBe(100_000);
    const open = cheapestRoute("film-from-words", "Happy Wan", {},
      { clientWork: false });
    expect(open?.best).toMatchObject({ size: "480p", micros: 50_000 });
  });
  it("holds 1080p at USD 0.20 a second, and a still at the same rates",
    () => {
      const rows = routeTable().filter((r) => r.size === "1080p");
      expect(rows.map((r) => r.micros)).toEqual([200_000, 200_000]);
      expect(cheapestRoute("film-from-still", "Happy Wan")?.best.micros)
        .toBe(100_000);
    });
  it("flags a host estimate above the dated list price", () => {
    const c = cheapestRoute("film-from-words", "Muse Video 2.0",
      { "muse_video_2_0@720p": 90_000 });
    expect(c?.warnings.join(" ")).toContain("above the list price");
    const d = cheapestRoute("film-from-words", "Muse Video 2.0",
      { "muse_video_2_0@720p": 50_000 });
    expect(d?.warnings).toEqual([]);
  });
  it("never chooses a barred row even when it is cheapest", () => {
    const rows = routeTable().filter((r) => r.model === "Happy Wan"
      && r.job === "film-from-still").map((r): RouteRow => ({ ...r,
        micros: r.size === "480p" ? 1 : r.micros }));
    const c = cheapestRoute("film-from-still", "Happy Wan", {}, { rows });
    expect(c?.best.size).not.toBe("480p");
  });
  it("returns nothing for an unknown model", () => {
    expect(cheapestRoute("film-from-words", "Nope")).toBeUndefined();
    expect(cheapestRoute("film-from-words", "Seedance 2.5"))
      .toBeUndefined();
  });
});

describe("the picture route", () => {
  it("holds Nano Banana 3 at 1K: 1120 image tokens at USD 30 a million",
    () => {
      const c = cheapestRoute("picture-from-words", "Nano Banana 3");
      expect(c?.best).toMatchObject({ route: "google", size: "1K",
        micros: 33_600, readAt: "2026-12-11" });
    });
});
