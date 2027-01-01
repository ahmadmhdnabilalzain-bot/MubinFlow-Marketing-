// A change the client asked for is read by the manager who rules, in each
// of the five services, on its own order only; what names no order is
// shown on every order under its own heading (LEDGER 5dp).
import { describe, expect, it } from "vitest";
import { forOrder } from "../src/order-words";
import {
  chatFirst, ruledTask,
} from "../../../tools/lib/ruling-case.mjs";
import { asRuling } from "../../../tools/lib/ruling-model.mjs";

const at = "2026-12-24T00:00:00Z";
const chat = (order: string, service: string) => ({ order, service,
  turns: [{ from: "client", text: `CHAT ${order}`, at }], floor: {} });
const piece = (action: string, words: string) => ({ at, wordsData: words,
  about: { type: "piece", action } });
const world = (service: string): Record<string, object[]> => ({
  job: [{ number: "J1", order: "o1" }, { number: "J2", order: "o2" },
    { number: "J9" }],
  action: [{ id: "a1", jobNumber: "J1" }, { id: "a9", jobNumber: "J9" }],
  "intake-chat": [chat("o1", service), chat("o2", service)],
  "client-change": [piece("a1", "CHANGE ONE"),
    piece("gone", "PIECE GONE"), piece("a9", "JOB OF NO ORDER")],
  "client-request": [{ at, wordsData: "LOOSE ASK" }],
  "help-ticket": [{ at, words: "TICKET OF NOTHING" }],
});
const host = (records: Record<string, object[]>) => ({
  time: { iso: () => at }, ports: { store: {
    get: async () => ({ ok: false, code: "not-found", message: "none" }),
    list: async (_c: string, kind: string,
      keep?: (r: never) => boolean) => ({ ok: true,
      records: (records[kind] ?? []).filter((r) => !keep
        || keep(r as never)).map((record) => ({ record })) }),
  } } }) as never;

const times = (text: string, part: string) => text.split(part).length - 1;
const LOOSE = ["PIECE GONE", "JOB OF NO ORDER", "LOOSE ASK",
  "TICKET OF NOTHING"];

describe.each(["website", "logo-identity", "organic-social",
  "paid-social", "search-optimisation"])("a %s dispute", (service) => {
  const ask = (of: string) => forOrder(host(world(service)), "c1", of,
    service, () => asRuling(() => chatFirst(async () => ruledTask("q"))));
  it("reads the change on its own order only", async () => {
    expect(await ask("o1")).toContain("CHANGE ONE");
    expect(await ask("o2")).not.toContain("CHANGE ONE");
  });
  it("reads what names no order on each order, once", async () => {
    for (const of of ["o1", "o2"]) {
      const got = await ask(of);
      const loose = got.split("The client's words that name no order")[1]!;
      for (const w of LOOSE) {
        expect(times(got, w)).toBe(1);
        expect(loose).toContain(w);
      }
    }
  });
});
