// A stand-in never reaches a client: with a stand-in concept planted in an
// order's work, no message says anything is ready; real work is told.
import { describe, expect, it } from "vitest";
import { logoClientSteps } from "../src/logo-client";
import type { LogoEvent } from "../src/logo-order";
import type { LogoEvents } from "../src/logo-ports";
import { memoryRecords } from "../src/records";
import { queuedMessages } from "../src/client-messages";
import { MIX1, monthPieces, monthRig } from "./social-month-kit";

const AT = "2026-12-20T06:00:00.000Z";
const EVENTS: LogoEvent[] = [{ kind: "intake" }, { kind: "paid" },
  { kind: "routes", set: 1, routes: 1, at: AT }];

async function told(concept: object) {
  const records = memoryRecords();
  await records.put("logo-work", "demo/L1", { adjusted: 0,
    sets: [{ set: 1, concepts: [{ id: "c1-1", name: "Concept 1.1",
      ...concept }] }] });
  const ev: LogoEvents = { orders: async () => ["L1"],
    list: async () => EVENTS, add: async () => {} };
  const e = { records, host: { ports: { notify: { put: async () => ({
    ok: true }) }, store: { get: async () => ({ ok: false }) } } } } as never;
  await logoClientSteps(e, ev, "demo", AT);
  return queuedMessages(records, "demo");
}

describe("a stand-in logo concept", () => {
  it("is never announced to the client", async () => {
    expect(await told({ standIn: true, note: "STAND-IN" })).toEqual([]);
  });
  it("a made concept is", async () => {
    expect((await told({})).map((m) => m.kind)).toEqual(["preview"]);
  });
});

async function month(standIn: boolean) {
  const r = monthRig({ mix: MIX1, firstDay: "2026-12-28" });
  r.ports.makeSet = async () => ({ ok: true, pieces: monthPieces(MIX1)
    .map((p) => ({ ...p, standIn })) });
  await r.tick();
  return { shown: (await r.state())!.pieces.filter((p) => p.shownAt),
    told: (await r.msgs()).filter((m) => m.kind === "preview") };
}

describe("a stand-in social piece", () => {
  it("is never shown or announced", async () => {
    expect(await month(true)).toEqual({ shown: [], told: [] });
  });
  it("a made month is", async () => {
    expect((await month(false)).told).toHaveLength(1);
  });
});
