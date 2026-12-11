// The chain's seams in the host (round 69, C3): off unless given seams,
// "not switched on" in the tool's answer, and the poster held to the
// paid month. Recorded adapters only; nothing leaves the process.
import { describe, expect, it } from "vitest";
import {
  marketingTaskId, marketingTodoOf,
} from "@payroll/marketing/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  fingerprint, recordedConnector, type Piece,
} from "@payroll/marketing-piece-post";
import { chainPart } from "../src/chain-part";
import { fx, uid } from "../../marketing/tests/marketing/kit";
import { PERIOD } from "../../marketing/tests/marketing/services/m2a-kit";
import { CLIENT, freshDb, host } from "./kit";

const said = (a: any) => a.ok ? "" : String(a.message);

async function asker(h: Awaited<ReturnType<typeof host>>, agent: string) {
  const step = { kind: "start", artifact: "proposal", version: 1,
    period: PERIOD, by: agent, key: "k1" } as MarketingStep;
  const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
    agent: agent as never, artifact: "proposal" as never, step: "start",
    version: 1, key: "k1", todo: marketingTodoOf(step), builtFrom: [],
    period: PERIOD, state: "running" as const,
    createdAt: "2026-12-06T09:00:00.000Z" };
  await h.ports.store.create(CLIENT, "task", task);
  return h.queue.tools.forRun({ client: CLIENT, agent: agent as never,
    task, step });
}
const ask = { client: CLIENT, month: PERIOD, package: 9 };

describe("the chain's parts in the report", () => {
  it("are off by default, and the tool says the service is not on",
    async () => {
      const h = await host(await freshDb());
      const by = Object.fromEntries(h.report().parts.map((p) =>
        [p.id, p]));
      for (const id of ["run", "make", "post"]) {
        expect(by[`chain:${id}`]).toMatchObject({ state: "off" });
      }
      const am = await asker(h, "account-manager");
      expect(said(await am.call("social_chain", ask)))
        .toMatch(/not-connected.*not switched on/);
    });
  it("say not connected where switched on with no live adapter",
    async () => {
      const h = await host(await freshDb(), {}, { chain: {
        run: { on: true }, make: { on: false }, post: { on: true } } });
      const by = Object.fromEntries(h.report().parts.map((p) =>
        [p.id, p]));
      expect(by["chain:run"]).toMatchObject({ state: "not-connected" });
      expect(by["chain:run"]!.note).toMatch(/no live adapter/);
      expect(by["chain:make"]!.state).toBe("off");
    });
});

describe("the poster", () => {
  const file = new TextEncoder().encode("a finished picture");
  const piece: Piece = { client: CLIENT, month: PERIOD, network: "instagram",
    file, cover: null, brandTags: [], spec: { id: "nn-pic-1",
      kind: "picture", durationS: null, slides: null, hook: "New in",
      cover: "table", languages: ["en"], voice: null, music: false,
      beats: [{ t: 0, picture: "table", voice: "", text: "New in" }] } };
  const approval = { client: CLIENT, month: PERIOD, pieceId: "nn-pic-1",
    fingerprint: fingerprint(file), by: "u-owner",
    at: "2026-12-06T09:00:00Z" };
  const slot = { id: "s1", date: "2026-12-20", time: "10:00" };

  it("holds an unpaid month, and schedules once the month is paid",
    async () => {
      const h = await host(await freshDb());
      const kv = new Map<string, string>();
      const part = chainPart(h.config, { on() {}, off() {},
        notConnected() {} } as never, { workDir: "/tmp/none",
        post: { connector: (n) => recordedConnector(n) },
        log: { get: async (k) => kv.get(k),
          put: async (k, v) => { kv.set(k, v); },
          keys: async () => [...kv.keys()] } }, h.ports,
      () => Date.UTC(2026, 11, 11, 8));
      const no = await part.post!(piece, approval, slot);
      expect(no).toMatchObject({ ok: false, code: "unpaid" });
      const store = h.ports.store as any;
      await store.create(CLIENT, "charge", fx("charge", CLIENT,
        { id: uid(61), state: "succeeded" }));
      await store.create(CLIENT, "plan-approval", fx("plan-approval",
        CLIENT, { id: uid(62), period: PERIOD, charge: uid(61) }));
      const yes = await part.post!(piece, approval, slot);
      expect(yes.ok, JSON.stringify(yes)).toBe(true);
      expect(kv.size).toBe(1);
    });
});
