// The binding each panel uses: one look, one event kind per panel.
import type { EventSpec } from "../src";

export const FRAMES = 12;

export const SPECS: Record<string, (log: (s: string) => void) =>
  EventSpec> = {
  appear: () => ({ kind: "appear", duration: 800, delay: 100,
    threshold: 0.5, params: [
      { param: "opacity", from: 0, to: 1 },
      { param: "scale", from: 0.6, to: 1, ease: "out" },
      { param: "glow", from: 0, to: 0.8 }] }),
  scrollInView: () => ({ kind: "scrollInView", params: [
    { param: "turn", from: 0, to: 180 },
    { param: "glow", from: 0.1, to: 0.9 }] }),
  whileScrolling: () => ({ kind: "whileScrolling", fullSpeed: 1500,
    settleMs: 500, params: [{ param: "glow", from: 0.1, to: 1 },
      { param: "scale", from: 1, to: 1.2 }] }),
  hover: () => ({ kind: "hover", duration: 250, params: [
    { param: "scale", from: 1, to: 1.2, ease: "out" },
    { param: "glow", from: 0.1, to: 1 }] }),
  mouseMove: () => ({ kind: "mouseMove", smoothMs: 90, params: [
    { param: "shiftX", axis: "x", from: -50, to: 50 },
    { param: "shiftY", axis: "y", from: -25, to: 25 }] }),
  stages: log => ({ kind: "stages", onStage: log,
    start: { opacity: 0, scale: 0.6, glow: 0, turn: -30 },
    stages: [
      { name: "intro", at: 0, duration: 600, ease: "out",
        params: { opacity: 1, scale: 1, turn: 0 } },
      { name: "glow", at: 700, duration: 500, params: { glow: 1 } },
      { name: "outro", at: 1400, duration: 500, ease: "in",
        params: { opacity: 0.2, scale: 0.8, turn: 40 } }] }),
  breakpoints: () => ({ kind: "breakpoints",
    base: { scale: 0.7, glow: 0.2 }, rules: [
      { name: "tablet", minWidth: 640, params: { scale: 0.9, glow: 0.5 } },
      { name: "desktop", minWidth: 1024,
        params: { scale: 1.15, glow: 0.9 } }] }),
  scrubPosition: () => ({ kind: "scrub", frames: FRAMES, smoothMs: 40 }),
  scrubTrail: () => ({ kind: "scrub", frames: FRAMES, mode: "trail",
    smoothMs: 40 }),
};
