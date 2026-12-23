// An email or WhatsApp send goes through the same flagger as a release:
// flagged, or unreadable flags, holds it for a person.
import { describe, expect, it } from "vitest";
import {
  marketingMessagesScripted, marketingOk, marketingRefuse,
  marketingFlagger,
} from "../../../src/marketing";
import { fx } from "../kit";
import { CLIENT, storeDoc } from "./m2a-kit";
import {
  marketingToolMessage,
} from "../../../src/marketing/services/toolhost-message";
import { ask, t9Rig } from "./t9-kit";
import { standing } from "./worker-kit";

const flow = standing("approved-message-flow", CLIENT, { level: 1,
  limits: undefined, states: { audience: "email-campaign-1",
    trigger: "x", hours: "x", "frequency cap": "x", "stop rules": "x" } });
const people = { consent: async (client: string, id: string,
  kind: string) => marketingOk({ consent: { client, customer: id,
  consent: kind, givenAt: "2026-11-01T09:00:00.000Z", how: "form" } }) };
const send = { client: CLIENT, key: "send-key-0001", channel: "email",
  campaign: { artifact: "email-campaign", version: 1 },
  audience: ["ana-1"], subject: "Eid hours", body: "Open until late.",
  flow: true, standingRelease: "rec-1" } as never;

async function world(regulated: boolean, broken = false) {
  const r = await t9Rig();
  await storeDoc(r, "email-campaign", 1, "signed-off", { signOff: {
    by: "performance-lead", date: "2026-12-06" } });
  const s = await r.ports.store.get(CLIENT, "switch", CLIENT);
  if (!s.ok) throw new Error(s.message);
  await r.ports.store.replace(CLIENT, "switch", { ...s.record,
    review: "off", planApproved: true, level: 2 }, s.version);
  await r.ports.store.create(CLIENT, "standing-release", flow as never);
  const p = await r.ports.store.get(CLIENT, "profile", CLIENT);
  const profile = p.ok ? p.record : fx("profile", CLIENT);
  const next = regulated ? { ...profile, regulated: {
    ...profile.regulated, verdict: "regulated", value: true,
    sectors: ["health"] } } : profile;
  const w = p.ok ? await r.ports.store.replace(CLIENT, "profile", next,
    p.version) : await r.ports.store.create(CLIENT, "profile", next);
  if (!w.ok) throw new Error(w.message);
  const m = marketingMessagesScripted();
  const ports = { ...r.ports, people: people as never };
  const real = marketingFlagger({ ...ports } as never);
  const flagger = broken ? { ...real, flagSend: async () =>
    marketingRefuse("flags-unreadable", "down") } : real;
  const env = { ports, flagger, run: { client: CLIENT,
    agent: "crm-email-specialist", task: { period: "2026-12-01-31d",
      agent: "crm-email-specialist" },
    step: {} }, opts: { parts: { messages: m } } };
  const out = ask(await marketingToolMessage(env as never, send));
  return { out, m };
}

describe("a send and the flagger", () => {
  it("goes when nothing flags it", async () => {
    const { out, m } = await world(false);
    expect(out.output).toMatchObject({ sent: true });
    expect(m.log).toHaveLength(1);
  });
  it("is held for a person when flagged", async () => {
    const { out, m } = await world(true);
    expect(out.output).toMatchObject({ sent: false, state: "held",
      waitsFor: "a-person",
      flags: ["regulated-advert-without-approval"] });
    expect(m.log).toHaveLength(0);
  });
  it("is held when the flags cannot be read", async () => {
    const { out, m } = await world(false, true);
    expect(out.output).toMatchObject({ sent: false, state: "held" });
    expect(m.log).toHaveLength(0);
  });
});
