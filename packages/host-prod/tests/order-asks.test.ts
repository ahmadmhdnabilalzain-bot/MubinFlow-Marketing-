// Every question that can close an order by silence (LEDGER 4rg) names
// itself in the closing line: no step of the client's, on any service,
// falls back to "reply to our last question".
import { describe, expect, it } from "vitest";
import {
  CLIENT_STEPS, LOGO_CLIENT_STEPS, newSearchOrder, SEARCH_STEPS,
} from "@payroll/marketing-worker-service";
import { marketingClientLine } from "@payroll/contract";
import { allOrderWatch, type RunnerWiring } from "../src";
import { pgRecords } from "../src/kv";
import { CLIENT, freshDb, host } from "./kit";

const AT = "2026-12-20T08:00:00.000Z";
const NONE = marketingClientLine("order-notes.owes").en;
/** It reads after "We asked you to". */
const names = (owes: string | undefined, where: string) => {
  expect(owes, where).toBeTruthy();
  expect(owes, where).not.toBe(NONE);
  expect(owes, where).toMatch(/^[a-z]/);
  expect(owes, where).not.toMatch(/[.!?]/);
};

async function factsOf(w: object, seed: [string, string, object]) {
  const h = await host(await freshDb());
  await pgRecords(h.db, h.time.iso).put(...seed);
  const [f] = await allOrderWatch(h, w as RunnerWiring)!.facts(CLIENT);
  await h.close();
  return f;
}

describe("every closing ask has its phrase", () => {
  it("search: each step the client takes", async () => {
    const theirs = SEARCH_STEPS.filter((s) => s.who === "client");
    expect(theirs.length).toBeGreaterThan(3);
    for (const { id } of theirs) {
      const o = newSearchOrder("q1", CLIENT, "https://x.example/", false);
      const at = SEARCH_STEPS.findIndex((s) => s.id === id);
      o.done.push(...SEARCH_STEPS.slice(0, at).map((s) => s.id));
      if (id === "fix-approval") o.fix = { status: "offered", at: AT };
      const f = await factsOf({ search: { ports: {}, rules: {},
        open: async () => [{ order: "q1", since: AT }] } },
      ["search-order", `${CLIENT}/q1`, o]);
      names(f?.owes?.en, `search ${id}`);
    }
  });
  it("social: the chat and the payment", async () => {
    for (const briefConfirmed of [false, true]) {
      const f = await factsOf({ social: { orders: async () => ["s1"],
        facts: async () => ({ briefConfirmed, paid: false,
          regulated: false, count: 3, business: "Demo" }) } },
      ["social-order", `${CLIENT}/s1`, { step: "x", since: AT,
        pieces: [] }]);
      names(f?.owes?.en, `social ${briefConfirmed}`);
    }
  });
  it("website: each step the client takes", () => {
    for (const [step, words] of Object.entries(CLIENT_STEPS)) {
      names(words.en, `website ${step}`);
    }
  });
  it("logo: each step the client takes has a line", () => {
    for (const step of LOGO_CLIENT_STEPS) {
      const key = step === "brief-approval" ? "brief-confirm" : step;
      names(marketingClientLine(`logo-watch.${key}`, { items: "names" }).en,
        `logo ${step}`);
    }
  });
});
