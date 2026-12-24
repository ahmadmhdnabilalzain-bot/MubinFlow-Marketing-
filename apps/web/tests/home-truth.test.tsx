// What the client screens may and may not say, one test a point, each
// with the fault it was planted against, over the states of an order.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import en from "../src/messages/en.json";

vi.mock("next-intl/server", async () => {
  const all = (await import("../src/messages/en.json")).default;
  const dig = (o: unknown, p: string): unknown => p.split(".").reduce<
    unknown>((a, k) => (a as Record<string, unknown> | undefined)?.[k], o);
  const make = (ns: string) => Object.assign((k: string,
    v: Record<string, unknown> = {}) => String(dig(dig(all, ns), k) ?? k)
    .replace(/\{(\w+)\}/g, (_, n) => String(v[n] ?? "")),
  { has: (k: string) => typeof dig(dig(all, ns), k) === "string" });
  return { getLocale: async () => "en",
    getTranslations: async (ns: string) => make(ns) };
});

import { HomeStatus } from "../src/components/client/home-status";
import { JobProgress } from "../src/components/client/job-progress";
import { JobApproval } from "../src/components/client/job-cards";
import { figureRow } from "../src/components/client/figure-line";
import { bannerOf, owedOrders } from "../src/lib/home-waits";
import { stepOffer, type StepFacts } from "../src/lib/step-action";
import { stepsToCome } from "../src/lib/order-timeline-view";
import { DOT, day, range } from "../src/lib/format";
import { clockOf } from "../src/lib/job-clock";
import { timelineOf } from "../src/lib/job-stage";

const row = (state: string, stage = "in-progress") =>
  ({ id: "o1", state, stage, job: "J1" });
const banner = async (p: Parameters<typeof HomeStatus>[0]) =>
  renderToStaticMarkup(await HomeStatus(p));

describe("1: an order that waits for payment", () => {
  it.each([["awaiting-payment", 1], ["payment-failed", 1], ["paid", 0]])(
    "%s owes %i", (state, n) => {
      expect(owedOrders([row(state)], true)).toHaveLength(n);
    });
  it("owes nothing once closed, delivered or with payments off", () => {
    expect(owedOrders([row("awaiting-payment", "closed")], true))
      .toEqual([]);
    expect(owedOrders([row("awaiting-payment", "delivered")], true))
      .toEqual([]);
    expect(owedOrders([row("awaiting-payment")], false)).toEqual([]);
  });
  it("never reads paid in the job's steps before it is", async () => {
    const f = { paid: false, documentsIn: false, built: false,
      checked: false, live: false };
    const html = renderToStaticMarkup(await JobProgress({ paid: false,
      rows: timelineOf(f), progress: clockOf(f),
      payHref: "/checkout/c1" }));
    expect(html).not.toContain(en.me.jobProgress.note.paid);
    expect(html).toContain("Waiting for payment");
    expect(html).toContain('href="/checkout/c1"');
    expect(html).not.toContain('data-testid="bar-left"');
  });
});

describe("2: what waits is named", () => {
  it("names one payment with its own action", async () => {
    const h = await banner({ waiting: 0, openQuestions: 2, client: "c1",
      owed: [{ id: "o1", failed: false }] });
    expect(h).not.toContain("Something waits");
    expect(h).toContain("Waiting for payment");
    expect(h).toContain('href="/checkout/c1?order=o1"');
  });
  it("counts several, and never says looked at", async () => {
    const h = await banner({ waiting: 2, openQuestions: 0,
      owed: [{ id: "o1", failed: false }] });
    // the count is the heading, said once, with what they are under it
    expect(h).toContain("3 things wait for you");
    expect(h.replace(/<[^>]+>/g, " ").replace(/ +/g, " "))
      .toContain("1 payment , 2 approvals");
    expect(h).not.toContain("Something waits");
    expect(h).not.toMatch(/looked at/);
  });
  it.each([[0, 1, false, 0, "one"], [0, 0, true, 0, "docs"],
    [1, 0, false, 3, "pay"], [0, 0, false, 3, "ask"],
    [0, 0, false, 0, "clear"], [0, 2, false, 0, "several"]] as const)(
    "pay %i asks %i docs %s questions %i: %s",
    (pay, asks, docs, questions, kind) => {
      expect(bannerOf({ pay, asks, docs, questions }).kind).toBe(kind);
    });
});

describe("3: the client's step carries its action", () => {
  const places: StepFacts = { client: "c1", job: "J1", order: "o1",
    payable: true, briefReady: false, conceptsShown: false,
    motionOpen: false, approveReady: true, socialShown: false,
    ads: null };
  it("gives the client's steps a place and ours none", () => {
    expect(stepOffer("payment", places)).toBe("/checkout/c1?order=o1");
    expect(stepOffer("approve", places)).toBe("/client/job/J1");
    expect(stepOffer("website-build", places)).toBeNull();
    expect(stepOffer("social-make", places)).toBeNull();
  });
  it("never offers a step past a payment still owed", () => {
    // planted: later pictures used to move the current step on
    const entries = [{ step: "pictures-made" as const,
      at: "2027-01-01", href: null }];
    const todo = stepsToCome(entries, { website: true, pay: true,
      owed: true, passed: ["brief-signed"] });
    expect(todo[0]!.id).toBe("payment");
  });
});

describe("4: figures say value, target and period", () => {
  it("reads all three", () => {
    const r = figureRow({ actual: 12, pathLow: 10, pathHigh: 20,
      since: "2027-01-05" }, "en");
    expect(r).toMatchObject({ read: true, id: "figure",
      vars: { actual: "12", low: "10", high: "20" } });
  });
  it("says since when with no value yet, never a standing", () => {
    const r = figureRow({ actual: null, since: "2027-01-05" }, "en");
    expect(r).toMatchObject({ read: false, id: "figure-none" });
    expect(figureRow({}, "en").id).toBe("figure-unstarted");
  });
});

describe("5: dates and separators", () => {
  it("names the Arabic month and reads a range right to left", () => {
    expect(day("ar", "2026-12-23")).toContain("ديسمبر");
    const r = range("ar", "2026-12-23", "2027-01-05");
    expect(r.startsWith("\u2067")).toBe(true);
    expect(r.indexOf("2026")).toBeLessThan(r.indexOf("←"));
  });
  it("keeps a dot or arrow with its words", () => {
    expect(DOT).toBe("\u00a0·\u00a0");
    expect(range("en", "2026-12-23", "2027-01-05"))
      .not.toMatch(/ →|→ /);
  });
});

describe("6: nothing to approve before it is built", () => {
  const card = async (built: number) => JobApproval({ job: "J1",
    client: "c1", v: { built, approval: null, shown: null,
      live: null } as never });
  it("offers no approval then, and does once built", async () => {
    expect(await card(0)).toBeNull();
    expect(await card(1)).not.toBeNull();
  });
});
