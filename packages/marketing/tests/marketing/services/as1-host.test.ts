import { describe, expect, it, vi } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  CLIENT, PERIOD, m2aRig, said, storeDoc, submission,
} from "./m2a-kit";
import { marketingShownCheck }
  from "../../../src/marketing/services/toolhost-shown";
import { calendarBody } from "./w1-kit";
import { fileInputs } from "./inputs-kit";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
const OWNER = { "short-video": 7547, image: 803, carousel: 2270,
  story: 546 };
const PRICING = async () => ({ ownerPriceFils: OWNER,
  rate: { aedPerUsd: "3.6725", date: "2026-12-06", source: "fixture" } });

async function rig(budget = "5000.00") {
  const r = await m2aRig();
  const g: any = await r.ports.store.get(CLIENT, "period-budget", PERIOD);
  await r.ports.store.replace(CLIENT, "period-budget", { ...g.record,
    budgets: { ...g.record.budgets, contentCreating: budget } }, g.version);
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(r.ports, flagger, { pricing: PRICING });
  const run = async (agent: string, artifact: string) => {
    const step = { kind: "start", artifact, version: 1, period: PERIOD,
      by: agent } as MarketingStep;
    const now = await r.ports.clock.now();
    const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
      agent: agent as never, artifact: artifact as never, step: "start",
      version: 1, todo: marketingTodoOf(step), builtFrom: [],
      period: PERIOD, state: "running" as const,
      createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
    await r.ports.store.create(CLIENT, "task", task);
  await fileInputs(r, artifact);
    return tools.forRun({ client: CLIENT, agent: agent as never, task,
      step });
  };
  return { ...r, run };
}
type Rig = Awaited<ReturnType<typeof rig>>;

describe("intake_read sizing with a sum and days", () => {
  it("answers the account manager for the sum and days given", async () => {
    const r = await rig("5000.00");
    const host = await r.run("account-manager", "client-brief");
    const a = ask(await host.call("intake_read",
      { part: "sizing", budget: "20000.00", days: 14 }));
    expect(a.ok, a.message).toBe(true);
    expect(a.output.sizing.days).toBe(14);
    expect(a.output.sizing.asked.budget).toBe("20000.00");
  });
  it("is for the account manager only", async () => {
    const r = await rig("5000.00");
    const host = await r.run("marketing-strategist", "marketing-strategy");
    expect(said(ask(await host.call("intake_read",
      { part: "sizing", budget: "20000.00" }))))
      .toMatch(/^not-your-document/);
  });
  it("needs the sizing part", async () => {
    const r = await rig("5000.00");
    const host = await r.run("account-manager", "client-brief");
    expect(said(ask(await host.call("intake_read",
      { budget: "20000.00" })))).toMatch(/^bad-input/);
  });
});

describe("the agency's own study and the client's own offers", () => {
  it("refuses a rival's name in what the client reads", async () => {
    const r = await rig("50000.00");
    await storeDoc(r, "research-dossier", 1, "draft");
    const l: any = await r.ports.store.list(CLIENT, "document",
      (d: any) => d.envelope.artifact === "research-dossier");
    const name = l.records[0].record.body.competitors.set[0].name;
    const host = await r.run("account-manager", "client-update");
    const u = submission("client-update", 1, "draft");
    const body: any = u.document.body;
    body.headline = `Unlike ${name}, your shop can.`;
    expect(said(ask(await host.call("artifact_submit", u))))
      .toMatch(/^not-ready: the document names a rival/);
  });
  it("refuses an offer, price or deadline the client did not enter",
    async () => {
      const r = await rig("50000.00");
      const host = await r.run("web-developer", "assessment-website");
      const s = submission("assessment-website", 1, "draft");
      (s.document.body as any).opportunities[0].action =
        "Run 25% off for the first week, ending by 14 December";
      expect(said(ask(await host.call("artifact_submit", s))))
        .toMatch(/^not-ready: ".*" is an offer, price or deadline/);
    });
  it("lets a figure the client's own brief holds stand", async () => {
    const { marketingOfferUnheld } =
      await import("../../../src/marketing/services/toolhost-shown");
    expect(marketingOfferUnheld("Keep the AED 650 first visit",
      "first visit AED 650")).toBeNull();
    expect(marketingOfferUnheld("Say AED 99", "first visit AED 650"))
      .toBe("AED 99");
  });
});

async function noBudgetRig() {
  const r = await rig("50000.00");
  const g: any = await r.ports.store.get(CLIENT, "period-budget", PERIOD);
  const w = await r.ports.store.remove(CLIENT, "period-budget", PERIOD,
    g.version);
  if (!w.ok) throw new Error(w.message);
  return r;
}

describe("a client with no budget entered", () => {
  it("shows no budget, and says it is not zero", async () => {
    const r = await noBudgetRig();
    await r.ports.store.create(CLIENT, "intake", { client: CLIENT,
      files: [], socialLinks: [], notesData: "A made-up bakery.",
      submittedAt: "2026-12-06T09:00:00Z" });
    const host = await r.run("account-manager", "client-brief");
    const a = ask(await host.call("intake_read", { part: "budgets" }));
    expect(a.ok, a.message).toBe(true);
    expect(a.output.intake.budgets).toEqual([]);
    expect(a.output.intake.budgetsNotice).toMatch(/not a budget of zero/);
    const z = ask(await host.call("intake_read", { part: "sizing" }));
    expect(z.output.intake.sizing.available).toBe(false);
    expect(z.output.intake.sizing.why).toMatch(/No budget is entered yet/);
  });
  it("starts nothing that spends", async () => {
    const r = await noBudgetRig();
    const host = await r.run("ppc-specialist", "campaign-build");
    const a = ask(await host.call("release_request", { client: CLIENT,
      action: "pay-for-service", summary: "Pay for it",
      amount: "10.00" }));
    expect(said(a)).toMatch(/no budget is entered yet/);
  });
});

describe("the rival check names whole names only", () => {
  it("does not find Aura in restaurant, and finds Aura Studio", async () => {
    const { marketingRivalNamed: hit } =
      await import("../../../src/marketing/services/toolhost-shown");
    expect(hit("a restaurant guide", ["Aura"])).toBeNull();
    expect(hit("Aura Studio is strong", ["Aura Studio"]))
      .toBe("Aura Studio");
    expect(hit("aura studio is strong", ["Aura Studio"]))
      .toBe("Aura Studio");
    expect(hit("عمل مخبز الباشق قوي", ["مخبز الباشق"])).toBe("مخبز الباشق");
    expect(hit("مخبز الباشقية", ["مخبز الباشق"])).toBeNull();
  });
  it("never counts a platform or tool as a rival", async () => {
    const { marketingRivalNamed: hit } =
      await import("../../../src/marketing/services/toolhost-shown");
    expect(hit("Claim your Google Business Profile and run Google Ads",
      ["Google", "Meta", "Instagram", "x"])).toBeNull();
    expect(hit("Run google-ads", ["google-ads"])).toBeNull();
  });
});

describe("the offer check lets a measurement stand", () => {
  it("passes a percent that is a measurement, stops one that is an offer",
    async () => {
      const { marketingOfferUnheld: un } =
        await import("../../../src/marketing/services/toolhost-shown");
      expect(un("One picture is 62% of the page weight.", "")).toBeNull();
      expect(un("Run 25% off for a week.", "")).toBe("25%");
      expect(un("Offer a discount. Keep the weight under 40%.", ""))
        .toBeNull();
      expect(un("خصم 30% للعملاء الجدد", "")).toBe("30%");
      expect(un("A 25% discount", "a 25% discount")).toBeNull();
      expect(un("Say AED 99 and until 14 December", "")).toBe("AED 99");
    });
});

describe("an offer in copy or a calendar is the client's own (4ba)", () => {
  const env = async () => { const r = await m2aRig(); return { r, e: {
    ports: r.ports, flagger: {} as never, opts: {} as never,
    run: { client: CLIENT, agent: "copywriter", task: { period: PERIOD,
      client: CLIENT, agent: "copywriter" }, step: {} } } as any }; };
  const calendar = (message: string) => {
    const b: any = calendarBody();
    b.postMessage[0].message = message;
    return { as: "for-review", document: { envelope: {
      artifact: "content-calendar" }, body: b } } as any;
  };
  const copy = (words: string) => ({ as: "for-review", document: {
    envelope: { artifact: "copy-deliverable" }, body: { assets: [{
      headline: [{ words, count: 4, limit: 40 }],
      body: [{ words: "Fresh every day.", count: 3, limit: 90 }],
      callToAction: { label: "Order now" } }] } } }) as any;
  it("lets a calendar with no offer in it through", async () => {
    const { r, e } = await env();
    expect(await marketingShownCheck(e, r.ports.store,
      calendar("Roasted Sunday, at your door Thursday."))).toBeNull();
  });
  it("refuses a calendar post that makes up an offer", async () => {
    const { r, e } = await env();
    const x = await marketingShownCheck(e, r.ports.store,
      calendar("50% off every loaf this week only!"));
    expect(x?.message).toMatch(/offer the client has not entered/);
  });
  it("refuses copy that makes up an offer", async () => {
    const { r, e } = await env();
    const x = await marketingShownCheck(e, r.ports.store,
      copy("Free delivery on every order"));
    expect(x?.message).toMatch(/offer the client has not entered/);
  });
  it("takes an offer the client entered with its terms and end date",
    async () => {
      const { r, e } = await env();
      const day: any = await r.ports.clock.localDate();
      const end = `${Number(day.date.slice(0, 4)) + 1}-01-31`;
      await storeDoc(r, "client-brief", 9, "signed-off", { signOff: {
        by: "account-manager", date: "2026-12-06" } }, CLIENT, false,
        (b) => { b.offerAndSalesProcess.offerTerms = {
          eligibility: "All customers", limits: `Ends ${end}`,
          commercialTerms: "One per order, free over AED 100" }; return b; });
      const x = await marketingShownCheck(e, r.ports.store,
        copy("Free delivery on orders over AED 100"));
      expect(x?.message).toBeUndefined();
    });
});
