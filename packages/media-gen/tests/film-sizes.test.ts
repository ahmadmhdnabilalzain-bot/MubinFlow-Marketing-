// Rule 5ay: films are made in 1080p and 720p only.
import { describe, expect, it } from "vitest";
import { planFal } from "../src";
import { clientWorkGuard } from "../src/route-guard";
import { request } from "./kit";

const said = (x: unknown) => (x as { message?: string }).message ?? "";

describe("the request to the maker", () => {
  it("refuses a 4K film even with a written ask", () => {
    for (const size of ["4K", "2160p", "1440p"]) {
      const g = clientWorkGuard({ model: "happy_wan", size, film: true },
        true);
      expect(said(g)).toMatch(/1080p or 720p/);
    }
    expect(clientWorkGuard({ model: "happy_wan", size: "720p",
      film: true })).toBeUndefined();
  });
  it("still allows a 4K still with the written ask", () => {
    expect(clientWorkGuard({ model: "nano_banana_3", size: "4K" }, true))
      .toBeUndefined();
  });
  const plan = (width: number, height: number) => planFal(
    request("video", { requestSheet: "x",
      asked: { width, height, lengthSeconds: 5, format: "mp4" } }),
    { sheet: 1, kind: "video", prompt: "a baker" } as never, [], []);
  it("refuses a film past 1080p before it is sent", () => {
    expect(said(plan(2520, 1080))).toMatch(/1080p or 720p/);
    expect(said(plan(3840, 2160))).toMatch(/1080p or 720p/);
  });
  it("asks for 720p, never 480p", () => {
    const p = plan(640, 360) as { body?: { resolution?: string } };
    expect(JSON.stringify(p)).toContain('"resolution":"720p"');
  });
});
