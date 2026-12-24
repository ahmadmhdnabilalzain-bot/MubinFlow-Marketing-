// LEDGER 4rw, 4kg: the search order's production doors. The audits are
// the real site audit and AI-readiness reading, over real HTTP to a
// small local site; the seat's answer is the one outside service stood
// in for here (the live run calls the real door).
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { newSearchOrder, tickSearchOrder }
  from "@payroll/marketing-worker-service";
import { searchDoors, verdictOf, type Ask } from "../src";
import { clientApprove } from "../../worker-service/src/search-client";

let server: Server, site = "";
beforeAll(async () => {
  const page = (title: string) => `<!doctype html><html><head>${title}`
    + "</head><body><h1>Demo Bakery</h1><p>Fresh bread in Dubai."
    + '</p><a href="/about">About</a></body></html>';
  server = createServer((req, res) => {
    const u = req.url ?? "/";
    if (u === "/robots.txt") {
      res.setHeader("content-type", "text/plain");
      return void res.end("User-agent: *\nDisallow:\n");
    }
    res.setHeader("content-type", "text/html");
    res.end(u === "/about" ? page("") : page("<title>Demo Bakery</title>"));
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  site = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
});
afterAll(() => { server?.close(); });

const rules = { seat: "performance-lead", escalateTo: "operations-manager",
  maxReturns: 2 };

// whether the Arabic of the set's lines has passed its gate
const arabic = vi.hoisted(() => ({ passed: false }));
vi.mock("../../worker-service/src/search-set", async (actual) => ({
  ...await actual<typeof import("../../worker-service/src/search-set")>(),
  arabicUnshown: () => !arabic.passed,
}));

describe("the seat's answer", () => {
  it("is taken only as a verdict", () => {
    expect(verdictOf('{"verdict":"approved","notes":[]}'))
      .toEqual({ verdict: "approved", notes: [] });
    expect(verdictOf('ok: {"verdict":"returned","notes":["why"]}').verdict)
      .toBe("returned");
    for (const bad of ["fine", '{"verdict":"yes","notes":[]}',
      '{"verdict":"approved"}',
      '{"verdict":"approved","notes":["1","2","3","4","5","6"]}',
      '{"verdict":"approved","notes":[1]}']) {
      expect(() => verdictOf(bad)).toThrow();
    }
  });
});

describe("the search order over its production doors", () => {
  it("audits the real site, asks the approving seat, hands over a pack",
    async () => {
      const asked: { role: string; task: string }[] = [];
      const ask: Ask = async (a) => { asked.push(a);
        return '{"verdict":"approved","notes":["grounded in the audit"]}'; };
      const out = mkdtempSync(path.join(tmpdir(), "sd-"));
      const ports = searchDoors({ ask, out, maxPages: 4, gapMs: 0,
        allowLocal: true });
      const o = newSearchOrder("S-1", "c1", site, false,
        undefined, ["en", "ar"]);
      for (const [step, proof] of [["brief", undefined],
        ["readback", "chat"], ["payment", "evt_1"]] as const) {
        o.done.push(step);
        if (step === "payment") o.paid = true;
        void proof;
      }
      // LEDGER 4sy, 4ry: the change set is shown to the client and the
      // order waits for their approval before the hand-over
      // an unpassed Arabic line holds the set: the reason is kept for
      // the team and the client is told (4me), then it goes on
      const told: string[] = [];
      const run = () => tickSearchOrder(o, { ...ports, tell: async (_o,
        _k, _kind, line) => { told.push(line.en); } }, "2026-12-20", rules);
      expect((await run()).waitingFor).toBeNull();
      expect(o.held).toContain("Arabic");
      expect(o.done).not.toContain("change-set");
      expect(told.join()).toContain("being checked");
      arabic.passed = true;
      const shown = await run();
      expect(o.held).toBeUndefined();
      expect(shown.waitingFor).toBe("client-approval");
      expect(o.done).toContain("preview");
      expect(o.done).not.toContain("handover");
      expect(clientApprove(o).ok).toBe(true);
      const r = await tickSearchOrder(o, ports, "2026-12-20", rules);
      expect(r.waitingFor).toBeNull();
      expect(o.done).toEqual(expect.arrayContaining(["audit-technical",
        "audit-onpage", "audit-local", "audit-geo", "change-set",
        "approval", "handover"]));
      // the missing title of /about is a real finding of the real audit
      expect(JSON.stringify(o.set?.items)).toMatch(/title/i);
      // the approving seat is the one the rules name, and was shown
      // the changes, not the site
      expect(asked).toHaveLength(1);
      expect(asked[0]!.role).toBe(rules.seat);
      expect(JSON.parse(asked[0]!.task).changes.length)
        .toBe(o.set?.items.length);
      expect(o.set?.approval).toMatchObject({ seat: rules.seat,
        verdict: "approved" });
      const pack = readdirSync(path.join(out, "pack", "c1", "S-1"));
      expect(pack).toEqual(expect.arrayContaining(["README.md",
        "guide.en.md", "guide.ar.md"]));
      expect(readFileSync(path.join(out, "pack", "c1", "S-1",
        "guide.en.md"), "utf8").length).toBeGreaterThan(40);
    }, 120_000);
  it("reads a site on this machine only when told to (proofs only)",
    async () => {
      const ask: Ask = async () => "{}";
      const on = (allowLocal: boolean) => searchDoors({ ask, maxPages: 4,
        gapMs: 0, out: mkdtempSync(path.join(tmpdir(), "sd3-")),
        ...(allowLocal ? { allowLocal } : {}) })
        .audit("audit-onpage", site);
      expect((await on(false)).map((x) => x.id)).not.toContain(
        "title-missing");
      const seen = await on(true);
      expect(seen.find((x) => x.id === "title-missing")?.evidence
        .map((e) => e.url)).toEqual([`${site}about`]);
    }, 60_000);
  it("a seat that answers nothing usable stops the approval, not the "
    + "order's record", async () => {
    const ask: Ask = async () => "I think it looks fine.";
    const out = mkdtempSync(path.join(tmpdir(), "sd2-"));
    const ports = searchDoors({ ask, out, maxPages: 3, gapMs: 0,
      allowLocal: true });
    const o = newSearchOrder("S-2", "c1", site, false,
      undefined, ["en", "ar"]);
    o.done.push("brief", "readback", "payment"); o.paid = true;
    await tickSearchOrder(o, ports, "2026-12-20", rules);
    expect(o.done).not.toContain("approval");
    expect(o.done).not.toContain("handover");
  }, 120_000);
});
