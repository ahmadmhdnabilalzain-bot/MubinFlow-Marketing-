// The naming step (plan L20, L31): skipped without a brief line, both
// languages, the owner-terms gate on every word, the old-to-new page,
// and one order run on fakes through the step loop. Set
// LOGO_NAMING_PROOF_OUT to a file to write the run's pages.
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { logoJobs, logoOrderPorts } from "../src/logo-ports";
import { logoState, type LogoEvent } from "../src/logo-order";
import {
  NAME_COUNT, namingBriefOf, namingFiles, namingProblems, runNaming,
  standInNaming, type NamingAgent, type NamingBrief, type NamingDraft,
} from "../src/logo-naming";
import { standInMakers, workOf } from "../src/logo-standin";
import { logoEvents, markLogoPaid, openLogoOrder } from "../src/logo-store";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts } from "../src/types";

const T0 = Date.parse("2026-12-21T06:00:00Z");
const iso = (ms: number) => new Date(ms).toISOString();
const pay = { paid: true, event: { id: "evt_n", amount: 150000,
  currency: "AED", at: iso(T0) } };
const NAMES = ["Saffron Hearth", "Dune Oven", "Mirhab", "Gulf Grain",
  "Palm and Flour", "Souk Crumb", "Noor Bakehouse", "Tamr Table",
  "Oasis Loaf", "Khobz Square"];
const ARABIC = ["هيرث الزعفران", "فرن الكثبان", "مرحب", "حبوب الخليج",
  "النخلة والدقيق", "فتات السوق", "مخبز نور", "مائدة تمر", "رغيف الواحة",
  "ميدان الخبز"];
const draft = (rebrand = false): NamingDraft => ({
  positioning: { en: "A neighbourhood bakery for Sharjah families who "
    + "want bread baked the same morning, in a warm and plain voice.",
  ar: "مخبز حي لعائلات الشارقة يريدون خبزاً طازجاً من الصباح نفسه "
    + "بصوت دافئ وبسيط." },
  names: NAMES.map((en, i) => ({ en, ar: ARABIC[i]!,
    why: { en: `Short, warm and easy to say aloud (${i + 1}).`,
      ar: `قصير ودافئ وسهل النطق (${i + 1}).` } })),
  ...(rebrand ? { rebrand: { en: "The old wordmark's wheat ear becomes "
    + "the palm leaf; the red stays as the accent; the name Fresh Corner "
    + "gives way to the chosen name.",
  ar: "سنبلة القمح في الشعار القديم تصبح سعفة نخيل، ويبقى الأحمر "
    + "لوناً ثانوياً، ويحل الاسم المختار محل الاسم القديم." } } : {}) });
const brief = (o: Partial<NamingBrief> = {}): NamingBrief => ({
  business: "Demo Bakery", feelings: "warm", uses: "shop sign",
  line: "families in Sharjah", ...o });

describe("the naming brief", () => {
  const file = (intake: object) => ({ client: "c", order: "o",
    opened: "x", regulated: true, business: "Demo Bakery",
    intake: { name: "n", feelings: "warm", uses: "sign", ...intake } });
  it("is null without a naming or old-mark line: the step is skipped",
    () => {
      expect(namingBriefOf(undefined)).toBeNull();
      expect(namingBriefOf(file({}))).toBeNull();
      expect(namingBriefOf(file({ naming: "  ", oldMark: "" }))).toBeNull();
      expect(namingBriefOf(file({ naming: "families" }))?.line)
        .toBe("families");
      expect(namingBriefOf(file({ oldMark: "Fresh Corner" }))?.oldMark)
        .toBe("Fresh Corner");
    });
});

describe("the draft's checks", () => {
  it("passes a full draft in both languages, and a map for an old mark",
    () => {
      expect(namingProblems(draft(), brief())).toEqual([]);
      expect(namingProblems(draft(true), brief({ oldMark: "Fresh Corner" })))
        .toEqual([]);
    });
  it("holds ten different names, each in both languages", () => {
    const d = draft();
    expect(namingProblems({ ...d, names: d.names.slice(0, 9) }, brief()))
      .toEqual([`the shortlist holds 9 names, not ${NAME_COUNT}`]);
    const noAr = structuredClone(d);
    noAr.names[3]!.ar = "Mirhab again";
    expect(namingProblems(noAr, brief()).join()).toContain("no Arabic form");
    const twin = structuredClone(d);
    twin.names[1]!.en = twin.names[0]!.en.toUpperCase();
    expect(namingProblems(twin, brief()).join()).toContain("repeats");
    const flat = { ...d, positioning: { en: "x", ar: "x" } };
    expect(namingProblems(flat, brief()).join()).toContain("positioning");
  });
  it("needs the map exactly when the brief names an old mark", () => {
    expect(namingProblems(draft(), brief({ oldMark: "Fresh Corner" }))
      .join()).toContain("old-to-new map is missing");
    expect(namingProblems(draft(true), brief()).join())
      .toContain("a map without an old mark");
  });
  it("passes every word through the owner-terms gate and the domain ban",
    () => {
      const price = draft();
      price.positioning.en = "Our package costs AED 5,000 and we pay "
        + "nothing more.";
      expect(namingProblems(price, brief()).length).toBeGreaterThan(0);
      const dom = draft();
      dom.names[0]!.why.en = "Saffronhearth.com is free to take.";
      expect(namingProblems(dom, brief()).join()).toContain("domain");
      const ar = draft();
      ar.names[2]!.why.ar = "الاسم متاح كنطاق.";
      expect(namingProblems(ar, brief()).join()).toContain("domain");
      const post = draft();
      post.positioning.en = "We will post your logo to your Instagram "
        + "every week for you.";
      expect(namingProblems(post, brief()).join()).toContain("owner terms");
    });
  it("lays the pages out: one with the shortlist, one only for a map",
    () => {
      const one = namingFiles(brief(), draft());
      expect(Object.keys(one)).toEqual(["strategy/positioning-and-names.txt"]);
      expect(one["strategy/positioning-and-names.txt"]).toContain(
        "10. Khobz Square  |  ميدان الخبز");
      const two = namingFiles(brief({ oldMark: "Fresh Corner" }),
        draft(true));
      expect(Object.keys(two)).toContain("strategy/rebrand-map.txt");
    });
  it("makes one agent call and holds a draft that fails", async () => {
    let calls = 0;
    const bad: NamingAgent = async () => { calls++; return { ...draft(),
      names: [] }; };
    const out = await runNaming(bad, brief());
    expect(out.ok).toBe(false);
    expect(calls).toBe(1);
    expect((await runNaming(standInNaming, brief())).ok).toBe(true);
  });
});

describe("the order's state", () => {
  const base: LogoEvent[] = [{ kind: "intake" }, { kind: "brief-confirmed" },
    { kind: "paid" }];
  it("asks for naming before the routes, only when the brief asked",
    () => {
      expect(logoState(base, iso(T0)).step).toBe("routes");
      const ev: LogoEvent[] = [...base, { kind: "naming-asked",
        rebrand: false }];
      expect(logoState(ev, iso(T0)).step).toBe("naming");
      expect(logoState(ev, iso(T0)).ahead?.[0]).toBe("routes");
      expect(logoState([...ev, { kind: "naming-made" }], iso(T0)).step)
        .toBe("routes");
    });
});

// one order run on fakes: the real step loop, the real records, the
// recorded stand-in door for makers, and a fake naming agent
async function run(intake: object) {
  const records = memoryRecords();
  const ev = logoEvents(records);
  const asked: NamingBrief[] = [];
  const agent: NamingAgent = async (b) => { asked.push(b);
    return draft(Boolean(b.oldMark)); };
  const m = standInMakers(records, ev.list, undefined, agent);
  const ports = logoOrderPorts(ev, m, () => iso(T0));
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { logoOrders: ports, logoClient: { events: ev } } as JobPorts,
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }),
        acquireRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } } as never;
  const row = JOBS.find((j) => j.id === "logo-order")!;
  const tick = () => logoJobs(e, row, "cafe", iso(T0), "Asia/Dubai");
  await openLogoOrder(records, { client: "cafe", order: "L1",
    at: iso(T0 - 3_600_000), regulated: true, business: "Demo Bakery",
    intake: { name: "Demo Bakery", feelings: "warm", uses: "shop sign",
      ...intake } });
  await markLogoPaid(records, "cafe", "L1", pay);
  return { records, ev, tick, asked };
}
const kinds = async (r: Awaited<ReturnType<typeof run>>) =>
  (await r.ev.list("cafe", "L1")).map((x) => x.kind);

describe("one order through the step loop", () => {
  it("makes no naming without a brief line, and no strategy folder",
    async () => {
      const r = await run({});
      await r.tick();
      expect(r.asked).toEqual([]);
      expect(await kinds(r)).not.toContain("naming-asked");
      expect((await workOf(r.records, "cafe", "L1")).naming).toBeUndefined();
    });
  it("runs naming, then the routes, then carries the pages to the zip",
    async () => {
      const r = await run({ naming: "families in Sharjah",
        oldMark: "Fresh Corner" });
      await r.tick();
      expect(await kinds(r)).toEqual(["intake", "brief-confirmed",
        "naming-asked", "paid", "naming-made", "routes"]);
      expect(r.asked).toHaveLength(1);
      expect(r.asked[0]).toMatchObject({ oldMark: "Fresh Corner",
        line: "families in Sharjah" });
      await r.ev.add("cafe", "L1", { kind: "picked", concept: "c1-1",
        at: iso(T0 - 600_000) });
      await r.tick();
      await r.ev.add("cafe", "L1", { kind: "accepted", at: iso(T0) });
      await r.tick();
      const z = (await workOf(r.records, "cafe", "L1")).zip!;
      expect(z.paths).toContain("strategy/positioning-and-names.txt");
      expect(z.paths).toContain("strategy/rebrand-map.txt");
      expect((await kinds(r)).at(-1)).toBe("delivered");
      const w = await workOf(r.records, "cafe", "L1");
      const out = process.env["LOGO_NAMING_PROOF_OUT"];
      if (out) writeFileSync(out, proof(w.naming!, z.paths, await kinds(r)));
    });
  it("holds the order at naming when the agent's draft fails", async () => {
    const r = await run({ naming: "families" });
    const records = r.records;
    const ev = logoEvents(records);
    const bad = standInMakers(records, ev.list, undefined,
      async () => ({ ...draft(), names: [] }));
    expect((await bad.naming!("cafe", "L1")).ok).toBe(false);
    expect((await workOf(records, "cafe", "L1")).naming).toBeUndefined();
  });
});

function proof(pages: Record<string, string>, zip: string[],
  events: string[]): string {
  const head = ["parity-logo-naming: one order run on fakes (free proof)",
    "Fakes: the memory records, the stand-in makers (no picture, no model),",
    "and a fake naming agent. The step loop and the order's events are the",
    "real code. Brief lines: a naming line and an old mark.", "",
    `Events: ${events.join(", ")}`, "", `Zip strategy files: ${zip
      .filter((p) => p.startsWith("strategy/")).join(", ")}`, ""];
  const body = Object.entries(pages).flatMap(([p, t]) => ["=".repeat(60),
    `FILE ${p}`, "=".repeat(60), t, ""]);
  return [...head, ...body].join("\n");
}

describe("the client's words for the naming step", () => {
  it("has its own announcement, and the kit README lists strategy/ only "
    + "when the kit holds the naming pages", async () => {
    const { logoWords } = await import("../src/logo-words");
    const { logoKitReadme } = await import("../src/logo-readme");
    const w = logoWords.working("naming", "Friday");
    expect(w.en).toContain("positioning page and name shortlist");
    expect(w.en).not.toContain("your logo kit");
    expect(logoKitReadme(true)).toContain("strategy/");
    expect(logoKitReadme(true)).toContain("shortlist of ten names");
    expect(logoKitReadme()).not.toContain("strategy/");
    expect(logoKitReadme(true)).toContain("no domain has been checked");
  });
});
