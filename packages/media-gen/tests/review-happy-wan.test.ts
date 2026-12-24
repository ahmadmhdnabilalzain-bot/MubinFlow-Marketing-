// Review of the Happy Wan builder against the road we call (fal):
// video-happy-wan-road.md says which fields each endpoint takes.
import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt-build";
import { film } from "./prompt-kit";

const wan = (o: object) => buildPrompt(film({ family: "happy-wan",
  seconds: 8, ...o }));
const source = [{ tag: "v1", kind: "video", role: "source",
  use: "the whole film" }];
const fields = (o: object) => {
  const r = wan(o);
  if (!r.ok) throw new Error(JSON.stringify(r.refusals));
  return Object.keys(r.fields).sort();
};

describe("happy wan request fields", () => {
  it("refuses at the build a shape fal does not take", () => {
    const r = wan({ aspect: "4:5" });
    expect(r.ok ? [] : r.refusals.map((x) => x.code)).toContain("aspect");
  });
  it("sends no shape or length on an edit, which follows its source",
    () => {
      expect(fields({ mode: "edit", aspect: "4:5", shots: [],
        refs: source,
        edit: { scope: "the sky", change: "make it dusk" },
      })).toEqual(["audio"]);
    });
  it("sends no shape on an extend, which follows its source", () => {
    expect(fields({ mode: "extend", refs: source,
      extend: { direction: "forward",
      state: "the tray is on the counter" } }))
      .toEqual(["audio", "duration"]);
  });
});
