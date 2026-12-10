// The narration join with stand-ins: no render, no paid call.
import { describe, expect, it } from "vitest";
import { checkNarration } from "../src/narration-join-check";
import { renderTimeline } from "../src/render";
import { readTimeline, type Timeline } from "../src/timeline";

function cut(seconds = 4): Timeline {
  const r = readTimeline({ canvas: { width: 480, height: 270, fps: 30 },
    sources: [{ id: "s", path: "none.mp4" }],
    tracks: [{ id: "v", kind: "video", items: [
      { id: "a", source: "s", in: 0, out: seconds },
      { id: "b", source: "s", in: 0, out: 2 }] }] });
  if (!r.ok) throw new Error("bad fixture");
  return r.timeline;
}
const receipt = (ok = true, seconds = 3) => ({ ok, refusals: ok ? [] :
  ["line \"l1\": too long"], lines: [{ id: "l1", accepted: ok,
  attempts: 1, seconds: ok ? seconds : null, soft: false }] });

describe("narration join", () => {
  it("refuses a missing receipt", () => {
    const r = checkNarration(cut(), { lines: { a: "l1" } });
    expect(r.ok).toBe(false);
  });
  it("refuses a refused receipt, with its reason", () => {
    const r = checkNarration(cut(), { receipt: receipt(false),
      lines: { a: "l1" } });
    expect(!r.ok && r.refusals[0]?.message).toContain("too long");
  });
  it("refuses a receipt of the wrong shape", () => {
    const r = checkNarration(cut(), { receipt: { ok: true },
      lines: { a: "l1" } });
    expect(r.ok).toBe(false);
  });
  it("refuses a shot shorter than its measured voice", () => {
    const r = checkNarration(cut(3), { receipt: receipt(true, 3),
      lines: { a: "l1" } });
    expect(!r.ok && r.refusals[0]?.where).toBe("a");
  });
  it("takes the voice length from the receipt", () => {
    const r = checkNarration(cut(4), { receipt: receipt(true, 3),
      lines: { a: "l1" } });
    expect(r).toEqual({ ok: true, timing: [{ clip: "a", line: "l1",
      voiceSec: 3, shotSec: 4 }] });
  });
  it("refuses a line or a shot that does not exist", () => {
    const r = checkNarration(cut(), { receipt: receipt(),
      lines: { zz: "l1", b: "nope" } });
    expect(!r.ok && r.refusals).toHaveLength(2);
  });
  it("stops the render before any work", async () => {
    const r = await renderTimeline(cut(), { base: ".", work: "/nonexistent/x",
      mode: "draft", narration: { lines: { a: "l1" } } });
    expect(r.ok).toBe(false);
  });
});
