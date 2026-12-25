import { describe, expect, it } from "vitest";
import { filmSizeProblem } from "../../../org/film-sizes.mjs";
import { PROFILES } from "../src/index";

describe("delivery profiles ask films in 1080p or 720p only", () => {
  it("no video profile delivers a larger film", () => {
    const over = PROFILES.filter((p) => p.kind === "video")
      .flatMap((p) => {
        const d = p.pixels?.deliver;
        return d && filmSizeProblem(d.w, d.h) ? [`${p.id} ${d.w}x${d.h}`] : [];
      });
    expect(over).toEqual([]);
  });
});
