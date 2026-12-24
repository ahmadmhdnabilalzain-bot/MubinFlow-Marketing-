// Review of the owner's noes: no 4K by any road (4vz, 4wf).
import { describe, expect, it } from "vitest";
import { planFal, planFalOp } from "../src";
import { clientWorkGuard } from "../src/route-guard";
import { request } from "./kit";

type Said = { message?: string } | undefined;
const said = (x: unknown) => (x as Said)?.message ?? "";
const CK = { check: { notes: [], sections: [] } };
const picture = (width: number, height: number) => planFal(
  request("image", { model: "nano_banana_3", requestSheet: "x",
    asked: { width, height, format: "png" } }),
  { sheet: 1, kind: "image", prompt: "a loaf" } as never, [], []);

describe("4K asked for without the word", () => {
  it("no 4wf: refuses a picture whose pixels need the 4K tier", () => {
    for (const [w, h] of [[3000, 3000], [3840, 2160], [2800, 1575]]) {
      expect(said(picture(w!, h!)), `${w}x${h}`).toMatch(/4K is not made/);
    }
    expect(said(picture(2048, 2048))).toBe("");
  });
  it("no 4wf: refuses 4K asked of the maker's own function", () => {
    for (const resolution of ["4K", "8K"]) {
      const op = planFalOp("nano_banana_3", "generate",
        { prompt: "a loaf", resolution }, CK);
      expect(said(op), resolution).toMatch(/4K is not made/);
    }
  });
  it("no 4vz: refuses 4K written as pixels or UHD", () => {
    for (const size of ["3840x2160", "4096x4096", "UHD"]) {
      expect(said(clientWorkGuard({ model: "nano_banana_3", size })), size)
        .toMatch(/4K is not made/);
    }
    for (const size of ["uhd", "3840*2160"]) {
      expect(said(clientWorkGuard({ model: "happy_wan", size,
        film: true })), size).not.toBe("");
    }
    expect(clientWorkGuard({ model: "nano_banana_3", size: "2048x2048" }))
      .toBeUndefined();
  });
});
