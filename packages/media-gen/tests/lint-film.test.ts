// Film fault lint: stand-in prompts only; nothing is sent anywhere.
import { describe, expect, it } from "vitest";
import { filmFaults, lintFilm } from "../src/lint-film";

const GOOD = "Medium shot, a baker lifts a loaf from the tray and sets it "
  + "on the rack. Camera pushes in slowly and stops at her hands. The "
  + "loaf ends on the rack, finished. Her lips stay closed.";
const codes = (t: string, o = {}) => filmFaults(t, o).map((i) => i.code);

describe("lintFilm", () => {
  it("passes a clean prompt with no fault", () => {
    expect(codes(GOOD)).toEqual([]);
  });
  it("keeps the base lint and adds faults to warnings", () => {
    const r = lintFilm("Amazing 8k shot, the tin sits on the bench.");
    const fault = r.faults.map((i) => i.code);
    expect(fault).toContain("film-no-end-state");
    expect(r.warnings.map((i) => i.code)).toEqual(
      expect.arrayContaining(fault));
    expect(r.warnings.some((i) => i.code === "booster")).toBe(true);
  });
});

describe("fault rules", () => {
  it("flags stacked moves unless phased", () => {
    const t = "Camera pans and tilts and orbits, ends on the door.";
    expect(codes(t)).toContain("film-stacked-moves");
    expect(codes("First pan to the door, then tilt up; ends on it."))
      .not.toContain("film-stacked-moves");
  });
  it("flags a bare zoom, not a measured one", () => {
    expect(codes("Zoom in on the cup, ends on the lid.")).toContain(
      "film-bare-zoom");
    expect(codes("Dolly in 1 metre over 4 seconds, ends on the lid."))
      .not.toContain("film-bare-zoom");
  });
  it("flags negative phrases only without a negative field", () => {
    const t = "Avoid blur. The cup ends on the table.";
    expect(codes(t)).toContain("film-negative-phrase");
    expect(codes(t, { negativeField: true }))
      .not.toContain("film-negative-phrase");
  });
  it("flags a short line with no mouth state", () => {
    const t = 'A man says "Hello" and the cup ends on the table.';
    expect(codes(t, { seconds: 10 })).toContain("film-short-line");
    expect(codes(t + " His lips close.", { seconds: 10 }))
      .not.toContain("film-short-line");
    expect(codes(t)).not.toContain("film-short-line");
  });
  it("flags an action with no end state", () => {
    expect(codes("A baker lifts a loaf.")).toContain("film-no-end-state");
  });
  it("flags walking without a cycle, and two walkers without a lock",
    () => {
      const t = "Two friends walk down the lane and it ends at the gate.";
      expect(codes(t)).toEqual(expect.arrayContaining([
        "film-walk-no-cycle", "film-walkers-no-lock"]));
      const ok = "Two walkers, heel first, strict left-right, shoulder "
        + "to shoulder, end at the gate.";
      expect(codes(ok)).not.toContain("film-walkers-no-lock");
      expect(codes(ok)).not.toContain("film-walk-no-cycle");
    });
  it("flags a camera move with no endpoint", () => {
    expect(codes("Camera pans across the room. Loaf finished."))
      .toContain("film-move-no-endpoint");
  });
  it("flags a manipulation with no cause chain", () => {
    expect(codes("Hands fold the paper. It ends on the desk."))
      .toContain("film-no-cause-chain");
    const ok = "Left hand holds the sheet steady; the right presses the "
      + "crease, force along the edge; the paper folds flat, finished.";
    expect(codes(ok)).not.toContain("film-no-cause-chain");
  });
  it("flags a group with no headcount", () => {
    expect(codes("A group of friends laugh, ends on the cake."))
      .toContain("film-no-headcount");
    expect(codes("Four friends laugh, ends on the cake."))
      .not.toContain("film-no-headcount");
  });
  it("warns on pack filler words, once, listing each", () => {
    const r = filmFaults("A cinematic, epic shot; the tin ends on the "
      + "bench.");
    const f = r.filter((x) => x.code === "film-filler");
    expect(f).toHaveLength(1);
    expect(f[0]!.message).toContain("cinematic");
    expect(f[0]!.message).toContain("epic");
    expect(codes("Natural light; the tin ends on the bench."))
      .not.toContain("film-filler");
    expect(codes(GOOD)).not.toContain("film-filler");
  });
});
