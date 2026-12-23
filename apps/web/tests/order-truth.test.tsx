// Every sentence, link and count about an order comes from what the
// service can do now: one test a point, each red before its mend.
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

import { orderNow } from "@payroll/marketing-client-api";
import { HomeStatus } from "../src/components/client/home-status";
import { JobProgress } from "../src/components/client/job-progress";
import { JobApproval, JobChanges } from
  "../src/components/client/job-cards";
import { figureRow } from "../src/components/client/figure-line";
import { endedFrom } from "../src/lib/ended";
import { stepOffer, type StepFacts } from "../src/lib/step-action";
import { clockOf } from "../src/lib/job-clock";
import { timelineOf } from "../src/lib/job-stage";

const F = { paid: false, documentsIn: false, built: false,
  checked: false, live: false };
const progress = async (p: object) => renderToStaticMarkup(
  await JobProgress({ paid: false, rows: timelineOf(F),
    progress: clockOf(F), ...p }));

describe("S1: payments off", () => {
  it("says no payment words and no time left", async () => {
    const h = await progress({ paymentsOn: false });
    expect(h).not.toContain(en.me.jobProgress.note.paid);
    expect(h.replace(/<[^>]*>/g, " ")).not.toMatch(/paid|payment/i);
    expect(h).not.toContain('data-testid="bar-left"');
    expect(h).toContain("We have not started yet");
  });
  it("is received, never in progress", () => {
    expect(orderNow({ payment: "awaiting-payment", job: "J",
      paymentsOn: false })).toEqual({ code: "received",
      stage: "received", next: null });
  });
});

describe("S2: closed for silence only says no reply", () => {
  const ev = (kind: string, ref?: string) => ({ kind, ref });
  it("reads a zip delivery as delivered", () => {
    expect(endedFrom([ev("delivered"), ev("follow-up"),
      ev("closed", "site.zip")])).toBe("delivered");
    expect(endedFrom([ev("closed", "silence")])).toBe("closed");
    expect(endedFrom([ev("opened")])).toBeUndefined();
  });
  it("counts a finished service as delivered", () => {
    expect(endedFrom([], ["finished"])).toBe("delivered");
    expect(endedFrom([], ["site-live"])).toBe("delivered");
    expect(endedFrom([], ["social-delivered"])).toBe("delivered");
  });
});

const facts: StepFacts = { client: "c1", job: "J1", order: "o1",
  payable: false, briefReady: false, conceptsShown: false,
  motionOpen: false, approveReady: false, socialShown: false,
  ads: null };

describe("S3, S5: a step is offered only when its page takes it", () => {
  it("offers no payment that the checkout would refuse", () => {
    expect(stepOffer("payment", facts)).toBeNull();
    expect(stepOffer("payment", { ...facts, payable: true }))
      .toBe("/checkout/c1?order=o1");
    expect(orderNow({ payment: "awaiting-payment", job: "J",
      payable: false }).next).toBeNull();
  });
  it("sends an ads approval to that order's preview", () => {
    expect(stepOffer("ads-money", facts)).toBeNull();
    const ads = { plan: "p1", creativesDue: false, moneyDue: true };
    expect(stepOffer("ads-money", { ...facts, ads }))
      .toBe("/ads-preview/o1/p1");
    expect(stepOffer("ads-creatives", { ...facts, ads })).toBeNull();
  });
  it("offers no pick, motion or approval before it can be", () => {
    for (const s of ["pick", "website-motion-choice", "approve",
      "social-approve", "launch"]) {
      expect(stepOffer(s, facts), s).toBeNull();
    }
    expect(stepOffer("brief-confirm", facts)).toBe("/client/chat");
    expect(stepOffer("brief-confirm", { ...facts, briefReady: true }))
      .toBe("/client/brief");
  });
});

describe("S4: the client's own step is named", () => {
  it("never says all caught up over it", async () => {
    const h = renderToStaticMarkup(await HomeStatus({ waiting: 0,
      openQuestions: 0, step: { title: "Choose the concept",
        href: "/client/job/J1/concepts" } }));
    expect(h).not.toContain(en.app.home.clearTitle);
    expect(h).toContain("Choose the concept");
    expect(h).toContain('href="/client/job/J1/concepts"');
  });
});

describe("medium and small", () => {
  it("reads a figure as a 30-day rate", () => {
    const r = figureRow({ actual: 12, pathLow: 10, pathHigh: 20,
      since: "2027-01-05", measure: "reach" }, "en");
    expect(r.id).toBe("figure");
    const none = figureRow({ since: "2027-01-05",
      measure: "something not read daily" }, "en");
    expect(none.id).toBe("figure-never");
  });
  it("asks no change and no approval of an ended job", async () => {
    const v = { built: 2, approval: null, shown: null, live: null,
      rounds: [], ended: "closed" } as never;
    expect(await JobApproval({ v, job: "J", client: "c" })).toBeNull();
    const h = renderToStaticMarkup(await JobChanges({ v, job: "J",
      client: "c" }));
    expect(h).not.toContain("<form");
  });
  it("owes nothing on a job with no order", async () => {
    const h = await progress({ noOrder: true });
    expect(h).not.toMatch(/Waiting for payment/);
    expect(h).not.toContain(en.me.jobProgress.note.paid);
  });
});
