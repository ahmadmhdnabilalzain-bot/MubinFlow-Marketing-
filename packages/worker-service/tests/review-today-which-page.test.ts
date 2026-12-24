// With two pages waiting, a reply that does not say which is taken as an
// answer to neither: the client is asked, and their number says which.
import { marketingIsConfirmWord, marketingIntakeSet }
  from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { answerOpenReadBack, ORDER_READ_BACK }
  from "../src/order-read-back";

const set = marketingIntakeSet("website");

function thread(orders: string[]) {
  const m = new Map<string, unknown>();
  const records = {
    get: async (c: string, k: string) => m.get(`${c}|${k}`),
    put: async (c: string, k: string, v: unknown) => {
      m.set(`${c}|${k}`, v); },
    list: async (c: string, p = "") => [...m].filter(([k]) =>
      k.startsWith(`${c}|${p}`)).sort().map(([k, value]) =>
      ({ key: k.split("|")[1]!, value })) };
  for (const order of orders) {
    m.set(`${ORDER_READ_BACK}|c1/${order}`, { order, version: 1,
      status: "awaiting-client", corrections: [],
      page: { en: `The page of ${order}`, ar: "صفحة" } });
  }
  const e = { records, host: { ports: { store: {
    list: async () => ({ ok: true, records: [] }),
    get: async () => ({ ok: false }) }, notify: {
    put: async () => ({ ok: true }) } } } };
  let t = 0;
  const say = (text: string) => answerOpenReadBack(e as never, "c1",
    { text, by: "u1", at: `2026-12-07T09:0${t++}:00.000Z`,
      isWord: (x) => marketingIsConfirmWord(set, x) });
  const status = (o: string) => (m.get(`${ORDER_READ_BACK}|c1/${o}`) as
    { status: string }).status;
  const sent = () => [...m].filter(([k]) => k.startsWith("client-message|"))
    .map(([, v]) => (v as { en: string }).en);
  return { say, status, sent };
}

describe("two read-back pages waiting", () => {
  it("asks which, and confirms neither", async () => {
    const w = thread(["a", "b"]);
    expect(await w.say("confirm")).toBe("asked");
    expect([w.status("a"), w.status("b")])
      .toEqual(["awaiting-client", "awaiting-client"]);
    expect(w.sent()[0]).toContain("1: “The page of a");
    expect(w.sent()[0]).toContain("2: “The page of b");
  });

  it("takes the number as the page meant", async () => {
    const w = thread(["a", "b"]);
    await w.say("confirm");
    expect(await w.say("confirm 2")).toBe("confirmed");
    expect([w.status("a"), w.status("b")])
      .toEqual(["awaiting-client", "confirmed"]);
    expect(await w.say("1: not blue")).toBe("corrected");
    expect(w.status("a")).toBe("corrected");
  });

  it("does not guess from a number it never gave", async () => {
    const w = thread(["a", "b"]);
    expect(await w.say("confirm 2")).toBe("asked");
    expect(w.status("b")).toBe("awaiting-client");
  });

  it("with one page waiting, answers it", async () => {
    const w = thread(["a"]);
    expect(await w.say("we need 2 colours")).toBe("corrected");
  });
});
