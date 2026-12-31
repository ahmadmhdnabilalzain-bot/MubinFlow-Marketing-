// LEDGER 5dp: every kind of record is judged for a client's own words,
// and each order shows its own, service by service.
import { expect, it } from "vitest";
import {
  MARKETING_COLLECTIONS, MARKETING_NO_ORDER_KINDS as NO_ORDER,
  MARKETING_NO_WORD_KINDS as NO_WORDS, MARKETING_WORD_KINDS as WORDS,
  marketingRulerWords,
} from "@payroll/marketing/marketing";
import { forOrder } from "../src/order-words";
import { asRuling } from "../../../tools/lib/ruling-model.mjs";
import { chatFirst, ruledTask } from "../../../tools/lib/ruling-case.mjs";

it("a new kind of record fails here until it is judged", () => {
  const judged = [...Object.keys(WORDS), ...Object.keys(NO_ORDER),
    ...NO_WORDS];
  expect(judged.length).toBe(new Set(judged).size);
  expect([...judged].sort())
    .toEqual(Object.keys(MARKETING_COLLECTIONS).sort());
});

const at = "2026-12-07T09:00:00.000Z";
const said = (text: string) => [{ from: "client", text, at }];
// one client: order o1 holds website and logo, order o2 is search
const DB: Record<string, object[]> = {
  job: [{ number: "J1", order: "o1", kind: "website" },
    { number: "J2", order: "o1", kind: "logo-identity" },
    { number: "J3", order: "o2", kind: "seo-geo" }],
  "intake-chat": [
    { order: "o1", service: "website", turns: said("SITE CHAT") },
    { order: "o1", service: "logo", turns: said("LOGO CHAT") },
    { order: "o2", service: "seo-geo", turns: said("SEARCH CHAT") }],
  "adjust-chat": [{ jobNumber: "J1", turns: said("SITE CHANGE") }],
  "concept-pick": [{ jobNumber: "J2", comments: "PICK REASON", at }],
  "concept-adjustment": [{ jobNumber: "J2", said: "CONCEPT WORDS", at }],
  "job-adjustment": [{ jobNumber: "J1", request: "ROUND WORDS",
    askedAt: at }],
  "help-ticket": [{ jobNumber: "J1", words: "TICKET WORDS", at }],
  "support-entry": [{ order: "o2", message: "SUPPORT WORDS", at }],
  "client-message": [
    { jobNumber: "J3", direction: "in", text: { en: "MAIL IN" }, at },
    { jobNumber: "J3", direction: "out", text: { en: "MAIL OUT" }, at }],
  "service-order": [{ id: "o2", inquiry: "FIRST ASK", paidAt: at }],
};
const h = { time: { iso: () => at, ms: () => Date.parse(at) },
  ports: { store: {
    list: async (_c: string, k: string) => ({ ok: true,
      records: (DB[k] ?? []).map((record) => ({ record })) }),
    get: async () => ({ ok: false, code: "not-found", message: "none" }),
  } } } as never;
const shown = (order: string) => forOrder(h, "c1", order, "website", () =>
  asRuling(() => chatFirst(async () => ruledTask("q"))));

it("each order shows its own words, each service under its name",
  async () => {
    const one = await shown("o1");
    for (const w of ["(website): SITE CHAT", "(logo): LOGO CHAT",
      "SITE CHANGE", "PICK REASON", "CONCEPT WORDS", "ROUND WORDS",
      "TICKET WORDS"]) expect(one).toContain(w);
    for (const w of ["SEARCH CHAT", "SUPPORT WORDS", "MAIL IN",
      "FIRST ASK"]) expect(one).not.toContain(w);
    const two = await shown("o2");
    for (const w of ["(seo-geo): SEARCH CHAT", "SUPPORT WORDS", "MAIL IN",
      "FIRST ASK"]) expect(two).toContain(w);
    for (const w of ["SITE CHAT", "LOGO CHAT", "PICK REASON", "MAIL OUT"])
      expect(two).not.toContain(w);
  });

// two website orders of one client, in the one chat the service keeps
const turn = (text: string, n: number) =>
  ({ from: "client", text, at: `2026-12-0${n}T09:00:00.000Z` });
const TWICE: Record<string, object[]> = {
  job: [{ number: "J1", order: "w1" }, { number: "J2", order: "w2" }],
  "intake-chat": [{ order: "w2", service: "website", earlier: ["w1"],
    turns: [turn("FIRST SITE", 1),
      turn("[the client ordered this service again]", 2),
      turn("SECOND SITE", 3)] }],
};
const store = { list: async (_c: string, k: string) => ({ ok: true,
  records: (TWICE[k] ?? []).map((record) => ({ record })) }),
get: async () => ({ ok: false, code: "not-found", message: "none" }) };

it("a second order of the same service never shows the first's words",
  async () => {
    const two = { ...h as object, ports: { store } } as never;
    const ask = (of: string) => forOrder(two, "c1", of, "website", () =>
      asRuling(() => chatFirst(async () => ruledTask("q"))));
    for (const [of, own, other] of [["w1", "FIRST SITE", "SECOND SITE"],
      ["J2", "SECOND SITE", "FIRST SITE"]] as const) {
      // the host's ruling and the gate's read the one reader
      for (const got of [await ask(of),
        await marketingRulerWords(store as never, "c1", of)]) {
        expect(got).toContain(own);
        expect(got).not.toContain(other);
      }
    }
  });
