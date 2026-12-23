// A held send waits in the release queue: released, it goes once;
// changed, it waits again; refused, it never goes; unreadable flags are
// tried again on the next call.
import { describe, expect, it } from "vitest";
import {
  marketingFixture, marketingFlagger, marketingMessagesScripted,
  marketingOk, marketingQueue, marketingRefuse, marketingSendPass,
} from "../../../src/marketing";
import {
  marketingToolMessage,
} from "../../../src/marketing/services/toolhost-message";
import { MarketingOperatorSettings } from "@payroll/contract";
import { fx } from "../kit";
import { CLIENT, storeDoc } from "./m2a-kit";
import { ask, t9Rig } from "./t9-kit";
import { standing } from "./worker-kit";

const BASE = { client: CLIENT, key: "send-key-0001", channel: "email",
  campaign: { artifact: "email-campaign", version: 1 },
  audience: ["ana-1", "ben-2"], subject: "Eid hours",
  body: "Open until late.", flow: false };

async function world(regulated = true) {
  const r = await t9Rig();
  await storeDoc(r, "email-campaign", 1, "signed-off", { signOff: {
    by: "performance-lead", date: "2026-12-06" } });
  const sw = await r.ports.store.get(CLIENT, "switch", CLIENT);
  if (!sw.ok) throw new Error(sw.message);
  await r.ports.store.replace(CLIENT, "switch", { ...sw.record,
    review: "off", planApproved: true, level: 2 }, sw.version);
  await r.ports.store.create(CLIENT, "standing-release",
    standing("approved-message-flow", CLIENT, { level: 1,
      limits: undefined, states: { audience: "email-campaign-1",
        trigger: "x", hours: "x", "frequency cap": "x",
        "stop rules": "x" } }) as never);
  const p = await r.ports.store.get(CLIENT, "profile", CLIENT);
  const was = p.ok ? p.record : fx("profile", CLIENT);
  const next = regulated ? { ...was, regulated: { ...was.regulated,
    verdict: "regulated", value: true, sectors: ["health"] } } : was;
  if (p.ok) await r.ports.store.replace(CLIENT, "profile", next, p.version);
  else await r.ports.store.create(CLIENT, "profile", next);
  const gone = new Set<string>();
  const people = { consent: async (client: string, id: string,
    kind: string) => marketingOk({ consent: { client, customer: id,
    consent: kind, givenAt: "2026-11-01T09:00:00.000Z", how: "form",
    ...(gone.has(id) ? { withdrawnAt: "2026-12-05T09:00:00.000Z" }
      : {}) } }) };
  const m = marketingMessagesScripted();
  const ports = { ...r.ports, people: people as never };
  const real = marketingFlagger(ports as never);
  const down = { now: false };
  const flagger = { ...real, flagSend: async (i: unknown) => down.now
    ? marketingRefuse("flags-unreadable", "down") : real.flagSend(i) };
  const env = { ports, flagger, run: { client: CLIENT,
    agent: "crm-email-specialist", task: { period: "2026-12-01-31d",
      agent: "crm-email-specialist" }, step: {} },
  opts: { parts: { messages: m } } };
  const send = async (over = {}) => ask(await marketingToolMessage(
    env as never, { ...BASE, ...over } as never));
  const settings = MarketingOperatorSettings.parse(
    marketingFixture("operator-settings"));
  const queue = marketingQueue(ports as never, async () => settings);
  const owner = (r.host.test.identity.signIn({ userId: "u-owner-1",
    name: "Sam Owner", role: "client-owner" }, CLIENT) as
    { session: string }).session;
  const operator = (r.host.test.identity.signIn({ userId: "u-op-1",
    name: "Olu Operator", role: "operator" }, null) as
    { session: string }).session;
  const waiting = async (session: string) => {
    const l = await queue.list({ session, client: CLIENT }) as unknown as
      { entries: { id: string; kind: string; canAct: boolean;
        prepared: { payload: { hash: string };
          payloadRecord: unknown } }[] };
    return l.entries.filter((e) => e.kind === "action");
  };
  const release = async (session: string, id: string) => {
    // a person reads it after the flag was raised, not in that instant
    r.host.test.clock.advance(60_000);
    const a = await r.ports.store.get(CLIENT, "action", id);
    if (!a.ok) throw new Error(a.message);
    return queue.release({ session, client: CLIENT,
      shown: [{ action: id, hash: a.record.payload.hash }] });
  };
  const pass = (messages: unknown = m) => marketingSendPass({ ports,
    flagger, messages: messages as never }).runClient(CLIENT);
  const action = async (id: string) => {
    const a = await r.ports.store.get(CLIENT, "action", id);
    if (!a.ok) throw new Error(a.message);
    return a.record;
  };
  const told = async (who: "operator" | "owner") => {
    const l = await r.ports.notify.list(CLIENT, who === "operator"
      ? { kind: "operator" } : { kind: "user", userId: "u-owner-1",
        role: "client-owner" });
    return l.ok ? l.items.filter((x) => x.kind === "failure-notice"
      || x.kind === "operator-advice").filter((x) =>
      x.refersTo.includes("send-not-sent")).length : -1;
  };
  const released = async () => {
    const a = await send();
    await release(owner, a.output.action);
    return a.output.action as string;
  };
  const clock = r.host.test.clock;
  return { send, queue, owner, operator, waiting, release, m, gone, down,
    pass, action, told, released, clock };
}

describe("a flagged send", () => {
  it("waits where the person can read it", async () => {
    const w = await world();
    const a = await w.send();
    expect(a.output).toMatchObject({ sent: false, state: "held" });
    const [e] = await w.waiting(w.owner);
    expect(e).toMatchObject({ canAct: true, prepared: { payloadRecord: {
      channel: "email", subject: "Eid hours", words: "Open until late.",
      audience: ["ana-1", "ben-2"] } } });
  });
  it("goes exactly once after release, to those who still consent",
    async () => {
      const w = await world();
      const a = await w.send();
      expect(await w.release(w.owner, a.output.action))
        .toMatchObject({ ok: true });
      expect(w.m.log).toHaveLength(0);
      w.gone.add("ben-2");
      expect((await w.send()).output).toMatchObject({ sent: true });
      expect((await w.send()).output).toMatchObject({ sent: true,
        replayed: true });
      expect(w.m.log).toHaveLength(1);
      expect(w.m.log[0]!.audience).toEqual(["ana-1"]);
      expect(await w.waiting(w.owner)).toHaveLength(0);
    });
  it("is held again when the words or the audience change", async () => {
    const w = await world();
    const a = await w.send();
    await w.release(w.owner, a.output.action);
    for (const over of [{ body: "Open until midnight." },
      { audience: ["ana-1"] },
      { campaign: { artifact: "email-campaign", version: 1 },
        subject: "Eid offer" }]) {
      expect((await w.send(over)).output).toMatchObject({ sent: false,
        state: "held" });
    }
    expect(w.m.log).toHaveLength(0);
  });
  it("never goes once refused", async () => {
    const w = await world();
    const a = await w.send();
    expect(await w.queue.decline({ session: w.owner, client: CLIENT,
      action: a.output.action })).toMatchObject({ ok: true });
    expect((await w.send()).output).toMatchObject({ sent: false,
      state: "refused" });
    expect(await w.release(w.owner, a.output.action))
      .toMatchObject({ ok: false });
    expect(w.m.log).toHaveLength(0);
  });
  it("is not for the wrong kind of person", async () => {
    const w = await world();
    const a = await w.send();
    for (const got of [await w.release(w.operator, a.output.action),
      await w.queue.decline({ session: w.operator, client: CLIENT,
        action: a.output.action })]) {
      expect(got).toMatchObject({ ok: false, code: "wrong-person" });
    }
    expect((await w.send()).output).toMatchObject({ sent: false });
  });
});

describe("a send whose flags could not be read", () => {
  const flow = { flow: true, standingRelease: "rec-1" };
  it("goes on the next call when they read and nothing is flagged",
    async () => {
      const w = await world(false);
      w.down.now = true;
      const a = await w.send(flow);
      expect(a.output).toMatchObject({ sent: false, state: "held" });
      expect(await w.waiting(w.operator)).toHaveLength(1);
      w.down.now = false;
      const b = await w.send(flow);
      expect(b.output).toMatchObject({ sent: true });
      expect(w.m.log).toHaveLength(1);
      expect(await w.waiting(w.operator)).toHaveLength(0);
    });
});

describe("a released send and the worker's pass", () => {
  it("goes exactly once with no agent, and the tool then says so",
    async () => {
      const w = await world();
      const id = await w.released();
      await w.pass();
      await w.pass();
      expect(w.m.log).toHaveLength(1);
      expect((await w.action(id)).state).toBe("done");
      expect((await w.send()).output).toMatchObject({ sent: true,
        replayed: true });
      expect(w.m.log).toHaveLength(1);
    });
  it("goes once when two passes run at the same moment", async () => {
    const w = await world();
    await w.released();
    let calls = 0;
    const slow = { send: async (c: string, i: never) => {
      calls += 1;
      await new Promise((ok) => setTimeout(ok, 20));
      return w.m.send(c, i);
    } };
    await Promise.all([w.pass(slow), w.pass(slow)]);
    expect(calls).toBe(1);
  });
  it("reads consent when it goes", async () => {
    const w = await world();
    await w.released();
    w.gone.add("ben-2");
    await w.pass();
    expect(w.m.log[0]!.audience).toEqual(["ana-1"]);
  });
  it("does not go when the release was withdrawn", async () => {
    const w = await world();
    const id = await w.released();
    const a = await w.action(id);
    const by = a.allowedBy as { release: string };
    w.clock.advance(60_000);
    expect(await w.queue.withdraw({ session: w.owner, client: CLIENT,
      release: by.release, action: id })).toMatchObject({ ok: true });
    await w.pass();
    expect(w.m.log).toHaveLength(0);
  });
  const ends = async (w: Awaited<ReturnType<typeof world>>, id: string,
    why: RegExp) => {
    expect((await w.action(id)).state).toBe("failed");
    expect(w.m.log).toHaveLength(0);
    const [e] = await w.waiting(w.owner);
    expect(e).toMatchObject({ canAct: false, why: { code: "not-sent" } });
    expect((e as unknown as { why: { message: string } }).why.message)
      .toMatch(why);
    expect(await w.told("operator")).toBe(1);
  };
  it("does not go after its time, and tells both once", async () => {
    const w = await world();
    const id = await w.released();
    w.clock.advance(8 * 24 * 3_600_000);
    await w.pass();
    await w.pass();
    await ends(w, id, /time/);
    expect(await w.told("owner")).toBe(1);
  });
  it("ends so with the part off, refused, or nobody consenting",
    async () => {
      for (const [sender, consent, why] of [
        [{ send: async () => marketingRefuse("not-connected", "off") },
          true, /not connected/],
        [{ send: async () => marketingRefuse("send-refused", "bad list") },
          true, /bad list/],
        [undefined, false, /consent/]] as const) {
        const w = await world();
        const id = await w.released();
        if (!consent) { w.gone.add("ana-1"); w.gone.add("ben-2"); }
        await w.pass(sender ?? w.m);
        await w.pass(sender ?? w.m);
        await ends(w, id, why);
      }
    });
  it("never sends twice when the outcome is unknown", async () => {
    const w = await world();
    const id = await w.released();
    let first = true;
    const lost = { send: async (c: string, i: never) => {
      const got = await w.m.send(c, i);
      if (first) { first = false; throw new Error("timed out"); }
      return got;
    } };
    await w.pass(lost);
    expect((await w.action(id)).state).toBe("held");
    w.clock.advance(10 * 60_000);
    await w.pass(lost);
    expect(w.m.log).toHaveLength(1);
    expect((await w.action(id)).state).toBe("done");
  });
});
