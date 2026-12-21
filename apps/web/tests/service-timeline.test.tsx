// The timeline of social, logo and ads orders (LEDGER 4yn): dated lines
// only from dated records, the flow's own steps to come, "now" with us
// after a change, and nothing internal.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { AdsStep, LogoEvent } from
  "@payroll/marketing-worker-service";
import { logoState } from
  "../../../packages/worker-service/src/logo-order";
import { orderTimeline } from "../src/lib/order-timeline";
import { FLOWS, stepsToCome } from "../src/lib/order-timeline-view";
import {
  adsView, logoView, OMITTED, socialView,
} from "../src/lib/service-timeline";

const at = (d: number) => `2026-12-${String(d).padStart(2, "0")}`
  + "T09:00:00.000Z";
const dated = (v: { facts: { step: string; at: string }[] }) =>
  orderTimeline({ extra: v.facts as never, orderId: "o-1" }, null);
const next = (v: ReturnType<typeof logoView>,
  service: "social" | "logo" | "ads") => stepsToCome(dated(v),
  { website: false, service, pay: true, passed: v.passed,
    withUs: v.withUs }).map((s) => s.id);
const piece = (status: string, extra = {}) =>
  ({ id: "p1", status, reasons: ["SECRET-review"], ...extra });

describe("a social order", () => {
  const facts = { briefConfirmed: true, paid: true,
    payment: { event: "SECRET-evt", amount: 4200, at: at(2) } };

  it("dates each step from its record, never an undated one", () => {
    const acts = [{ kind: "comment", at: at(5), text: "SECRET-words" },
      { kind: "approve", at: at(6) }];
    const v = socialView({ facts, rec: { made: true,
      pieces: [piece("approved", { shownAt: at(4) })] },
    acts, delivery: { at: at(7) } });
    expect(dated(v).map((e) => e.step)).toEqual(["social-delivered",
      "social-approved", "social-changed", "social-shown", "paid"]);
    expect(JSON.stringify(v)).not.toMatch(/SECRET|4200/);
    expect(dated(v)[0]!.href).toBe("/client/messages");
    expect(dated(v)[1]!.href).toBe("/client/month/o-1");
  });
  it("starts at the brief, then payment, making, approval", () => {
    expect(next(socialView({ acts: [] }), "social")).toEqual(
      FLOWS.social.map((s) => s.id));
    expect(next(socialView({ facts, acts: [] }), "social")[0])
      .toBe("social-make");
  });
  it("is with us while a changed post is remade", () => {
    const v = socialView({ facts, acts: [], rec: { made: true,
      pieces: [piece("revising", { shownAt: at(4) })] } });
    expect(next(v, "social")[0]).toBe("with-us");
    expect(next(v, "social")).not.toContain("social-make");
  });
  it("has nothing to come once delivered", () => {
    expect(next(socialView({ facts, acts: [], delivery: { at: at(9) } }),
      "social")).toEqual([]);
  });
});

describe("a logo order", () => {
  const file = { opened: at(1), payment: { event: "e", amount: 9,
    currency: "aed", at: at(2) } };
  const made: LogoEvent[] = [{ kind: "intake" },
    { kind: "brief-confirmed" }, { kind: "paid" },
    { kind: "routes", set: 1, routes: 5, at: at(3) }];
  const picked: LogoEvent = { kind: "picked", concept: "r-1", at: at(4) };

  it("dates payment, ideas and the pick", () => {
    const v = logoView({ file, events: [...made, picked] });
    expect(dated(v).map((e) => e.step))
      .toEqual(["logo-picked", "logo-shown", "paid"]);
    expect(next(v, "logo")[0]).toBe("logo-kit");
  });
  it("shows no set that is short of five", () => {
    const v = logoView({ file, events: [{ kind: "routes", set: 1,
      routes: 3, at: at(3) }] });
    expect(dated(v).map((e) => e.step)).toEqual(["paid"]);
  });
  it("counts an undated kit as done but lists no date for it", () => {
    const v = logoView({ file, events: [...made, picked,
      { kind: "kit", languages: ["en", "ar"] }] });
    expect(dated(v)).toHaveLength(3);
    expect(next(v, "logo")[0]).toBe("logo-accept");
  });
  it("is with us after a change, until it is made", () => {
    const asked: LogoEvent[] = [...made, picked,
      { kind: "feedback", at: at(5) }];
    expect(next(logoView({ file, events: asked }), "logo")[0])
      .toBe("with-us");
    const done = logoView({ file, events: [...asked,
      { kind: "adjusted", at: at(6) }] });
    expect(next(done, "logo")[0]).toBe("logo-kit");
    expect(dated(done).map((e) => e.step)).toContain("logo-updated");
  });
  it("has nothing to come once delivered, and dates no delivery", () => {
    const v = logoView({ file, events: [...made, { kind: "delivered" }] });
    expect(next(v, "logo")).toEqual([]);
    expect(dated(v).map((e) => e.step)).not.toContain("delivered");
  });
});

describe("an ads order", () => {
  const config = { paidAt: at(2) };
  const state = (step: AdsStep, extra = {}) => ({ step, creatives: {},
    launched: {}, ...extra });

  it("dates payment, adverts, the money approval and the start", () => {
    const v = adsView({ config, state: state("running", {
      creatives: { c1: { shownAt: at(3) } },
      money: { at: at(4), totalAed: 900 },
      launched: { meta: { at: at(5) } } }) });
    expect(dated(v).map((e) => e.step))
      .toEqual(["ads-live", "ads-money", "ads-shown", "paid"]);
    expect(JSON.stringify(v)).not.toMatch(/900/);
    expect(next(v, "ads")).toEqual([]);
  });
  it("is at the step the order's own record names", () => {
    expect(next(adsView({ config, state: state("link") }), "ads")[0])
      .toBe("ads-link");
    expect(next(adsView({ config, state: state("money") }), "ads")[0])
      .toBe("ads-money");
  });
});

// every step of a flow is listed to the client or named as left out
const src = path.resolve(import.meta.dirname,
  "../../../packages/worker-service/src");
const listed = (s: "social" | "logo" | "ads") =>
  [...FLOWS[s].map((x) => x.flow), ...OMITTED[s]];

describe("the named omissions", () => {
  it("cover every step the logo ladder can name", () => {
    const ev = (kind: string, extra = {}) => ({ kind, ...extra });
    const steps = [[], [ev("naming-asked")],
      [ev("routes", { set: 1, routes: 5, at: at(1) }), ev("more-asked"),
        ev("feedback"), ev("revision-asked", { matter: "fact" }),
        ev("revision-asked", { matter: "taste" })]].flatMap((e) => {
      const s = logoState(e as LogoEvent[], at(20));
      return [s.step, ...s.ahead ?? []];
    });
    expect(listed("logo")).toEqual(expect.arrayContaining(steps));
  });
  it("cover every step of the ads machine", () => {
    const all: Record<AdsStep, true> = { link: true, plan: true,
      creatives: true, build: true, money: true, launch: true,
      running: true };
    expect(listed("ads")).toEqual(expect.arrayContaining(
      Object.keys(all)));
  });
  it("cover every client wait and slot of the social order", () => {
    const text = readdirSync(src).filter((f) => f.startsWith("social"))
      .map((f) => readFileSync(path.join(src, f), "utf8")).join("\n");
    const found = [...text.matchAll(/waitsOnClient\(c, "([a-z]+)"\)/g),
      ...text.matchAll(/`\$\{c\.order\}:([a-z-]+)`/g)].map((m) => m[1]!);
    expect(found.length).toBeGreaterThan(2);
    expect(listed("social")).toEqual(expect.arrayContaining(found));
  });
});
