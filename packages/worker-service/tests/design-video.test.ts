// The video road: a video whose design fails for ever (its film, or its
// cover) holds only itself; the other videos are made, and their stories.
import { describe, expect, it } from "vitest";
import { MIX1, monthRig } from "./social-month-kit";

describe("a video whose design fails for ever", () => {
  it.each([["motion", "a film"], ["cinematic", "a film cover"]])(
    "%s (%s): the other videos are made", async (form) => {
      const r = monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true });
      await r.tick();
      const videos = (await r.state()).pieces
        .filter((p: { kind: string }) => p.kind === "reel");
      const bad = videos.find((p: { form: string }) => p.form === form)!.id;
      const made = r.ports.makeVideo!;
      r.ports.makeVideo = async (c, o, p, s) => {
        if (p.id === bad) {
          throw new Error("the design asked for failed: no browser");
        }
        return made(c, o, p, s);
      };
      for (const p of videos) {
        r.acts.push({ id: `a-${p.id}`, piece: p.id, kind: "script-approve",
          at: "" });
      }
      for (let h = 0; h < 40; h += 1) { r.hours(6); await r.tick(); }
      const after = await r.state();
      const done = after.pieces.filter((p: { kind: string; files: string[] }) =>
        p.kind === "reel" && p.files.length > 0).map((p: { id: string }) =>
        p.id);
      expect(done.sort()).toEqual(videos.map((p: { id: string }) => p.id)
        .filter((id: string) => id !== bad).sort());
      const stories = (after.stories ?? []).map((s: { id: string }) => s.id)
        .join(" ");
      expect(stories).not.toContain(`${bad}-`);
    }, 120_000);
});
