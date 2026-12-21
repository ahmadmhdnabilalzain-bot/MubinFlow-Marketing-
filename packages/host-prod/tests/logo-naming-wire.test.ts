// parity-logo-naming-wire: a logo order that asked for naming gets it
// from the wired naming agent, on a fake door (no model call, LEDGER
// 4us), through the real intake chat record, the machine and the
// step loop; with no agent wired the labelled stand-in runs. Set
// LOGO_NAMING_WIRE_PROOF_OUT to a file to write the run's output.
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STAND_IN, logoEvents, logoWorkOf, type NamingAgent }
  from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import type { RunnerWiring } from "../src/runner-steps";
import { logoWiring } from "../src/logo-wiring";
import { NAMING_ROLE, draftFrom, namingAgentOf }
  from "../src/logo-naming-agent";
import type { Ask } from "../src/search-doors";
import { CLIENT, freshDb, host } from "./kit";

const OID = "order-naming-1";
const NAMES = ["Saffron Hearth", "Dune Oven", "Mirhab", "Gulf Grain",
  "Palm and Flour", "Souk Crumb", "Noor Bakehouse", "Tamr Table",
  "Oasis Loaf", "Khobz Square"];
const AR = ["هيرث الزعفران", "فرن الكثبان", "مرحب", "حبوب الخليج",
  "النخلة والدقيق", "فتات السوق", "مخبز نور", "مائدة تمر", "رغيف الواحة",
  "ميدان الخبز"];
const answer = (rebrand: boolean) => JSON.stringify({
  positioning: { en: "A neighbourhood bakery for Sharjah families.",
    ar: "مخبز حي لعائلات الشارقة." },
  names: NAMES.map((en, i) => ({ en, ar: AR[i],
    why: { en: `Warm and easy to say (${i + 1}).`,
      ar: `دافئ وسهل النطق (${i + 1}).` } })),
  ...(rebrand ? { rebrand: { en: "The wheat ear becomes a palm leaf.",
    ar: "سنبلة القمح تصبح سعفة نخيل." } } : {}) });

/** The logo machine, wired as the runner wires it: its jobs' ports
 * ride in the wiring the machine's own step loop reads. */
function wired(h: Parameters<typeof logoWiring>[0], agent?: NamingAgent) {
  const self: { w?: RunnerWiring } = {};
  const l = logoWiring(h, () => self.w!, "w", agent);
  self.w = { env: {}, logo: l.machine, jobs: l.jobs } as never;
  return l.machine;
}

/** A recorded door: it keeps what the seat was asked. */
function fakeDoor(rebrand: boolean) {
  const calls: { role: string; system: string; task: string }[] = [];
  const ask: Ask = async (a) => { calls.push(a); return answer(rebrand); };
  return { ask, calls };
}

async function opened(naming: string | undefined, oldmark?: string) {
  process.env["MARKETING_PAYMENTS"] = "1";
  const h = await host(await freshDb());
  const at = new Date().toISOString();
  const put = await h.ports.store.create(CLIENT, "intake-chat", {
    client: CLIENT, service: "logo-identity", order: OID,
    status: "handed-over", sector: "food-drink", scenario: null,
    turns: [], brief: {}, briefVersion: 1, uploads: [], study: null,
    ready: true, startedAt: at, directionPicked: "refined-wordmark",
    floor: { names: { value: "Demo Bakery", at },
      feel: { value: "warm, friendly", at },
      usages: { value: "Shop sign, boxes", at },
      ...(naming ? { naming: { value: naming, at } } : {}),
      ...(oldmark ? { oldmark: { value: oldmark, at } } : {}) } } as never);
  expect(put.ok, JSON.stringify(put)).toBe(true);
  return { h, at };
}

describe("the logo order's naming agent", () => {
  it("runs the wired agent, not the stand-in, for an intake that "
    + "answered the naming question", async () => {
    const { ask, calls } = fakeDoor(false);
    const agent = await namingAgentOf({}, ask);
    const { h, at } = await opened("a family bakery in Sharjah");
    const m = wired(h, agent);
    await m.paid({ client: CLIENT, order: OID, at,
      event: { id: "evt-n1", amountFils: 100 } });
    const r = pgRecords(h.db, h.time.iso);
    const w = await logoWorkOf(r, CLIENT, OID);
    expect(calls).toHaveLength(1);
    expect(calls[0]!.role).toBe(NAMING_ROLE);
    expect(calls[0]!.task).toContain("a family bakery in Sharjah");
    expect(calls[0]!.task).toContain("Demo Bakery");
    const page = w.naming?.["strategy/positioning-and-names.txt"] ?? "";
    expect(page).toContain("Saffron Hearth  |  هيرث الزعفران");
    expect(page).not.toContain(STAND_IN);
    expect(page).not.toContain("Stand-in");
    const ev = await logoEvents(r).list(CLIENT, OID);
    expect(ev.map((e) => e.kind)).toContain("naming-made");
    if (process.env["LOGO_NAMING_WIRE_PROOF_OUT"]) {
      writeFileSync(process.env["LOGO_NAMING_WIRE_PROOF_OUT"],
        [`seat: ${calls[0]!.role}`, `task:\n${calls[0]!.task}`,
          `events: ${ev.map((e) => e.kind).join(", ")}`,
          `zip strategy files: ${Object.keys(w.naming ?? {}).join(", ")}`,
          "", page].join("\n"));
    }
    await h.close();
  }, 60_000);
  it("carries the old mark and writes the rebrand page", async () => {
    const { ask, calls } = fakeDoor(true);
    const agent = await namingAgentOf({}, ask);
    const { h, at } = await opened(undefined, "Fresh Corner, red wheat ear");
    await wired(h, agent).paid({ client: CLIENT, order: OID, at,
        event: { id: "evt-n2", amountFils: 100 } });
    const w = await logoWorkOf(pgRecords(h.db, h.time.iso), CLIENT, OID);
    expect(calls[0]!.task).toContain("Old mark: Fresh Corner");
    expect(Object.keys(w.naming ?? {})).toContain(
      "strategy/rebrand-map.txt");
    await h.close();
  }, 60_000);
  it("keeps the labelled stand-in where no agent is wired", async () => {
    const { h, at } = await opened("a family bakery in Sharjah");
    await wired(h).paid({ client: CLIENT, order: OID, at,
        event: { id: "evt-n3", amountFils: 100 } });
    const w = await logoWorkOf(pgRecords(h.db, h.time.iso), CLIENT, OID);
    expect(w.naming?.["strategy/positioning-and-names.txt"])
      .toContain(STAND_IN);
    await h.close();
  }, 60_000);
  it("has no agent without a model door, and refuses a bad answer",
    async () => {
      expect(await namingAgentOf({}, null)).toBeUndefined();
      expect(() => draftFrom("no json here")).toThrow(/not the page/);
      expect(() => draftFrom("{\"names\":1}")).toThrow(/lacks/);
    });
});
