import { describe, expect, it } from "vitest";
import { CLIENT, PERIOD, said, storeDoc, submission } from "./m2a-kit";
import { ask, recommendation, rig, signAll } from "./as1-kit";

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
  it("refuses a price that is not the cost times the multiplier",
    async () => {
      const r = await rig("50000.00");
      await signAll(r);
      const host = await r.run("account-manager", "agency-recommendation");
      const a = ask(await host.call("artifact_submit", recommendation((b) => {
        b.tiers[1].plan[0].priceEach = "1.00";
      })));
      expect(said(a)).toMatch(/prices a picture-post at AED 1.00; its whole/);
      expect(said(a)).toMatch(/times 5 is AED 9.00/);
      // the refusal says the right figures, so the next try is right
      expect(said(a)).toMatch(/priceEach 9.00, monthlyCount 8, monthTotal/);
      expect(said(a)).toMatch(/total for the month/);
    });
  it("refuses a service price that is not five times its cost",
    async () => {
      const r = await rig("50000.00");
      await signAll(r);
      const host = await r.run("account-manager", "agency-recommendation");
      const a = ask(await host.call("artifact_submit", recommendation((b) => {
        b.tiers[1].services[0].priceMonthly = "100.00";
      })));
      expect(said(a)).toMatch(/prices search at AED 100.00 a month.*138.00/);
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
      expect(said(a)).toMatch(/names "seedance"/);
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
  it("takes a plan with prices to follow where a real client's costs "
    + "are not yet set", async () => {
    const r = await rig("50000.00");
    await signAll(r);
    const pr: any = await r.ports.store.get(CLIENT, "profile", CLIENT);
    const { sample: _s, ...real } = pr.record;
    await r.ports.store.replace(CLIENT, "profile", real, pr.version);
    const host = await r.run("account-manager", "agency-recommendation");
    const priced = ask(await host.call("artifact_submit", recommendation()));
    expect(said(priced)).toMatch(
      /sizing is not available: the cost of \w+ for/);
    expect(said(priced)).toMatch(/prices are to follow/);
    const a = ask(await host.call("artifact_submit", recommendation((b) => {
      for (const t of b.tiers.slice(1)) {
        t.pricesToFollow = true; t.monthlyContent = "0.00";
        for (const p of t.plan) delete p.priceEach;
        for (const x of t.services) delete x.priceMonthly;
      }
    })));
    expect(a.ok, a.message).toBe(true);
  });
  it("refuses prices to follow where the costs are set", async () => {
    const r = await rig("50000.00");
    await signAll(r);
    const host = await r.run("account-manager", "agency-recommendation");
    const a = ask(await host.call("artifact_submit", recommendation((b) => {
      const t = b.tiers[1];
      t.pricesToFollow = true; t.monthlyContent = "0.00";
      for (const p of t.plan) delete p.priceEach;
      for (const x of t.services) delete x.priceMonthly;
    })));
    expect(said(a)).toMatch(/standard tier can be priced now/);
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
    const a = ask(await host.call("artifact_submit", recommendation(
      undefined, (b) => { b.tiers[1].monthlyContent = "751.00"; })));
    expect(said(a)).toMatch(/content sum is the sum of the months of its/);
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
      b.tiers[2].monthlyBoosting = "900.00";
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
