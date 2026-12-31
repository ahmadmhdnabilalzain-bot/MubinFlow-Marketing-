// A provider with no guide gets one (LEDGER 4mb): a task opens when
// the guide is refused, an agent drafts from the provider's own help
// pages, a second checks every step, three rounds at most, and only a
// checked guide is served. Faults are planted in lab/w-adjust-guide.
import { pointed, pointedSeats }
  from "../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingOpenJob, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import type { MarketingGuideDraft } from "@payroll/contract";
import {
  marketingBuildGuide, marketingGuideSentence, marketingKeptGuides,
  marketingNeedGuide, marketingSetupGuide, MARKETING_GUIDE_ROLES,
  MARKETING_GUIDE_SENTENCES, type GuideChecker, type GuideDrafter,
  type GuidePage,
} from "../src";

const OP = "operator-own", C = "rimal-cafe", D = "client-site.ae";
const URL1 = "https://help.zedhosting.example/dns/add-record";
const PAGE: GuidePage = { url: URL1, text: "Add a DNS record. ".repeat(30) };
const RECS = [{ type: "A" as const, name: "@", value: "192.0.2.10",
  ttl: 3600 }, { type: "CNAME" as const, name: "www",
  value: "site.host.example", ttl: 3600 }];

async function world() {
  const store = marketingMemoryStore();
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 17, 9, 0, t++)).toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 42, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: { kind: "agent", id: "operations-manager" } });
  const job = j.ok ? j.job.number : "";
  const opened = await marketingNeedGuide(env, OP, C, job, "Zed Hosting",
    D);
  expect(opened.ok ? "" : opened.message).toBe("");
  return { env, store, job };
}

const step = (id: string, over: Record<string, unknown> = {}) => ({ id,
  text: { en: `Do ${id}.`, ar: `نفّذ ${id}.` }, screen: `Screen of ${id}`,
  source: 0, ...over });
const draft = (over: Partial<MarketingGuideDraft> = {}):
MarketingGuideDraft => ({ id: "zedhosting", checked: false,
  provider: { en: "Zed Hosting", ar: "زد هوستنغ" }, read: "2026-12-17",
  sources: [{ url: URL1, about: "Zed Hosting: add a DNS record" }],
  root: { en: "@", ar: "@" }, nameServers: [],
  steps: [step("sign-in"), step("open-dns"),
    step("add", { each: true, text: { en: "Add {type} {name} {value}.",
      ar: "أضف {type} {name} {value}." } }), step("save")], ...over });
const drafting = (list: unknown[]): GuideDrafter & { calls: unknown[] } => {
  const f = Object.assign(async (i: unknown) => {
    f.calls.push(i);
    const d = list[Math.min(f.calls.length, list.length) - 1];
    return { draft: d, read: [PAGE],
      said: `Draft ${f.calls.length}: written from the help page.` };
  }, { calls: [] as unknown[] });
  return f;
};
const checking = (verdicts: (boolean | "missing")[]):
GuideChecker & { calls: number } => {
  const f = Object.assign(async (i: { guide: MarketingGuideDraft }) => {
    const ok = verdicts[Math.min(f.calls++, verdicts.length - 1)];
    return { said: ok === true ? "Every step is on the page."
      : "A step is not on the page yet.",
    steps: i.guide.steps.map((s, n) => ({ id: s.id,
      ok: ok === true || (ok === "missing" && n > 0),
      note: ok === true ? "supported by the page" : "not on the page" }))
      .filter((s, n) => !(ok === "missing" && n === 0)) };
  }, { calls: 0 });
  return f;
};
const run = (w: Awaited<ReturnType<typeof world>>, d: GuideDrafter,
  c: GuideChecker, arabic?: (en: string, ar: string) => Promise<boolean>) =>
  marketingBuildGuide(w.env, { operator: OP, drafter: d, checker: c,
    seats: SEATS, ...(arabic ? { arabic } : {}) }, C, w.job, "zedhosting");
const SEATS = pointedSeats({
  rule: async () => "Hold it: the page does not show the step.",
  have: async (who: string) => ({ confirmed: true,
    words: `${who}: I have the ruling and leave the guide held.` }) });
const taskOf = async (w: Awaited<ReturnType<typeof world>>) => {
  const t = await w.store.get(C, "guide-task", `${w.job}/zedhosting`);
  if (!t.ok) throw new Error("no task");
  return t.record;
};

describe("a refusal opens a guide task on the job", () => {
  it("refuses 'guide needed', opens one task, and says so plainly",
    async () => {
      expect(marketingSetupGuide("Zed Hosting", D, RECS, "en"))
        .toEqual({ ok: false, refusal: "guide needed for Zed Hosting" });
      const w = await world();
      const again = await marketingNeedGuide(w.env, OP, C, w.job,
        "Zed Hosting", D);
      expect(again.ok && again.text).toBe(
        MARKETING_GUIDE_SENTENCES.preparing.en);
      const all = await w.store.list(C, "guide-task");
      expect(all.ok && all.records).toHaveLength(1);
      expect((await taskOf(w)).state).toBe("drafting");
    });
  it("opens nothing for a provider that has a checked guide", async () => {
    const w = await world();
    const r = await marketingNeedGuide(w.env, OP, C, w.job, "Cloudflare",
      D);
    expect(r.ok && r.state).toBe("ready");
    const all = await w.store.list(C, "guide-task");
    expect(all.ok && all.records).toHaveLength(1);
  });
  it("the client's sentence is Arabic only once the gate passed it",
    () => {
      expect(marketingGuideSentence("preparing", "ar"))
        .toBe(MARKETING_GUIDE_SENTENCES.preparing.en);
      expect(marketingGuideSentence("preparing", "ar", true))
        .toBe(MARKETING_GUIDE_SENTENCES.preparing.ar);
    });
  it("names the roster's roles for drafting and checking", () => {
    expect(MARKETING_GUIDE_ROLES).toEqual({ drafter: "web-developer",
      checker: "quality-reviewer" });
  });
});

describe("nothing is invented", () => {
  it("a step with no cited page is refused before the check", async () => {
    const w = await world();
    const bad = draft({ steps: [step("a"), step("b", { source: 3 }),
      step("c"), step("add", { each: true, text: {
        en: "{type} {name} {value}", ar: "{type} {name} {value}" } })] });
    const c = checking([true]);
    const r = await run(w, drafting([bad]), c);
    expect(r.ok).toBe(true);
    expect(c.calls).toBe(0);
    const t = await taskOf(w);
    expect(t.checks[0]?.passed).toBe(false);
    expect(t.checks[0]?.steps[0]?.note).toContain("step b cites no page");
    expect((await marketingKeptGuides(w.env, OP))).toEqual([]);
  });
  it("a cited page the agent did not read is refused", async () => {
    const w = await world();
    const bad = draft({ sources: [{ url: "https://made.up/page",
      about: "a page" }] });
    await run(w, drafting([bad]), checking([true]));
    expect((await taskOf(w)).checks[0]?.steps[0]?.note)
      .toContain("was not read");
  });
  it("a guide the agent marks checked, or with no Arabic, is refused",
    async () => {
      const w = await world();
      await run(w, drafting([draft({ checked: true })]), checking([true]));
      expect((await taskOf(w)).checks[0]?.steps.map((s) => s.note).join())
        .toContain("only the host marks");
      const w2 = await world();
      const noAr = draft({ steps: [step("a", { text: { en: "A", ar: "" } }),
        step("b"), step("c"), step("add", { each: true, text: {
          en: "{type} {name} {value}", ar: "{type} {name} {value}" } })] });
      await run(w2, drafting([noAr]), checking([true]));
      expect((await taskOf(w2)).checks[0]?.steps.map((s) => s.note).join())
        .toContain("has no Arabic");
    });
  it("a step the checker gives no verdict on fails the round", async () => {
    const w = await world();
    await run(w, drafting([draft()]), checking(["missing"]));
    const t = await taskOf(w);
    expect(t.checks[0]?.passed).toBe(false);
    expect(t.checks[0]?.steps.find((s) => s.id === "sign-in")?.note)
      .toContain("no verdict");
  });
});

describe("only a checked guide is served", () => {
  it("an unchecked draft is not served, kept or not", async () => {
    const w = await world();
    await run(w, drafting([draft()]), checking([false, false]));
    expect((await taskOf(w)).state).toBe("held");
    expect(await marketingKeptGuides(w.env, OP)).toEqual([]);
    const loose = marketingSetupGuide("zedhosting", D, RECS, "en",
      { extra: [draft() as never] });
    expect(loose.ok).toBe(false);
  });
  it("a record that is not checked is not kept for the next client",
    async () => {
      const w = await world();
      const raw = { ...draft(), built: true as const };
      const put = await w.store.create(OP, "provider-guide", raw as never);
      expect(put.ok ? "" : put.message).toBe("");
      expect(await marketingKeptGuides(w.env, OP)).toEqual([]);
    });
  it("a checked guide is kept and served, for the next client too",
    async () => {
      const w = await world();
      const r = await run(w, drafting([draft()]), checking([true]));
      expect(r.ok && r.task.state).toBe("checked");
      const kept = await marketingKeptGuides(w.env, OP);
      expect(kept.map((g) => g.id)).toEqual(["zedhosting"]);
      const s = marketingSetupGuide("Zed Hosting", D, RECS, "en",
        { extra: kept });
      expect(s.ok && s.steps.some((x) => x.text.includes("192.0.2.10")))
        .toBe(true);
      const next = await marketingNeedGuide(w.env, OP, "other-client",
        "C-0043-J001", "Zed Hosting", "other.ae");
      expect(next.ok && next.state).toBe("ready");
    });
  it("its Arabic is served only after the Arabic gate", async () => {
    const w = await world();
    await run(w, drafting([draft()]), checking([true]));
    const kept = await marketingKeptGuides(w.env, OP);
    const ar = marketingSetupGuide("Zed Hosting", D, RECS, "ar",
      { extra: kept });
    expect(ar.ok).toBe(false);
    const w2 = await world();
    await run(w2, drafting([draft()]), checking([true]),
      async () => true);
    const k2 = await marketingKeptGuides(w2.env, OP);
    expect(marketingSetupGuide("Zed Hosting", D, RECS, "ar",
      { extra: k2 }).ok).toBe(true);
  });
  it("a failed Arabic gate keeps the guide in English only", async () => {
    const w = await world();
    await run(w, drafting([draft()]), checking([true]), async () => false);
    const kept = await marketingKeptGuides(w.env, OP);
    expect(marketingSetupGuide("Zed Hosting", D, RECS, "en",
      { extra: kept }).ok).toBe(true);
    expect(marketingSetupGuide("Zed Hosting", D, RECS, "ar",
      { extra: kept }).ok).toBe(false);
  });
});

describe("three rounds, then the manager and a team row", () => {
  it("a failed check goes back to the drafter with its findings",
    async () => {
      const w = await world();
      const d = drafting([draft(), draft()]);
      const r = await run(w, d, checking([false, true]));
      expect(r.ok && r.task.state).toBe("checked");
      expect(d.calls).toHaveLength(2);
      expect(d.calls[1]).toMatchObject({ round: 2 });
      expect((d.calls[1] as { findings: string[] }).findings[0])
        .toContain("not on the page");
      expect((await taskOf(w)).rounds).toBe(2);
    });
  it("three failed rounds raise a row, and building again goes on (5dg)",
    async () => {
      const w = await world();
      const d = drafting([draft(), draft(), draft(), draft()]);
      const c = checking([false]);
      const r = await run(w, d, c);
      expect(r.ok && r.task.state).toBe("held");
      expect(d.calls).toHaveLength(3);
      const t = await taskOf(w);
      expect(t.heldBecause).toContain("not on the page");
      const row = async () => {
        const l = await w.store.get(C, "alarm",
          `talk-held/guide ${w.job}/zedhosting`);
        return l.ok ? l.record : undefined;
      };
      expect((await row())?.closedAt).toBeUndefined();
      expect((await row())?.figures).toContain("Build it again");
      const sentence = await marketingNeedGuide(w.env, OP, C, w.job,
        "Zed Hosting", D);
      expect(sentence.ok && sentence.state).toBe("held");
      const next = drafting([draft()]);
      const again = await run(w, next, checking([true]));
      expect(again.ok && again.task.state).toBe("checked");
      expect(next.calls[0]).toMatchObject({ round: 4 });
      expect((next.calls[0] as { findings: string[] }).findings.join(" "))
        .toContain("not on the page");
      expect((await row())?.closedAt).toBeDefined();
      // a checked guide is done: nothing is built again
      expect((await run(w, next, checking([true]))).ok).toBe(false);
    });
});

const moves = async (w: Awaited<ReturnType<typeof world>>) =>
  (await taskOf(w)).talk?.turns.filter((t) => t.kind !== "event")
    .map((t) => `${t.by} ${t.kind}`);
const DEV = "web-developer", QA = "quality-reviewer";

describe("the check of a guide is a talk (build-review)", () => {
  it("a pass is the checker's confirmation of the drafter's words",
    async () => {
      const w = await world();
      await run(w, drafting([draft()]), checking([true]));
      expect((await taskOf(w)).talk?.state).toBe("confirmed");
      expect(await moves(w)).toEqual([`${DEV} answer`, `${QA} confirm`]);
      expect((await taskOf(w)).talk?.turns.at(-1)?.text)
        .toBe("Every step is on the page.");
    });
  it("shows the manager the pages, the guide and why no client",
    async () => {
      const w = await world();
      const shown: { brief: string; client: string; work: string }[] = [];
      const seats = { ...SEATS, rule: async (_t: unknown,
        seen?: (typeof shown)[number]) => {
        shown.push(seen!);
        return pointed("ruling", "Hold it.");
      } };
      await marketingBuildGuide(w.env, { operator: OP, seats,
        drafter: drafting([draft()]), checker: checking([false]) },
      C, w.job, "zedhosting");
      expect(shown).toHaveLength(1);
      expect(shown[0]!.brief).toContain(PAGE.url);
      expect(shown[0]!.brief).toContain("Zed Hosting");
      expect(shown[0]!.client).toContain("no client's words");
      expect(shown[0]!.work).toContain(draft().steps[0]!.text.en);
    });
  it("three refusals go to the manager above both, and both confirm",
    async () => {
      const w = await world();
      const r = await run(w, drafting([draft()]), checking([false]));
      expect(r.ok && r.task.state).toBe("held");
      const t = await taskOf(w);
      expect(t.talk?.state).toBe("confirmed");
      expect((await moves(w))?.slice(-3)).toEqual([
        `${t.talk?.ruler} ruling`, `${QA} confirm`, `${DEV} confirm`]);
      expect([DEV, QA]).not.toContain(t.talk?.ruler);
      expect(t.heldBecause).toContain("Hold it");
    });
  it("a ruling that the guide stands publishes it", async () => {
    const w = await world();
    const r = await marketingBuildGuide(w.env, { operator: OP,
      drafter: drafting([draft()]), checker: checking([false]),
      seats: pointedSeats({ rule: async () => ({ stands: true,
        words: "The page shows the step." }), have: SEATS.have }) },
    C, w.job, "zedhosting");
    expect(r.ok && r.task.state).toBe("checked");
    expect((await taskOf(w)).state).toBe("checked");
    expect((await w.store.get(OP, "provider-guide", "zedhosting")).ok)
      .toBe(true);
  });
  it("a seat with no words is asked once more, then the run stops",
    async () => {
      const w = await world();
      let calls = 0;
      const mute: GuideDrafter = async () => {
        calls += 1;
        return { draft: draft(), read: [PAGE], said: " " };
      };
      const r = await run(w, mute, checking([true]));
      expect(r.ok ? "" : r.message).toContain("gave no words");
      expect(calls).toBe(2);
      expect((await taskOf(w)).rounds).toBe(0);
      expect(await marketingKeptGuides(w.env, OP)).toEqual([]);
    });
});
