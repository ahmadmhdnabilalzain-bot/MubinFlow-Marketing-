import { describe, expect, it } from "vitest";
import {
  logoState, mayAsk, pickState, roundsUsed, setsMade, type LogoEvent,
} from "../src/logo-order";

const T0 = "2026-12-20T10:00:00Z";
const at = (s: number) => new Date(Date.parse(T0) + s * 1000).toISOString();
const base: LogoEvent[] = [{ kind: "intake" }, { kind: "brief-confirmed" }];
const paid: LogoEvent[] = [...base, { kind: "paid" }];
const signed: LogoEvent[] = [...paid,
  { kind: "brief-written", text: "B", by: "am", at: T0 },
  { kind: "brief-approved", said: "yes", at: T0 }];
const set = (n: number, routes = 5): LogoEvent =>
  ({ kind: "routes", set: n, routes, at: T0 });

describe("the logo order's ladder", () => {
  it("asks intake, then the confirmed brief, then payment", () => {
    expect(logoState([], T0).step).toBe("intake");
    expect(logoState([{ kind: "intake" }], T0).step).toBe("brief-confirm");
    expect(logoState(base, T0).step).toBe("payment");
  });
  it("makes the routes only after payment (4rp)", () => {
    expect(logoState(base, T0).ahead).toContain("routes");
    expect(logoState(base, T0).step).not.toBe("routes");
    // paid: the brief first, then the client's yes, then the designs
    expect(logoState(paid, T0).step).toBe("brief");
    expect(logoState(signed.slice(0, -1), T0).step).toBe("brief-approval");
    expect(logoState(signed, T0).step).toBe("routes");
  });
  it("waits for the pick, then for its five minutes, then makes the kit",
    () => {
      const ev = [...paid, set(1)];
      expect(logoState(ev, T0).step).toBe("pick");
      const picked = [...ev, { kind: "picked", concept: "c2", at: T0 } as
        LogoEvent];
      // inside the five minutes the order still waits for the client
      expect(logoState(picked, at(60)).step).toBe("pick");
      expect(logoState(picked, at(301)).step).toBe("kit");
    });
  it("runs the kit, its gates, approval and delivery in turn", () => {
    let ev: LogoEvent[] = [...paid, set(1), { kind: "picked",
      concept: "c1", at: T0 }];
    const now = at(600);
    const seen: string[] = [];
    for (const e of [{ kind: "kit", languages: ["en", "ar"] },
      { kind: "kit-gates" }, { kind: "approved" },
      { kind: "accepted", at: now }] as LogoEvent[]) {
      seen.push(logoState(ev, now).step);
      ev = [...ev, e];
    }
    expect(seen).toEqual(["kit", "kit-gates", "approval", "review"]);
    expect(logoState(ev, now).step).toBe("delivery");
    expect(logoState([...ev, { kind: "delivered" }], now).done).toBe(true);
  });
});

describe("the owner's rules", () => {
  it("5 minutes to change the pick, then it is locked (4rn)", () => {
    const ev: LogoEvent[] = [...paid, set(1), { kind: "picked",
      concept: "c1", at: T0 }];
    expect(pickState(ev, at(299)).open).toBe(true);
    expect(pickState(ev, at(299)).secondsLeft).toBe(1);
    expect(pickState(ev, at(300)).open).toBe(false);
    expect(mayAsk(ev, at(299), "pick").ok).toBe(true);
    expect(mayAsk(ev, at(300), "pick")).toMatchObject({
      ok: false, code: "pick-locked" });
  });
  it("nothing is asked or made before payment (4rp)", () => {
    for (const w of ["more", "pick", "revision-taste", "revision-fact"] as
      const) {
      expect(mayAsk(base, T0, w)).toMatchObject({ code: "unpaid" });
    }
  });
  it("one more set of five, not a revision round; no third (4rf, 4rq)",
    () => {
      let ev: LogoEvent[] = [...paid, set(1)];
      expect(mayAsk(ev, T0, "more").ok).toBe(true);
      ev = [...ev, { kind: "more-asked", at: T0 }];
      expect(logoState(ev, T0).step).toBe("routes-more"); // second set
      expect(roundsUsed(ev)).toBe(0);
      ev = [...ev, set(2)];
      expect(setsMade(ev)).toBe(2);
      expect(mayAsk(ev, T0, "more")).toMatchObject({
        ok: false, code: "no-third-set" });
    });
  it("'more' asks no library how many marks are left: each symbol is "
    + "made for its route (5be)", () => {
    expect(mayAsk([...paid, set(1)], T0, "more")).toEqual({ ok: true });
  });
  it("a set short of five does not count: it is remade (4rf)", () => {
    const ev = [...signed, set(1, 4)];
    expect(setsMade(ev)).toBe(0);
    expect(logoState(ev, T0).step).toBe("routes");
  });
  it("two revision rounds; fact corrections are free and never "
    + "counted (4rl)", () => {
    const ask = (m: "taste" | "fact"): LogoEvent =>
      ({ kind: "revision-asked", matter: m, at: T0 });
    let ev: LogoEvent[] = [...paid, set(1)];
    ev = [...ev, ask("taste"), ask("fact"), ask("fact"), ask("fact")];
    expect(roundsUsed(ev)).toBe(1);
    expect(mayAsk(ev, T0, "revision-taste").ok).toBe(true);
    ev = [...ev, ask("taste")];
    expect(mayAsk(ev, T0, "revision-taste")).toMatchObject({
      code: "no-more-rounds" });
    expect(mayAsk(ev, T0, "revision-fact").ok).toBe(true);
  });
});

describe("revisions and corrections send the kit round again", () => {
  const T = (s: number) => at(s);
  const built = (): LogoEvent[] => [...paid, set(1), { kind: "picked",
    concept: "c1", at: T(0) }, { kind: "kit", languages: ["en", "ar"] },
  { kind: "kit-gates" }, { kind: "approved" },
  { kind: "accepted", at: T(0) }];
  it("a taste revision is made, then the kit is rebuilt and checked", () => {
    let ev = [...built(), { kind: "revision-asked", matter: "taste",
      at: T(1000) } as LogoEvent];
    expect(logoState(ev, T(1000)).step).toBe("revise");
    ev = [...ev, { kind: "revision-made", at: T(1100) }];
    expect(logoState(ev, T(1100)).step).toBe("kit");
    ev = [...ev, { kind: "kit", languages: ["en", "ar"] }];
    expect(logoState(ev, T(1100)).step).toBe("kit-gates");
    expect(logoState(ev, T(1100)).ahead).toEqual(["approval", "review",
      "delivery"]);
  });
  it("a fact fix is made at once and costs no round", () => {
    const ev = [...built(), { kind: "revision-asked", matter: "fact",
      at: T(1000) } as LogoEvent];
    expect(logoState(ev, T(1000)).step).toBe("fix");
    expect(roundsUsed(ev)).toBe(0);
  });
  it("feedback after the second set is adjusted, not a third set", () => {
    const ev: LogoEvent[] = [...paid, set(1), { kind: "more-asked", at: T(0) },
      set(2), { kind: "feedback", at: T(5) }];
    expect(logoState(ev, T(6)).step).toBe("adjust");
  });
});
