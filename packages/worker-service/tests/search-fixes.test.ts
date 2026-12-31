import { describe, expect, it } from "vitest";
import { CLIENT, rig } from "../../connect-wordpress/tests/kit";
import {
  applyFix, approveFix, fixLog, memoryFixLog, proposeFix, rollbackFix,
  trackMentions, wantProblem, type FixDoor, type FixPorts, type Want,
} from "../src/search-fixes";
import { changeSetOf, type FindingIn } from "../src/search-set";

const ev = [{ url: "https://client.example/", element: "title" }];
const f = (id: string, level: FindingIn["level"] = "high"): FindingIn =>
  ({ id, level, owner: "seo-specialist", count: 1, evidence: ev });
const audit = () => changeSetOf("https://client.example/", "2026-12-20",
  [f("title-missing"), f("desc-missing", "medium"), f("h1-missing")],
    undefined, ["en", "ar"]);
const T = (to: string, id = 1): Want => ({ kind: "title", type: "page", id,
  to, finding: "title-missing" });

async function ports(over: Parameters<typeof rig>[0] = {}) {
  const r = await rig(over);
  let n = 0;
  const calls: string[] = [];
  const door = new Proxy(r.wp as unknown as FixDoor, { get: (t, k) => {
    calls.push(String(k));
    return (t as any)[k];
  } });
  const p: FixPorts = { door, log: memoryFixLog(),
    now: () => "2026-12-20T08:00:00.000Z", id: () => `fix-${++n}` };
  return { r, p, calls };
}
const posts = (r: Awaited<ReturnType<typeof rig>>) =>
  r.fake.log.filter((l) => l.method === "POST");

async function approved(x: Awaited<ReturnType<typeof ports>>,
  wants: Want[]) {
  const s: any = await proposeFix(x.p, CLIENT, audit(), wants);
  expect(s.ok).toBe(true);
  const a: any = await approveFix(x.p, CLIENT, s.fix, "Client owner");
  expect(a.ok).toBe(true);
  return a.fix;
}

describe("what a fix may be", () => {
  const items = audit().items;
  it("is one of the listed kinds, grounded in a finding", () => {
    expect(wantProblem(T("x"), items)).toBeNull();
    expect(wantProblem({ ...T("x"), kind: "price" as any }, items))
      .toMatch(/not a change a fix may make/);
    expect(wantProblem({ ...T("x"), finding: "ai-no-jsonld" }, items))
      .toMatch(/not a finding of this audit/);
  });
  it("never touches checkout, accounts or legal pages", () => {
    for (const path of ["/checkout", "/cart/", "/my-account/orders",
      "/wp-admin/x", "/privacy", "/terms?x=1"]) {
      expect(wantProblem({ ...T("x"), path }, items)).toMatch(/never/);
    }
    expect(wantProblem({ ...T("x"), path: "/about" }, items)).toBeNull();
    expect(wantProblem({ ...T("x"), path: "/accounting" }, items))
      .toBeNull();
  });
  it("refuses a bad wish before the site is read", async () => {
    const x = await ports();
    const s = await proposeFix(x.p, CLIENT, audit(), [
      { ...T("x"), path: "/checkout" }]);
    expect(s).toMatchObject({ ok: false, code: "not-a-fix" });
    expect(x.calls).toEqual([]);
    expect(await proposeFix(x.p, CLIENT, audit(), [])).toMatchObject({
      code: "invalid-input" });
  });
});

describe("shown first, approved, then applied", () => {
  it("proposes as a diff in both languages and writes nothing", async () => {
    const x = await ports();
    const s: any = await proposeFix(x.p, CLIENT, audit(), [T("New")]);
    expect(s.ok).toBe(true);
    expect(s.shown[0]).toMatchObject({ kind: "title", before: "About us",
      after: "New", finding: "title-missing" });
    expect(s.shown[0].title.en).toBeTruthy();
    // the group has its passing Arabic gate record (4me): the Arabic
    // line is Arabic, not the English standing in its place
    expect(s.shown[0].title.ar).toMatch(/[\u0600-\u06FF]/);
    expect(s.shown[0].title.ar).not.toBe(s.shown[0].title.en);
    expect(posts(x.r)).toHaveLength(0);
    expect(x.r.fake.db.get("page:1")!.title.raw).toBe("About us");
  });
  it("does not apply before the client's yes", async () => {
    const x = await ports();
    const s: any = await proposeFix(x.p, CLIENT, audit(), [T("New")]);
    const a = await applyFix(x.p, CLIENT, s.fix);
    expect(a).toMatchObject({ ok: false, code: "not-approved" });
    expect(posts(x.r)).toHaveLength(0);
    const lines = await fixLog(x.p, CLIENT, s.fix);
    expect(lines.map((l) => l.event)).toEqual(["proposed", "declined"]);
  });
  it("voids the yes when the set is edited after it", async () => {
    const x = await ports();
    const fix = await approved(x, [T("New")]);
    fix.set.changes[0].after = "Other";
    expect(await applyFix(x.p, CLIENT, fix)).toMatchObject({
      ok: false, code: "not-approved" });
    expect(posts(x.r)).toHaveLength(0);
  });
  it("applies an approved set and logs every line", async () => {
    const x = await ports();
    const fix = await approved(x, [T("New"), { kind: "alt-text", id: 5,
      to: "A loaf", finding: "h1-missing" }]);
    const a: any = await applyFix(x.p, CLIENT, fix);
    expect(a).toMatchObject({ ok: true, done: true, rolledBack: false });
    expect(x.r.fake.db.get("page:1")!.title.raw).toBe("New");
    const lines = await fixLog(x.p, CLIENT, fix);
    expect(lines.map((l) => l.event)).toEqual(["proposed", "approved",
      "applied", "applied"]);
    expect(lines.every((l) => l.fix === fix.id && l.at)).toBe(true);
  });
  it("keeps one client's fix from another client", async () => {
    const x = await ports();
    const s: any = await proposeFix(x.p, CLIENT, audit(), [T("New")]);
    expect(await approveFix(x.p, "another", s.fix, "Someone"))
      .toMatchObject({ ok: false });
    expect(await applyFix(x.p, "another", s.fix)).toMatchObject({
      ok: false });
    expect(posts(x.r)).toHaveLength(0);
  });
});

describe("a failed fix is rolled back", () => {
  it("puts back what this run wrote and says so", async () => {
    const x = await ports();
    const fix = await approved(x, [T("New"), T("Contact us", 2)]);
    x.r.fake.db.get("page:2")!.title.raw = "Edited by the owner";
    const a: any = await applyFix(x.p, CLIENT, fix);
    expect(a).toMatchObject({ ok: true, done: false, rolledBack: true,
      needsCheck: false });
    expect(a.steps.map((s: any) => s.status)).toEqual(["applied",
      "refused"]);
    expect(x.r.fake.db.get("page:1")!.title.raw).toBe("About us");
    expect(x.r.fake.db.get("page:2")!.title.raw)
      .toBe("Edited by the owner");
    const e = (await fixLog(x.p, CLIENT, fix)).map((l) => l.event);
    expect(e).toEqual(["proposed", "approved", "applied", "refused",
      "rolled-back"]);
  });
  it("asks for a check when the rollback does not complete", async () => {
    const x = await ports();
    const fix = await approved(x, [T("New"), T("Contact us", 2)]);
    x.r.fake.db.get("page:2")!.title.raw = "Edited by the owner";
    const real = x.p.door;
    const p: FixPorts = { ...x.p, door: { ...real,
      applyChanges: real.applyChanges.bind(real),
      proposeChanges: real.proposeChanges.bind(real),
      approveSet: real.approveSet.bind(real),
      async rollbackChanges() { return { ok: false, code: "platform-error",
        message: "the site did not answer" }; } } };
    const a: any = await applyFix(p, CLIENT, fix);
    expect(a).toMatchObject({ done: false, rolledBack: false,
      needsCheck: true });
    const e = (await fixLog(p, CLIENT, fix)).map((l) => l.event);
    expect(e.at(-1)).toBe("rollback-refused");
  });
});

describe("the client's own rollback", () => {
  it("restores the old value and logs it", async () => {
    const x = await ports();
    const fix = await approved(x, [T("New")]);
    await applyFix(x.p, CLIENT, fix);
    const b: any = await rollbackFix(x.p, CLIENT, fix);
    expect(b).toMatchObject({ ok: true, done: true });
    expect(x.r.fake.db.get("page:1")!.title.raw).toBe("About us");
    const e = (await fixLog(x.p, CLIENT, fix)).map((l) => l.event);
    expect(e.at(-1)).toBe("rolled-back");
  });
  it("leaves newer work alone", async () => {
    const x = await ports();
    const fix = await approved(x, [T("New")]);
    await applyFix(x.p, CLIENT, fix);
    x.r.fake.db.get("page:1")!.title.raw = "Newer by the owner";
    const b: any = await rollbackFix(x.p, CLIENT, fix);
    expect(b.done).toBe(false);
    expect(x.r.fake.db.get("page:1")!.title.raw)
      .toBe("Newer by the owner");
    const e = (await fixLog(x.p, CLIENT, fix)).map((l) => l.event);
    expect(e.at(-1)).toBe("rollback-refused");
  });
});

describe("tracking brand mentions", () => {
  it("stays held, asks nothing and claims no ranking", () => {
    const m = trackMentions({ brand: "Demo Bakery",
      questions: ["best bakery in Dubai", "أفضل مخبز في دبي"] });
    expect(m).toMatchObject({ state: "held", ranking: null,
      questions: 2 });
    expect(m.why).toMatch(/no ranking is claimed/);
  });
});

describe("the proof run (FIX_PROOF=1 prints it)", () => {
  it.runIf(process.env.FIX_PROOF)("shows, applies, fails, rolls back",
    async () => {
      const out = (...a: unknown[]) => console.log(...a);
      const x = await ports();
      const a = audit();
      const s: any = await proposeFix(x.p, CLIENT, a, [
        { kind: "title", type: "page", id: 1, finding: "title-missing",
          to: "Demo Bakery | Fresh bread in Dubai" },
        { kind: "meta-description", type: "page", id: 1,
          finding: "desc-missing",
          to: "Fresh sourdough and Arabic bread baked daily in Dubai." }]);
      out("SHOWN:", JSON.stringify(s.shown.map((h: any) => ({ id: h.change,
        finding: h.finding, en: h.title.en, ar: h.title.ar, before:
        h.before, after: h.after })), null, 1));
      out("WRITES BEFORE YES:", posts(x.r).length);
      out("APPLY WITHOUT YES:", JSON.stringify(
        await applyFix(x.p, CLIENT, s.fix)));
      const ok: any = await approveFix(x.p, CLIENT, s.fix, "Client owner");
      const done: any = await applyFix(x.p, CLIENT, ok.fix);
      out("APPLIED:", JSON.stringify(done.steps), "done", done.done);
      out("SITE NOW:", x.r.fake.db.get("page:1")!.title.raw);
      const b: any = await rollbackFix(x.p, CLIENT, ok.fix);
      out("ROLLBACK:", JSON.stringify(b.steps), "site:",
        x.r.fake.db.get("page:1")!.title.raw);
      const bad = await approved(x, [T("New"), T("Contact us", 2)]);
      x.r.fake.db.get("page:2")!.title.raw = "Edited by the owner";
      const f: any = await applyFix(x.p, CLIENT, bad);
      out("FAILED RUN:", JSON.stringify({ done: f.done, rolledBack:
        f.rolledBack, steps: f.steps, rollback: f.rollback }));
      out("SITE AFTER FAILED RUN:", x.r.fake.db.get("page:1")!.title.raw,
        "|", x.r.fake.db.get("page:2")!.title.raw);
      for (const fx of [ok.fix, bad]) {
        out("LOG", fx.id);
        for (const l of await fixLog(x.p, CLIENT, fx)) {
          out(" ", l.at, l.event, l.change ?? "-", l.detail);
        }
      }
      out("MENTIONS:", JSON.stringify(trackMentions({ brand: "Demo Bakery",
        questions: ["best bakery in Dubai"] })));
    });
});
