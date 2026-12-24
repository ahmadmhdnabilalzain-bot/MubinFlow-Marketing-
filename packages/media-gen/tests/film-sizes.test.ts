// Rule 5ay: films are made in 1080p and 720p only.
import { describe, expect, it } from "vitest";
import { planFal } from "../src";
import { clientWorkGuard } from "../src/route-guard";
import { request } from "./kit";

const said = (x: unknown) => (x as { message?: string }).message ?? "";

/** The prepared still a film starts from. */
const STILL = [{ mime: "image/png", data: "aGk=", role: "first-frame" }] as
  never;

describe("the request to the maker", () => {
  it("no 4vz: refuses a 4K film", () => {
    for (const size of ["4K", "2160p", "1440p"]) {
      const g = clientWorkGuard({ model: "happy_wan", size,
        film: true });
      expect(said(g)).toMatch(/1080p or 720p/);
    }
    expect(clientWorkGuard({ model: "happy_wan", size: "720p",
      film: true })).toBeUndefined();
  });
  it("no 4wf: refuses a 4K still too", () => {
    expect(clientWorkGuard({ model: "nano_banana_3", size: "4K" })
      ?.ok).toBe(false);
  });
  const plan = (width: number, height: number) => planFal(
    request("video", { requestSheet: "x",
      asked: { width, height, lengthSeconds: 5, format: "mp4" } }),
    { sheet: 1, kind: "video", prompt: "a baker" } as never, STILL,
    ["first-frame"]);
  it("refuses a film past 1080p before it is sent", () => {
    expect(said(plan(2520, 1080))).toMatch(/1080p or 720p/);
    expect(said(plan(3840, 2160))).toMatch(/1080p or 720p/);
  });
  it("asks for 720p, never 480p", () => {
    const p = plan(640, 360) as { body?: { resolution?: string } };
    expect(JSON.stringify(p)).toContain('"resolution":"720p"');
  });
});
