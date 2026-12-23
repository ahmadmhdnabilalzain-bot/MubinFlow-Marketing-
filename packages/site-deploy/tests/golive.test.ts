import { describe, expect, it } from "vitest";
import {
  backUp, buildHandover, checkRemoval, deleteDue, forgetAccess,
  freeChecks, goLive, hashFiles, fingerprintOf, isFresh, preLaunchGate,
  PRE_LAUNCH, smokeTest, type ReleaseRecord,
} from "../src";
import type { GoLiveInput, PreLaunch } from "../src/golive";
import type { SftpClient } from "../src/adapters/sftp";
import {
  file, hostRef, on, opts, reply, scripted, vault, CLIENT,
} from "./kit";

const NOW = Date.parse("2026-12-12T21:00:00Z");
const pass: PreLaunch = Object.fromEntries(PRE_LAUNCH.map((c) =>
  [c, { pass: true, evidence: `${c} report` }]));
const files = [file("index.html", "<h1>Demo Bakery</h1>")];
const release = (): ReleaseRecord => ({ classId:
  "publish-page-or-site-change", by: "client-owner", at: "t",
planHash: fingerprintOf(files, null) });
const record = (over = {}) => ({ takenAt: "2026-12-12T20:30:00Z",
  hash: "h", fileCount: 0, limits: [], liveRef: "dpl_old",
  rehearsal: { state: "platform-rollback" as const }, ...over });
const input = (over: Partial<GoLiveInput> = {}): GoLiveInput => ({
  host: hostRef("vercel"), files, config: null, backup: { files: [], notes: [],
    limits: [], liveRef: "dpl_old" }, record: record(), release: release(),
  preLaunch: pass, stagingProved: true, now: NOW,
  smoke: { base: "https://demobakery.example", pages: ["/", "/contact"],
    marker: "Demo Bakery" }, ...over });

describe("the free checks before any write", () => {
  it("name every pre-launch check that is missing, failed or unproved",
    () => {
      expect(preLaunchGate(pass).ok).toBe(true);
      const some = { ...pass }; delete some["ssl"];
      expect(preLaunchGate(some)).toMatchObject({ ok: false,
        message: "not run: ssl" });
      const bad = { ...pass, forms: { pass: false, evidence: "x" } };
      expect(preLaunchGate(bad)).toMatchObject({ message: "failed: forms" });
      const bare = { ...pass, mail: { pass: true, evidence: "" } };
      expect(preLaunchGate(bare)).toMatchObject({
        message: "no evidence: mail" });
    });
  it("refuse a site that fails an SEO or GEO gate (4tc)", () => {
    const bad = { ...pass, "seo-geo": { pass: false,
      evidence: "robots-bots: OAI-SearchBot is blocked" } };
    expect(preLaunchGate(bad)).toMatchObject({ ok: false,
      message: "failed: seo-geo" });
    const none = { ...pass }; delete none["seo-geo"];
    expect(preLaunchGate(none)).toMatchObject({
      message: "not run: seo-geo" });
  });
  it("refuse each missing piece, each naming what to do", () => {
    const some = { ...pass }; delete some["phones"];
    const cases: [Partial<GoLiveInput>, string][] = [
      [{ preLaunch: some }, "pre-launch-checks"],
      [{ stagingProved: false }, "staging-not-proved"],
      [{ release: undefined }, "release-missing"],
      [{ release: { ...release(), planHash: "other" } }, "release-stale"],
      [{ release: { ...release(), classId: "change-dns-and-mail-records" } },
        "release-wrong"],
      [{ record: record({ takenAt: "2026-12-12T18:00:00Z" }) },
        "restore-point-stale"]];
    for (const [over, code] of cases) {
      expect(freeChecks(input(over)), code).toMatchObject({ ok: false,
        code });
    }
    expect(freeChecks(input()).ok).toBe(true);
  });
  it("refuse a release of another build of the same size (W-GO-LIVE)",
    () => {
      const other = [file("index.html", "<h1>Demo Cakery</h1>")];
      expect(freeChecks(input({ files: other })))
        .toMatchObject({ ok: false, code: "release-stale" });
    });
  it("refuse a build that still lacks an address, naming it", () => {
    const needs = file("golive-needs.json", JSON.stringify({ missing:
      ["the inbox of the contact form (the setting SITE_FORM_INBOX)"] }));
    expect(freeChecks(input({ files: [...files, needs] })))
      .toMatchObject({ ok: false, code: "not-connected",
        message: expect.stringContaining("SITE_FORM_INBOX") });
  });
  it("write nothing when they fail", async () => {
    const { http, seen } = scripted();
    const r = await goLive(opts(http), input({ stagingProved: false }));
    expect(r.ok).toBe(false);
    expect(seen).toHaveLength(0);
  });
  it("count a restore point as fresh for an hour only", () => {
    const rec = record();
    expect(isFresh(rec, NOW)).toBe(true);
    expect(isFresh(rec, NOW + 3_600_000)).toBe(false);
    expect(isFresh(rec, Date.parse("2026-12-12T20:00:00Z"))).toBe(false);
  });
});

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

describe("going live", () => {
  it("deploys, smoke-tests, and tells the managers", async () => {
    const { http } = scripted(...vercel, site(true));
    const r = await goLive(opts(http), input());
    expect(r).toMatchObject({ ok: true, deployId: "dpl_new",
      notify: ["operations-manager", "account-manager"] });
  });
  it("rolls back when the smoke test fails and says what failed",
    async () => {
      const { http, seen } = scripted(...vercel, site(false));
      const r = await goLive(opts(http), input());
      expect(r).toMatchObject({ ok: false, code: "rolled-back",
        next: "triage" });
      expect(seen.at(-1)?.url).toContain("/promote/dpl_old");
    });
  it("rolls back when the 60-minute watch sees a failure", async () => {
    let n = 0;
    const slept: number[] = [];
    const { http } = scripted(...vercel, (r) => {
      if (!r.url.startsWith("https://demobakery.example")) return undefined;
      n++;
      return n > 2 ? reply(503) : reply(200, "<h1>Demo Bakery</h1>");
    });
    const r = await goLive(opts(http), input({ watch: { minutes: 60,
      everyMinutes: 15, sleep: async (ms) => { slept.push(ms); } } }));
    expect(r).toMatchObject({ ok: false, code: "rolled-back" });
    expect(slept[0]).toBe(900_000);
  });
  it("sends a failed rollback of a first launch to the triage seat",
    async () => {
      const { http } = scripted(...vercel.slice(0, 2), site(false));
      const r = await goLive(opts(http), input({ backup: { files: [],
        notes: [], limits: [] } }));
      expect(r).toMatchObject({ ok: false, code: "no-earlier-version",
        next: "triage" });
      // nothing came before, so nothing is said to have been put back
      if (!r.ok) expect(r.message).toContain("no earlier version");
    });
  it("smoke test names a missing marker and an unreachable page",
    async () => {
      const bad = await smokeTest(scripted(() => reply(200, "empty")).http,
        { base: "https://x.example", pages: ["/"], marker: "Demo" });
      expect(bad[0]).toContain("lacks the expected content");
      const down = await smokeTest(async () => { throw new Error("x"); },
        { base: "https://x.example", pages: ["/"], marker: "Demo" });
      expect(down[0]).toContain("did not answer");
    });
});

function memFiles(initial: Record<string, string>) {
  const m = new Map(Object.entries(initial));
  const c: SftpClient = {
    async list(d) { return [...m.keys()].filter((p) => p.startsWith(`${d}/`))
      .map((p) => p.slice(d.length + 1)); },
    async read(p) { return new TextEncoder().encode(m.get(p) ?? ""); },
    async write(p, b) { m.set(p, new TextDecoder().decode(b)); },
    async remove(p) { m.delete(p); },
    async close() { /* nothing */ },
  };
  return { c, m };
}

describe("backup and the restore rehearsal", () => {
  it("stores the files, hashes them and times a restore on staging",
    async () => {
      const mem = memFiles({ "/site/index.html": "old" });
      let t = Date.parse("2026-12-12T20:00:00Z");
      const clock = { now: () => (t += 1500) };
      const put: string[] = [];
      const o = opts(scripted().http, { sftp: () => mem.c });
      const r = await backUp(o, hostRef("sftp"),
        { put: async (_c, at) => { put.push(at); } }, clock);
      expect(r).toMatchObject({ ok: true, record: { fileCount: 1,
        rehearsal: { state: "done", ms: 1500 } } });
      expect(put).toHaveLength(1);
      expect([...mem.m.keys()]).toEqual(["/site/index.html"]);
      if (r.ok) {
        expect(r.record.hash).toBe(hashFiles(r.backup));
        expect(r.record.limits[0]).toContain("database");
      }
    });
  it("says a platform host rolls back by a platform call", async () => {
    const { http } = scripted(
      on("GET", "/v9/projects/", reply(200,
        { targets: { production: { id: "dpl_old" } } })));
    const r = await backUp(opts(http), hostRef("vercel"),
      { put: async () => undefined }, { now: () => NOW });
    expect(r).toMatchObject({ ok: true, record: { liveRef: "dpl_old",
      rehearsal: { state: "platform-rollback" } } });
  });
});

describe("hand-over and revoke", () => {
  it("lists what to delete, the reminder, the next-day check, no secret",
    () => {
      const h = buildHandover("cpanel", "2026-12-14", ["staging folder"]);
      expect(h.revoke[0]).toContain("API token");
      expect(h.reminderOn).toBe("2026-12-21");
      expect(h.nextDayCheckOn).toBe("2026-12-15");
      expect(h.broadNote).toContain("rotate");
      expect(h.created).toEqual(["staging folder"]);
      expect(h.neverDone.join(" ")).toContain("authorisation code");
    });
  const probe = [on("GET", "/v2/user", reply(200, {})),
    on("GET", "/v9/projects/", reply(200, {}))];
  it("confirms removal when the token is now rejected", async () => {
    const { http } = scripted(on("GET", "/v2/user", reply(401)));
    expect(await checkRemoval(opts(http), hostRef("vercel")))
      .toMatchObject({ ok: true, removal: { state: "confirmed" } });
  });
  it("says so, and tries nothing else, when access still works",
    async () => {
      const { http, seen } = scripted(...probe);
      const r = await checkRemoval(opts(http), hostRef("vercel"));
      expect(r).toMatchObject({ ok: true,
        removal: { state: "still-active" }, tell: ["client", "triage"] });
      expect(seen.every((x) => x.method === "GET")).toBe(true);
    });
  it("reports unknown when the host is down, for another try",
    async () => {
      const { http } = scripted(on("GET", "/v2/user", reply(503)));
      expect(await checkRemoval(opts(http), hostRef("vercel")))
        .toMatchObject({ ok: true, removal: { state: "unknown" } });
    });
  it("deletes the secret on confirmation, at close or after 30 days",
    async () => {
      const base = { handedOn: "2026-12-14", now: Date.parse("2026-12-20"),
        closed: false, confirmed: false };
      expect(deleteDue(base)).toBe(false);
      expect(deleteDue({ ...base, confirmed: true })).toBe(true);
      expect(deleteDue({ ...base, closed: true })).toBe(true);
      expect(deleteDue({ ...base, now: Date.parse("2027-01-13") })).toBe(true);
      const v = vault(); const o = opts(scripted().http,
        { secrets: v.secrets });
      expect(await forgetAccess(o, hostRef("vercel"))).toMatchObject(
        { ok: true });
      expect(v.forgotten).toEqual(["secret:site-host:abcd1234"]);
      expect(CLIENT).toBe("demo-bakery");
    });
});

describe("a site with a contact form", () => {
  const form = [...files, file("contact.html",
    '<form action="/api/forms/contact" method="post">')];
  const withForm = input({ files: form, release: { ...release(), planHash:
    fingerprintOf(form, null) } });
  it("is not switched with no form server address", async () => {
    const { http, seen } = scripted();
    const r = await goLive(opts(http), withForm);
    expect(r).toMatchObject({ ok: false, code: "not-connected" });
    expect(seen).toHaveLength(0);
  });
  it("is not switched when the server part does not answer", async () => {
    const { http, seen } = scripted(() => reply(404, {}));
    const r = await goLive(opts(http), { ...withForm,
      formServer: "https://forms.demo.example" });
    expect(r).toMatchObject({ ok: false, code: "not-connected" });
    expect(seen.map((s) => s.url))
      .toEqual(["https://forms.demo.example/api/forms/contact"]);
  });
});
