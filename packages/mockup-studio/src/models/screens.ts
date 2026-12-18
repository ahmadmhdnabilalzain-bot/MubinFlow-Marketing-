// Tablets, desktop and smart displays, watches.
import type { MarketingModel, MarketingPart } from "../types";
import { ALU, BLACK, box, cyl, face, mat, model, rock, slate, TITAN }
  from "./helpers";

function tablet(id: string, name: string, about: string, o: {
  poses: string[]; mood?: "studio" | "daylight" | "night" | "stage";
  extra?: MarketingPart[]; frame?: ReturnType<typeof mat>;
  floor?: boolean }): MarketingModel {
  const w = 17.8, h = 24.4;
  const parts = [box("body", w, h, 0.62, 1.2, [0, 0, 0], o.frame ?? ALU),
    face("screen", w - 1, h - 1, [0, 0, 0.32], { screen: true, r: 0.5,
      empty: "#1c2433" }), cyl("cam", 0.14, 0.05, [0, h / 2 - 0.5, 0.33],
      BLACK, [90, 0, 0]), ...(o.extra ?? [])];
  return model(id, "tablet", name, about, parts, { poses: o.poses,
    aspect: (w - 1) / (h - 1), mood: o.mood ?? "studio",
    floor: o.floor ?? false });
}

function monitor(id: string, name: string, about: string, w: number,
  h: number, poses: string[], smart = false): MarketingModel {
  const base = smart
    ? [box("foot", w * 0.55, 1.2, 9, 0.5, [0, -h / 2 - 3.2, -2],
      mat("#3b3d41", 0.9, 0))]
    : [box("neck", 5, h * 0.42, 1.8, 0.4, [0, -h / 2 - h * 0.17, -3.4],
      ALU), box("foot", w * 0.34, 1, 20, 0.5, [0, -h / 2 - h * 0.38, 0],
      ALU)];
  const parts = [box("body", w, h, 1.6, 0.8, [0, 0, 0], smart
    ? mat("#e7e3da", 0.8, 0) : ALU), face("screen", w - 1.4, h - 1.4,
    [0, 0, 0.82], { screen: true, r: 0.3, empty: "#1c2433" }), ...base];
  return model(id, "monitor", name, about, parts, { poses,
    aspect: (w - 1.4) / (h - 1.4), floor: true,
    mood: smart ? "daylight" : "studio" });
}

function watch(): MarketingModel {
  const strap = mat("#2b2d31", 0.7, 0);
  const parts = [box("strapA", 3.9, 8.2, 0.55, 0.3, [0, 5.4, -0.2], strap),
    box("strapB", 3.9, 8.2, 0.55, 0.3, [0, -5.4, -0.2], strap),
    box("case", 4.5, 5.5, 1.15, 1.5, [0, 0, 0], TITAN),
    face("screen", 3.9, 4.8, [0, 0, 0.59], { screen: true, r: 1.2,
      empty: "#0b0d12" }),
    cyl("crown", 0.3, 0.5, [2.45, 0.9, 0], ALU, [0, 0, 90])];
  return model("watch", "watch", "Watch Mockup", "A smartwatch on a "
    + "soft strap, the design on its face.", parts, { poses: ["hero",
    "front", "angled", "side", "back"], aspect: 3.9 / 4.8 });
}

export function screenModels(): MarketingModel[] {
  return [
    tablet("tablet", "Tablet Mockup", "A tablet standing in the "
      + "studio.", { poses: ["studio", "turned", "held", "hero", "front",
      "angled", "side", "top"] }),
    tablet("rock-tablet", "Rock Tablet Mockup", "A tablet leaning on a "
      + "stone.", { poses: ["overhead", "low", "corner", "side"],
      extra: [rock([0, -17, -7], 1.6)], floor: true }),
    tablet("slate-tablet", "Slate Tablet Mockup", "A tablet lying on a "
      + "slab of slate.", { poses: ["hero", "front", "angled", "flat",
      "back"], extra: [slate([0, -0.9, 0], 34, 40)], floor: true }),
    tablet("daylight", "Daylight Tablet Mockup", "A tablet in soft "
      + "window light.", { poses: ["hero", "front", "angled", "side",
      "back"], mood: "daylight", frame: mat("#e6dfd2", 0.5, 0.6) }),
    monitor("desktop", "Desktop Display Mockup", "A desktop display on "
      + "its stand.", 59, 34, ["hero", "front", "angled", "side", "back"]),
    monitor("home-display", "Home Display Mockup", "A countertop home "
      + "display with a fabric base.", 22, 14, ["hero", "front", "side",
      "close-up", "wide"], true),
    monitor("smart-display", "Smart Display Mockup", "A smart display "
      + "with a speaker base.", 24, 15, ["hero", "front", "angled",
      "side", "back"], true),
    watch(),
  ];
}
