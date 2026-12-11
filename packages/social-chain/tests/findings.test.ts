import { describe, expect, it } from "vitest";
import type { Sample } from "@payroll/marketing-beat-gate";
import { studyFindings, type BarsOutput } from "../src";

const dims = { visual: 0.5, transitions: 0.5, voice: 0.5, effects: 0.5,
  animation: 0.5, hook: 0.5, cover: 0.5 };
const piece = (id: string, kind: Sample["measures"]["kind"],
  score: number): Sample => ({ id, owner: "x",
  evidence: { files: [], stills: [] },
  measures: {
  kind, durationS: null, width: 1, height: 1, shots: 1, cutsPerMin: null,
  transitionKinds: [], voice: "none", music: false, lufs: null,
  textOnScreen: false, arabicText: false, hookChangeBy2s: false,
  sharpness: 0, motion: 0, effects: [],
  judged: Object.fromEntries(Object.keys(dims).map((d) =>
    [d, score])) as never } });

const bars = (client: Sample[], rivals: Sample[]): BarsOutput =>
  ({ bars: {} as never, counts: {} as never,
    comparison: { client, rivals: [{ name: "r", pieces: rivals }] } });

describe("studyFindings", () => {
  it("weakness is one minus the rivals' mean score, per kind", () => {
    const f = studyFindings(bars([piece("c", "reel", 0.9)],
      [piece("a", "reel", 0.2), piece("b", "reel", 0.4),
        piece("p", "picture", 0.9)]));
    expect(f.rivalWeakness).toEqual({ reel: 0.7, picture: 0.1 });
  });
  it("a kind the client rarely or never posts is a gap", () => {
    const client = [...Array.from({ length: 9 }, (_, i) =>
      piece(`c${i}`, "picture", 0.5)), piece("r", "reel", 0.5)];
    const f = studyFindings(bars(client, []));
    expect(f.clientGaps).toEqual(["motion", "carousel"]);
  });
  it("with no client posts there is nothing to call a gap", () => {
    expect(studyFindings(bars([], [])).clientGaps).toEqual([]);
  });
});
