// The deploy step leaves the built files where the live check reads
// them (LEDGER 4lo): a fixture build is deployed, then live-checked
// from the folder, with nothing hand-made in between.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  goLive, fingerprintOf, liveCheck, PRE_LAUNCH, readBuildOf, writeBuild,
  type Resolver,
} from "../src";
import type { GoLiveInput, PreLaunch } from "../src/golive";
import { file, hostRef, on, opts, reply, scripted } from "./kit";

const pass: PreLaunch = Object.fromEntries(PRE_LAUNCH.map((c) =>
  [c, { pass: true, evidence: `${c} report` }]));
const files = [file("index.html", "<h1>Demo Bakery</h1>"),
  file("menu/index.html", "<h1>Menu</h1>"), file("robots.txt", "ok")];
const vercel = [on("POST", "/v13/deployments", reply(200,
  { id: "dpl_new", url: "demo.vercel.example" })),
on("POST", "/v2/files", reply(200, {})),
on("GET", "/v13/deployments/", reply(200, { readyState: "READY" })),
on("GET", "/v7/deployments", reply(200, { deployments: [] })),
on("GET", "/v9/projects/", reply(200, { id: "prj",
  targets: { production: { id: "dpl_new" } } })),
on("POST", "/v10/projects/prj/promote/", reply(201, {}))];
const site = (ok: boolean) => (r: { url: string }) =>
  r.url.startsWith("https://demobakery.example")
    ? (ok ? reply(200, "<h1>Demo Bakery</h1>") : reply(500)) : undefined;
const input = (build?: { root: string; name: string }): GoLiveInput => ({
  host: hostRef("vercel"), files, config: null, backup: { files: [], notes: [],
    limits: [], liveRef: "dpl_old" }, record: { takenAt:
      "2026-12-12T20:30:00Z", hash: "h", fileCount: 0, limits: [],
    liveRef: "dpl_old", rehearsal: { state: "platform-rollback" } },
  release: { classId: "publish-page-or-site-change", by: "client-owner",
    at: "t", planHash: fingerprintOf(files, null) },
  preLaunch: pass, stagingProved: true,
  now: Date.parse("2026-12-12T21:00:00Z"),
  smoke: { base: "https://demobakery.example", pages: ["/"],
    marker: "Demo Bakery" }, ...(build ? { build } : {}) });
const root = () => mkdtempSync(path.join(tmpdir(), "builds-"));

describe("the build folder", () => {
  it("deploy writes the built files; the live check reads them",
    async () => {
      const b = { root: root(), name: "demo-bakery" };
      const { http } = scripted(...vercel, site(true));
      const r = await goLive(opts(http), input(b));
      expect(r).toMatchObject({ ok: true });
      const pages = readBuildOf(b);
      expect(pages.map((p) => p.path).sort())
        .toEqual(["/", "/menu/", "/robots.txt"]);
      const res: Resolver = { a: async () => ["198.51.100.7"],
        cname: async () => [] };
      const served = scripted(
        on("GET", "https://demobakery.example/menu/",
          reply(200, "<h1>Menu</h1>")),
        on("GET", "https://demobakery.example/robots.txt",
          reply(200, "ok")),
        on("GET", "https://demobakery.example/",
          reply(200, "<h1>Demo Bakery</h1>")));
      const live = await liveCheck(served.http, res, { domain:
        "demobakery.example", pointsAt: { type: "A",
          content: "198.51.100.7" }, pages, version: 1, at: "t" });
      expect(live.passed).toBe(true);
    });
  it("a deploy that rolls back leaves no build folder", async () => {
    const b = { root: root(), name: "demo-bakery" };
    const { http } = scripted(...vercel, site(false));
    const r = await goLive(opts(http), input(b));
    expect(r.ok).toBe(false);
    expect(() => readBuildOf(b)).toThrow();
  });
  it("refuses a name that is not plain and a path that climbs", () => {
    const r = root();
    expect(() => writeBuild({ root: r, name: "../x" }, files)).toThrow();
    expect(() => writeBuild({ root: r, name: "ok" },
      [file("../../evil.html", "x")])).toThrow(/outside/);
  });
});
