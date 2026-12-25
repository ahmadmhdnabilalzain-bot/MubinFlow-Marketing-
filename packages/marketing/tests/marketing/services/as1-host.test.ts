import { describe, expect, it, vi } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf, marketingToolHost,
} from "../../../src/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  MARKETING_ARTIFACTS, MARKETING_ASSESSMENT_MAKERS,
} from "@payroll/contract";
import {
  CLIENT, PERIOD, m2aRig, said, storeDoc, submission,
} from "./m2a-kit";
import { marketingRecommendCheck }
  from "../../../src/marketing/services/toolhost-recommend";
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

const signAll = async (r: Rig, except = "") => {
  for (const k of Object.keys(MARKETING_ASSESSMENT_MAKERS)) {
    if (k === except) continue;
    const by = MARKETING_ARTIFACTS.find((a) =>
      a.id === `assessment-${k}`)!.signOff!;
    await storeDoc(r, `assessment-${k}`, 1, "signed-off",
      { signOff: { by, date: "2026-12-06" } });
  }
};
const recommendation = (edit?: (b: any) => void) => {
  const s = submission("agency-recommendation", 1, "draft");
  // the client's sums are ceilings; a tier's total is the sum of its lines
  const boost = ["200.00", "400.00", "800.00"];
  (s.document.body as any).tiers.forEach((t: any, i: number) => {
    t.boostingForPeriod = boost[i]!;
  });
  edit?.(s.document.body);
  return s;
};

describe("the host and the recommendation", () => {
  it("refuses a discipline with no signed assessment", async () => {
    const r = await rig("50000.00");
    await signAll(r, "social");
    const host = await r.run("account-manager", "agency-recommendation");
    expect(said(ask(await host.call("artifact_submit", recommendation()))))
      .toMatch(/^not-ready: the social assessment v1 is not signed/);
  });
  it("refuses tiers that name more pieces than the sum holds", async () => {
    const r = await rig("20.00");
    await signAll(r);
    const host = await r.run("account-manager", "agency-recommendation");
    const a = ask(await host.call("artifact_submit", recommendation((b) => {
    })));
    expect(said(a)).toMatch(/^not-ready: the standard tier plans 3 image/);
  });
  it("accepts tiers inside the sizing", async () => {
    const r = await rig("50000.00");
    await signAll(r);
    const host = await r.run("account-manager", "agency-recommendation");
    const a = ask(await host.call("artifact_submit", recommendation()));
    expect(a.ok, a.message).toBe(true);
  });
  it("keeps the tiers it shows when the recommendation is submitted",
    async () => {
      const r = await rig("50000.00");
      await signAll(r);
      const host = await r.run("account-manager", "agency-recommendation");
      expect(ask(await host.call("artifact_submit", recommendation())).ok)
        .toBe(true);
      const l: any = await r.host.ports.store.list(CLIENT,
        "shown-options");
      expect(l.records.map((x: any) => x.record)).toEqual([expect
        .objectContaining({ step: "agency-recommendation",
          shown: ["lean", "standard", "ambitious"], picked: null })]);
    });
  it("refuses a rhythm no account keeps, naming the row", async () => {
    const r = await rig("50000.00");
    await signAll(r);
    const host = await r.run("account-manager", "agency-recommendation");
    const a = ask(await host.call("artifact_submit", recommendation((b) => {
      b.tiers[2].plan[0].perWeek = 40;
    })));
    expect(said(a)).toMatch(/^not-ready: the ambitious tier: 40 image a /);
    expect(said(a)).toMatch(/row instagram\/image, at most 5 a week/);
  });
  it("refuses a platform and kind with no known rhythm", async () => {
    const r = await rig("50000.00");
    await signAll(r);
    const host = await r.run("account-manager", "agency-recommendation");
    const a = ask(await host.call("artifact_submit", recommendation((b) => {
      b.tiers[1].plan[0] = { ...b.tiers[1].plan[0], platform: "tiktok" };
    })));
    expect(said(a)).toMatch(/row tiktok\/image does not exist/);
  });
  it("refuses pieces in a tier that holds no publishing action",
    async () => {
      const r = await rig("50000.00");
      await signAll(r);
      const host = await r.run("account-manager", "agency-recommendation");
      const a = ask(await host.call("artifact_submit", recommendation((b) => {
        b.tiers[0].plan = [{ platform: "instagram", kind: "image",
          presents: "picture-post", priceEach: "8.03", perWeek: 1,
          reason: "A picture a week." }];
      })));
      expect(said(a)).toMatch(/holds no publishing action names no pieces/);
    });
  it("passes a tier with no publishing action and no pieces", async () => {
    const r = await rig("50000.00");
    await signAll(r);
    const host = await r.run("account-manager", "agency-recommendation");
    const b: any = recommendation().document.body;
    expect(b.tiers[0].plan).toEqual([]);
    expect(b.tiers[0].sumBuys).toBeTruthy();
    const a = ask(await host.call("artifact_submit", recommendation()));
    expect(a.ok, a.message).toBe(true);
  });
  it("refuses a price that is not the owner's price (4ml)",
    async () => {
      const r = await rig("50000.00");
      await signAll(r);
      const host = await r.run("account-manager", "agency-recommendation");
      const a = ask(await host.call("artifact_submit", recommendation((b) => {
        b.tiers[1].plan[0].priceEach = "1.00";
      })));
      expect(said(a)).toMatch(/prices a picture-post at AED 1.00; the/);
      expect(said(a)).toMatch(/owner's price is AED 8.03/);
    });
  it("refuses a service price that is not the owner's fixed price",
    async () => {
      const r = await rig("50000.00");
      await signAll(r);
      const host = await r.run("account-manager", "agency-recommendation");
      const a = ask(await host.call("artifact_submit", recommendation((b) => {
        b.tiers[1].services[0].priceForPeriod = "137.72";
      })));
      expect(said(a)).toMatch(/prices search at AED 137.72 a month; the/);
      expect(said(a)).toMatch(/owner's price is AED 1500.00/);
    });
  it("refuses a service the table does not price: no price (4ml)",
    async () => {
      const r = await rig("50000.00");
      await signAll(r);
      const host = await r.run("account-manager", "agency-recommendation");
      const a = ask(await host.call("artifact_submit", recommendation((b) => {
        b.tiers[1].services.push({ service: "email",
          workId: "email-month", name: "Email programme",
          priceForPeriod: "69.78" });
      })));
      expect(said(a)).toMatch(/email has no price: the owner sets it/);
    });
  it("a cost model is priced from the owner's table only (4ml)",
    async () => {
      const r = await rig("50000.00");
      const submit = async (edit: (b: any) => void) => {
        const host = await r.run("costing-analyst", "cost-model");
        const sub: any = submission("cost-model", 1, "draft");
        edit(sub.document.body);
        return said(ask(await host.call("artifact_submit", sub)));
      };
      expect(await submit(() => {})).not.toMatch(/owner's price|no price/);
      expect(await submit((b) => {
        b.items[0].price = "992.00"; b.totals.price = "992.00";
        b.totals.margin = "793.60";
      })).toMatch(/prices social-package-1 at AED 992.00; the owner's price/);
      expect(await submit((b) => {
        b.items[0].item = "poster-print";
        for (const l of b.lines) l.item = "poster-print";
      })).toMatch(/poster-print: no price: the owner sets it/);
    });
  it("refuses a service whose cost is not in the table", async () => {
    const r = await rig("50000.00");
    await signAll(r);
    const host = await r.run("account-manager", "agency-recommendation");
    const a = ask(await host.call("artifact_submit", recommendation((b) => {
      b.tiers[1].services[0].workId = "unknown-work";
    })));
    expect(said(a)).toMatch(/holds no work unknown-work for search/);
  });
  it("refuses a client document that names a model or a tool",
    async () => {
      const r = await rig("50000.00");
      await signAll(r);
      const host = await r.run("account-manager", "agency-recommendation");
      const a = ask(await host.call("artifact_submit", recommendation((b) => {
        b.tiers[1].plan[1].reason = "Films made with Seedance 2.0.";
      })));
      expect(said(a)).toMatch(/says "seedance"/);
    });
  it("is not available for a real client on demonstration costs",
    async () => {
      const r = await rig("50000.00");
      const pr: any = await r.ports.store.get(CLIENT, "profile", CLIENT);
      const { sample: _s, ...real } = pr.record;
      await r.ports.store.replace(CLIENT, "profile", real, pr.version);
      const host = await r.run("account-manager", "agency-recommendation");
      const size: any = ask(await host.call("intake_read",
        { part: "sizing", budget: "5000.00" }));
      expect(size.output.sizing.available).toBe(false);
      expect(size.output.sizing.why).toMatch(
        /the cost of \w+ for [\w-]+ is not yet set by the operator/);
    });
  it("refuses a tier that cannot be priced, and shows no prices to "
    + "follow (4bo)", async () => {
    const r = await rig("50000.00");
    await signAll(r);
    const pr: any = await r.ports.store.get(CLIENT, "profile", CLIENT);
    const { sample: _s, ...real } = pr.record;
    await r.ports.store.replace(CLIENT, "profile", real, pr.version);
    const host = await r.run("account-manager", "agency-recommendation");
    const priced = ask(await host.call("artifact_submit", recommendation()));
    expect(said(priced)).toMatch(
      /sizing is not available: the cost of \w+ for/);
    expect(said(priced)).toMatch(/not written until it can be priced/);
    const a = ask(await host.call("artifact_submit", recommendation((b) => {
      for (const t of b.tiers.slice(1)) {
        t.pricesToFollow = true; t.contentForPeriod = "0.00";
        for (const p of t.plan) delete p.priceEach;
        for (const x of t.services) delete x.priceForPeriod;
      }
    })));
    expect(a.ok).toBe(false);
  });
  it("refuses prices to follow even where the costs are set (4bo)",
    async () => {
      const r = await rig("50000.00");
      await signAll(r);
      const host = await r.run("account-manager", "agency-recommendation");
      const a = ask(await host.call("artifact_submit", recommendation((b) => {
        const t = b.tiers[1];
        t.pricesToFollow = true; t.contentForPeriod = "0.00";
        for (const p of t.plan) delete p.priceEach;
        for (const x of t.services) delete x.priceForPeriod;
      })));
      expect(a.ok).toBe(false);
    });
  it("refuses a client document that says how many agents worked "
    + "or what it cost the agency (4bn)", async () => {
    const r = await rig("50000.00");
    await signAll(r);
    const host = await r.run("account-manager", "agency-recommendation");
    for (const [say, hit] of [["Six agents worked on this plan.",
      /says "Six agents worked"/], ["It cost us AED 40 to make.",
      /says "cost us"/], ["Machine time was 12 minutes.",
      /says "Machine time"/]] as const) {
      const a = ask(await host.call("artifact_submit", recommendation((b) => {
        b.tiers[1].plan[1].reason = say;
      })));
      expect(said(a)).toMatch(hit);
    }
  });
  it("is not available, naming the part, when a cost part is missing",
    async () => {
      const r = await rig("50000.00");
      await signAll(r);
      const t: any = await r.ports.store.list(CLIENT, "cost-table");
      const rec = t.records[0];
      const row = rec.record.rows.find((x: any) => x.kind === "image");
      row.parts.find((x: any) => x.part === "agents").micros = null;
      row.typicalCost = 0;
      await r.ports.store.replace(CLIENT, "cost-table", rec.record,
        rec.version);
      const host = await r.run("account-manager", "agency-recommendation");
      const size: any = ask(await host.call("intake_read",
        { part: "sizing", budget: "5000.00" }));
      expect(size.output.sizing.available).toBe(false);
      expect(size.output.sizing.why).toMatch(/not available.*image.*agents/);
      const a = ask(await host.call("artifact_submit", recommendation()));
      expect(said(a)).toMatch(/sizing is not available.*agents/);
    });
});

describe("intake_read sizing with a sum and days", () => {
  it("answers the account manager for the sum and days given", async () => {
    const r = await rig("5000.00");
    const host = await r.run("account-manager", "agency-recommendation");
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
    const host = await r.run("account-manager", "agency-recommendation");
    expect(said(ask(await host.call("intake_read",
      { budget: "20000.00" })))).toMatch(/^bad-input/);
  });
});

describe("the agency's own study and the client's own offers", () => {
  it("refuses a rival's name in the recommendation", async () => {
    const r = await rig("50000.00");
    await signAll(r);
    await storeDoc(r, "research-dossier", 1, "draft");
    const host = await r.run("account-manager", "agency-recommendation");
    const l: any = await r.ports.store.list(CLIENT, "document",
      (d: any) => d.envelope.artifact === "research-dossier");
    const name = l.records[0].record.body.competitors.set[0].name;
    const a = ask(await host.call("artifact_submit", recommendation((b) => {
      b.summary = `Unlike ${name}, your shop can do this.`;
    })));
    expect(said(a)).toMatch(/^not-ready: the document names a rival/);
  });
  it("refuses an offer, price or deadline the client did not enter",
    async () => {
      const r = await rig("50000.00");
      const host = await r.run("seo-specialist", "assessment-search");
      const s = submission("assessment-search", 1, "draft");
      (s.document.body as any).opportunities[0].action =
        "Run 25% off for the first week, ending by 14 December";
      expect(said(ask(await host.call("artifact_submit", s))))
        .toMatch(/^not-ready: ".*" is an offer, price or deadline/);
    });
  it("lets a figure the client's own brief holds stand", async () => {
    const { marketingOfferUnheld } =
      await import("../../../src/marketing/services/toolhost-recommend");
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
    const host = await r.run("account-manager", "agency-recommendation");
    const a = ask(await host.call("intake_read", { part: "budgets" }));
    expect(a.ok, a.message).toBe(true);
    expect(a.output.intake.budgets).toEqual([]);
    expect(a.output.intake.budgetsNotice).toMatch(/not a budget of zero/);
    const z = ask(await host.call("intake_read", { part: "sizing" }));
    expect(z.output.intake.sizing.available).toBe(false);
    expect(z.output.intake.sizing.why).toMatch(/No budget is entered yet/);
  });
  it("holds a tier's total to the sum of its lines", async () => {
    const r = await noBudgetRig();
    await signAll(r);
    const host = await r.run("account-manager", "agency-recommendation");
    const a = ask(await host.call("artifact_submit", recommendation((b) => {
      b.tiers[1].contentForPeriod = "751.00";
    })));
    expect(said(a)).toMatch(/pieces come to AED 750.12 a month/);
  });
  it("starts nothing that spends", async () => {
    const r = await noBudgetRig();
    const host = await r.run("ppc-specialist", "campaign-build");
    const a = ask(await host.call("release_request", { client: CLIENT,
      action: "spend-extra-for-tests", summary: "Extra for tests",
      amount: "10.00" }));
    expect(said(a)).toMatch(/no budget is entered yet/);
  });
});

describe("the rival check names whole names only", () => {
  it("does not find Aura in restaurant, and finds Aura Studio", async () => {
    const { marketingRivalNamed: hit } =
      await import("../../../src/marketing/services/toolhost-recommend");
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
      await import("../../../src/marketing/services/toolhost-recommend");
    expect(hit("Claim your Google Business Profile and run Google Ads",
      ["Google", "Meta", "Instagram", "x"])).toBeNull();
    expect(hit("Run google-ads", ["google-ads"])).toBeNull();
  });
});

describe("the offer check lets a measurement stand", () => {
  it("passes a percent that is a measurement, stops one that is an offer",
    async () => {
      const { marketingOfferUnheld: un } =
        await import("../../../src/marketing/services/toolhost-recommend");
      expect(un("One picture is 62% of the page weight.", "")).toBeNull();
      expect(un("Run 25% off for a week.", "")).toBe("25%");
      expect(un("Offer a discount. Keep the weight under 40%.", ""))
        .toBeNull();
      expect(un("خصم 30% للعملاء الجدد", "")).toBe("30%");
      expect(un("A 25% discount", "a 25% discount")).toBeNull();
      expect(un("Say AED 99 and until 14 December", "")).toBe("AED 99");
    });
});

describe("the tiers follow a budget the client entered", () => {
  it("holds each tier at or under the sums entered", async () => {
    const r = await rig("50000.00");
    await signAll(r);
    const host = await r.run("account-manager", "agency-recommendation");
    const a = ask(await host.call("artifact_submit", recommendation((b) => {
      b.tiers[2].boostingForPeriod = "900.00";
    })));
    expect(said(a)).toMatch(/^not-ready: the ambitious tier is over the sums/);
  });
  it("asks a tier under the sums for a line on what is unspent",
    async () => {
      const r = await rig("50000.00");
      await signAll(r);
      const host = await r.run("account-manager", "agency-recommendation");
      const a = ask(await host.call("artifact_submit", recommendation((b) => {
        delete b.tiers[1].unspent;
      })));
      expect(said(a)).toMatch(/standard tier is under the sums.*unspent/);
    });
  it("leaves the tiers free where no budget is entered", async () => {
    const r = await noBudgetRig();
    await signAll(r);
    const host = await r.run("account-manager", "agency-recommendation");
    const a = ask(await host.call("artifact_submit", recommendation()));
    expect(a.ok, a.message).toBe(true);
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
    expect(await marketingRecommendCheck(e, r.ports.store,
      calendar("Roasted Sunday, at your door Thursday."))).toBeNull();
  });
  it("refuses a calendar post that makes up an offer", async () => {
    const { r, e } = await env();
    const x = await marketingRecommendCheck(e, r.ports.store,
      calendar("50% off every loaf this week only!"));
    expect(x?.message).toMatch(/offer the client has not entered/);
  });
  it("refuses copy that makes up an offer", async () => {
    const { r, e } = await env();
    const x = await marketingRecommendCheck(e, r.ports.store,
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
      const x = await marketingRecommendCheck(e, r.ports.store,
        copy("Free delivery on orders over AED 100"));
      expect(x?.message).toBeUndefined();
    });
});
