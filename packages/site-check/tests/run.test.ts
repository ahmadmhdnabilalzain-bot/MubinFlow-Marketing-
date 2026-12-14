import { describe, expect, it } from "vitest";
import { runSiteCheck, type Deps } from "../src/run";
import { CheckFailed, CheckRefused } from "../src/types";

const PNG = Buffer.from([137, 80, 78, 71]);
const OPTS = { url: "http://127.0.0.1:1/", lang: "en" as const,
  widths: [1440, 320, 320] };

function deps(o: { stop?: string; walkBad?: boolean; hang?: boolean } = {}):
  { d: Deps; log: string[] } {
  const log: string[] = [];
  const d: Deps = {
    lock: async () => ({ browser: {} as never, prepare: async () => {},
      stopped: () => o.stop ?? null, stop: () => log.push("stop"),
      close: async () => { log.push("close"); } }),
    bar: async (_b, bo) => {
      log.push(`bar ${bo.widths?.join(",")}`);
      for (const w of bo.widths ?? []) {
        for (let y = 0; y < 6; y++) bo.onShot?.(PNG, w, y * 800);
      }
      if (o.hang) await new Promise(() => {});
      return { results: [{ id: "overflow", status: "PASS" as const,
        evidence: "none" }, { id: "type ratio", status: "INFO" as const,
        evidence: "info" }, { id: "font sizes", status: "PASS" as const,
        evidence: "ok" }],
      pictures: (bo.widths ?? []).map((width) => ({ width, bytes: PNG,
        ext: "png" as const })) };
    },
    walk: async (w) => { log.push(`walk ${w.phone ? "phone" : "desktop"}`);
      return [{ id: "tab-order", ok: !o.walkBad, element: "a", page: "p",
        note: "x" }]; },
  };
  return { d, log };
}

describe("runSiteCheck with a stand-in browser", () => {
  it("runs the bar at the sorted, distinct widths and the walks", async () => {
    const { d, log } = deps();
    const r = await runSiteCheck(OPTS, d);
    expect(log).toEqual(["bar 320,1440", "walk phone", "walk desktop",
      "close"]);
    expect(r.checks.map((c) => [c.id, c.status, c.never])).toEqual([
      ["overflow", "PASS", ["L8"]], ["type ratio", "INFO", ["S5"]],
      ["font sizes", "PASS", []], ["keyboard", "PASS", ["T2"]]]);
    expect(r.pictures.map((p) => p.width)).toEqual([320, 1440]);
    expect(r.frames.length).toBe(8);
  });

  it("walks only the desktop when no width is a phone", async () => {
    const { d, log } = deps();
    await runSiteCheck({ ...OPTS, widths: [1280, 1920] }, d);
    expect(log.filter((l) => l.startsWith("walk")))
      .toEqual(["walk desktop"]);
  });

  it("reports a failing walk as a FAIL check", async () => {
    const r = await runSiteCheck(OPTS, deps({ walkBad: true }).d);
    expect(r.checks.at(-1)).toMatchObject({ id: "keyboard",
      status: "FAIL" });
  });

  it("is refused if a page left the site, and still closes", async () => {
    const { d, log } = deps({ stop: "the page left the client's own site" });
    await expect(runSiteCheck(OPTS, d)).rejects.toBeInstanceOf(CheckRefused);
    expect(log.at(-1)).toBe("close");
  });

  it("stops and closes when the time runs out", async () => {
    const { d, log } = deps({ hang: true });
    await expect(runSiteCheck({ ...OPTS, seconds: 0.05 }, d))
      .rejects.toBeInstanceOf(CheckFailed);
    expect(log).toContain("stop");
    expect(log.at(-1)).toBe("close");
  });

  it("asks for at least one width", async () => {
    await expect(runSiteCheck({ ...OPTS, widths: [] }, deps().d))
      .rejects.toBeInstanceOf(CheckFailed);
  });
});
