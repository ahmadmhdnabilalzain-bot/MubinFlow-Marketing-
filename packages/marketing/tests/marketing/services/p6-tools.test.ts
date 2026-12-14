// The tools of the newer parts, walked with scripted parts: who may
// call, what they refuse, that each acts once, and that the release
// rules bind them.
import { describe, expect, it } from "vitest";
import {
  marketingBrandKitScripted, marketingMessagesScripted, marketingOk,
  marketingRefuse, marketingToolHost, type MarketingToolParts,
} from "../../../src/marketing";
import { fx, uid } from "../kit";
import { CLIENT, said, storeDoc } from "./m2a-kit";
import { ask, t9Rig } from "./t9-kit";
import { standing } from "./worker-kit";

const SIGNER: Record<string, string> = { "brand-guidelines":
  "account-manager", "community-rules": "account-manager",
  "paid-media-plan": "performance-lead",
  "email-campaign": "performance-lead",
  "content-calendar": "account-manager" };
const signed = (artifact: string) => ({ signOff: {
  by: SIGNER[artifact]!, date: "2026-12-06" } });
const consents: Record<string, { withdrawnAt?: string } | undefined> = {
  "ana-1": {}, "ben-2": { withdrawnAt: "2026-12-01T09:00:00.000Z" },
};
const people = {
  customer: async () => marketingRefuse("not-found", "x"),
  saveCustomer: async () => marketingOk({}),
  saveConsent: async () => marketingOk({}),
  consent: async (client: string, id: string, kind: string) => {
    const c = consents[id];
    return c === undefined ? marketingRefuse("not-found", "none")
      : marketingOk({ consent: { client, customer: id, consent: kind,
        givenAt: "2026-11-01T09:00:00.000Z", how: "form", ...c } });
  },
} as never;

async function rig(artifact: string, agent: string, o: {
  parts?: MarketingToolParts; people?: boolean; replies?: boolean;
  standing?: object } = {}) {
  const r = await t9Rig();
  await storeDoc(r, artifact, 1, "signed-off", signed(artifact));
  if (o.replies) {
    const g = await r.ports.store.get(CLIENT, "settings", CLIENT);
    if (!g.ok) throw new Error(g.message);
    await r.ports.store.replace(CLIENT, "settings", { ...g.record,
      replies: "agents" }, g.version);
    await r.ports.store.create(CLIENT, "conversation", fx("conversation",
      CLIENT, { id: uid(70), platform: "instagram", messages: [{
        id: uid(71), direction: "in", wordsData: "Lovely bread, thanks",
        at: "2026-12-06T08:00:00.000Z" }] }));
  }
  if (o.standing) {
    const sw = await r.ports.store.get(CLIENT, "switch", CLIENT);
    if (!sw.ok) throw new Error(sw.message);
    const up = await r.ports.store.replace(CLIENT, "switch", { ...sw.record,
      review: "off", planApproved: true, level: 2 }, sw.version);
    if (!up.ok) throw new Error(up.message);
    const w = await r.ports.store.create(CLIENT, "standing-release",
      o.standing as never);
    if (!w.ok) throw new Error(w.message);
  }
  const { task, step } = await r.run(agent, artifact);
  const ports = o.people ? { ...r.ports, people } : r.ports;
  const tools = marketingToolHost(ports, r.flagger,
    { ...(o.parts ? { parts: o.parts } : {}) });
  return { r, host: tools.forRun({ client: CLIENT, agent: agent as never,
    task, step }) };
}
const KEY = "key-0000001";
const kit = (over = {}) => ({ client: CLIENT, key: KEY,
  decision: { artifact: "brand-guidelines", version: 1 },
  identity: { name: "Demo Bakery" }, ...over });

describe("brand_kit", () => {
  it("builds once for a key, through the part", async () => {
    const part = marketingBrandKitScripted();
    const { host } = await rig("brand-guidelines", "graphic-designer",
      { parts: { brandKit: part } });
    const a = ask(await host.call("brand_kit", kit()));
    expect(a.ok, a.message).toBe(true);
    expect(a.output.files.length).toBe(3);
    expect(a.output.replayed).toBe(false);
    const b = ask(await host.call("brand_kit", kit()));
    expect(b.output.replayed).toBe(true);
    expect(b.output.files).toEqual(a.output.files);
  });
  it("refuses other callers, other clients, and what is not signed",
    async () => {
      const { host } = await rig("brand-guidelines", "copywriter",
        { parts: { brandKit: marketingBrandKitScripted() } });
      expect(said(ask(await host.call("brand_kit", kit()))))
        .toMatch(/not-your-task/);
      const d = await rig("brand-guidelines", "graphic-designer");
      expect(said(ask(await d.host.call("brand_kit",
        kit({ client: "other-co" }))))).toMatch(/other-client/);
      const draft = await t9Rig();
      await storeDoc(draft, "brand-guidelines", 1, "draft");
      const run = await draft.run("graphic-designer", "brand-guidelines");
      expect(said(ask(await run.host.call("brand_kit", kit()))))
        .toMatch(/not-ready/);
    });
  it("says not connected with no part, and gives the package's "
    + "reasons as they are", async () => {
    const off = await rig("brand-guidelines", "graphic-designer");
    expect(said(ask(await off.host.call("brand_kit", kit()))))
      .toMatch(/not-connected/);
    const no = { build: async () => marketingRefuse("kit-refused",
      "contrast: ink on paper is 2.1, below 4.5") } as never;
    const { host } = await rig("brand-guidelines", "graphic-designer",
      { parts: { brandKit: no } });
    expect(said(ask(await host.call("brand_kit", kit()))))
      .toMatch(/kit-refused: contrast: ink on paper is 2.1/);
  });
});

const send = (over = {}) => ({ client: CLIENT, key: KEY,
  campaign: { artifact: "email-campaign", version: 1 }, channel: "email",
  audience: ["ana-1", "ben-2", "cy-3"], subject: "Eid hours",
  body: "We are open from 8 until late.", ...over });

describe("message_send", () => {
  it("is held for a person: a one-off send is not alone", async () => {
    const m = marketingMessagesScripted();
    const { host } = await rig("email-campaign", "crm-email-specialist",
      { parts: { messages: m }, people: true });
    const a = ask(await host.call("message_send", send()));
    expect(a.ok, a.message).toBe(true);
    expect([a.output.sent, a.output.state, a.output.waitsFor])
      .toEqual([false, "held", "a-person"]);
    expect(m.log.length).toBe(0);
  });
  it("shape: whatsapp needs a template, email a subject", async () => {
    const { host } = await rig("email-campaign", "crm-email-specialist",
      { people: true });
    expect(said(ask(await host.call("message_send",
      send({ channel: "whatsapp" })))).length).toBeGreaterThan(0);
    const w = ask(await host.call("message_send",
      send({ channel: "whatsapp", subject: undefined })));
    expect(w.ok).toBe(false);
    expect(said(ask(await host.call("message_send",
      send({ subject: undefined }))))).toMatch(/subject/);
  });
  it("refuses other roles and a plan that is not signed", async () => {
    const o = await rig("email-campaign", "ppc-specialist",
      { people: true });
    expect(said(ask(await o.host.call("message_send", send()))))
      .toMatch(/not-your-task/);
    const r = await t9Rig();
    await storeDoc(r, "email-campaign", 1, "in-review");
    const run = await r.run("crm-email-specialist", "email-campaign");
    expect(said(ask(await run.host.call("message_send", send()))))
      .toMatch(/not-ready/);
  });
});

describe("message_send: inside an approved flow", () => {
  const flow = () => standing("approved-message-flow", CLIENT, { level: 1,
    limits: undefined, states: { audience: "email-campaign-1",
      trigger: "x", hours: "x", "frequency cap": "x", "stop rules": "x" } });
  async function ready(m = marketingMessagesScripted()) {
    const x = await rig("email-campaign", "crm-email-specialist",
      { parts: { messages: m }, people: true, standing: flow() });
    return { ...x, m };
  }
  const go = (over = {}) => send({ flow: true, standingRelease: "rec-1",
    ...over });
  it("writes only to those who consented, once for a key", async () => {
    const { host, m } = await ready();
    const a = ask(await host.call("message_send", go()));
    expect(a.ok, a.message).toBe(true);
    expect(a.output.why).toBeUndefined();
    expect([a.output.sent, a.output.count]).toEqual([true, 1]);
    expect(a.output.excluded).toEqual({ noConsent: 1, withdrawn: 1 });
    expect(m.log[0]!.audience).toEqual(["ana-1"]);
    const b = ask(await host.call("message_send", go()));
    expect(b.output.replayed).toBe(true);
    expect(m.log.length).toBe(1);
  });
  it("refuses a send where no one consented, and names the part "
    + "when people are off", async () => {
    const { host, m } = await ready();
    const none = ask(await host.call("message_send",
      go({ audience: ["ben-2", "cy-3"] })));
    expect(said(none)).toMatch(/no-consent/);
    expect(m.log.length).toBe(0);
    const off = await rig("email-campaign", "crm-email-specialist",
      { parts: { messages: marketingMessagesScripted() },
        standing: flow() });
    expect(said(ask(await off.host.call("message_send", go()))))
      .toMatch(/not-connected/);
  });
  it("names the sender as not connected when none is given", async () => {
    const x = await rig("email-campaign", "crm-email-specialist",
      { people: true, standing: flow() });
    expect(said(ask(await x.host.call("message_send", go()))))
      .toMatch(/not-connected/);
  });
});

const reply = (over = {}) => ({ client: CLIENT, conversation: uid(70),
  rules: { artifact: "community-rules", version: 1 }, words: "Thank you!",
  replyClass: "praise", ...over });
const RULES = standing("reply-rules", CLIENT, { level: 1,
  limits: undefined, states: {
  "reply classes": "praise", "moderation classes": "praise",
  platforms: "instagram", limits: "none" } });

describe("reply_send and comment_moderate", () => {
  const mk = (agent = "community-manager") => rig("community-rules", agent,
    { replies: true, standing: RULES });
  it("judges a listed class as the one that may stand alone; the "
    + "flagger still holds words no one classified", async () => {
      const { r, host } = await mk();
      const a = ask(await host.call("reply_send", reply({
        standingRelease: "rec-1" })));
      expect(a.ok, a.message).toBe(true);
      expect([a.output.tool, a.output.inListedClass, a.output.state,
        a.output.flags]).toEqual(["reply_send", true, "held",
        ["reply-to-complaint-or-regulated-question"]]);
      const act = await r.ports.store.get(CLIENT, "action", a.output.action);
      expect(act.ok && act.record.classId)
        .toBe("send-reply-in-listed-classes");
      const again = ask(await host.call("reply_send", reply({
        standingRelease: "rec-1" })));
      expect([again.output.action, again.output.replay])
        .toEqual([a.output.action, true]);
    });
  it("holds a class the rules do not list for a person", async () => {
    const { r, host } = await mk();
    const a = ask(await host.call("reply_send", reply({
      replyClass: "refund-demand" })));
    expect(a.ok, a.message).toBe(true);
    expect([a.output.inListedClass, a.output.state, a.output.waitsFor])
      .toEqual([false, "held", "a-person"]);
    const act = await r.ports.store.get(CLIENT, "action", a.output.action);
    expect(act.ok && act.record.classId)
      .toBe("send-reply-outside-listed-classes");
  });
  it("hides a comment in a listed class, once", async () => {
    const { host } = await mk();
    const m = { client: CLIENT, conversation: uid(70), message: uid(71),
      rules: { artifact: "community-rules", version: 1 }, how: "hide",
      replyClass: "praise", standingRelease: "rec-1" };
    const a = ask(await host.call("comment_moderate", m));
    expect(a.ok, a.message).toBe(true);
    expect([a.output.tool, a.output.state]).toEqual(["comment_moderate",
      "stored"]);
    expect(ask(await host.call("comment_moderate", m)).output.replay)
      .toBe(true);
  });
  it("refuses other roles, other clients, and while the client "
    + "handles replies", async () => {
    const o = await mk("account-manager");
    expect(said(ask(await o.host.call("reply_send", reply()))))
      .toMatch(/not-your-task/);
    const { host } = await mk();
    expect(said(ask(await host.call("reply_send",
      reply({ client: "other-co" }))))).toMatch(/other-client/);
    const c = await rig("community-rules", "community-manager",
      { standing: RULES });
    await c.r.ports.store.create(CLIENT, "conversation", fx("conversation",
      CLIENT, { id: uid(70), platform: "instagram" }));
    const a = ask(await c.host.call("reply_send", reply({
      standingRelease: "rec-1" })));
    expect(said(a)).toMatch(/replies-not-agents|client handles/);
  });
});

describe("ad_build", () => {
  const build = (over = {}) => ({ client: CLIENT, total: "400.00",
    plan: { artifact: "paid-media-plan", version: 1 }, act: "build",
    spec: uid(77), ...over });
  const mk = async (agent = "ppc-specialist") => {
    const x = await rig("paid-media-plan", agent);
    await x.r.ports.store.create(CLIENT, "campaign-spec",
      fx("campaign-spec", CLIENT, { id: uid(77) }));
    return x;
  };
  it("builds paused through the release rules, once", async () => {
    const { r, host } = await mk();
    const a = ask(await host.call("ad_build", build()));
    expect(a.ok, a.message).toBe(true);
    expect([a.output.tool, a.output.paused]).toEqual(["ad_build", true]);
    const act = await r.ports.store.get(CLIENT, "action", a.output.action);
    expect(act.ok && [act.record.classId, act.record.payload.type])
      .toEqual(["build-campaign-paused", "campaign"]);
    const b = ask(await host.call("ad_build", build()));
    expect([b.output.action, b.output.replay]).toEqual([a.output.action,
      true]);
  });
  it("asks for a person before switching on: it spends", async () => {
    const { r, host } = await mk();
    await r.ports.store.create(CLIENT, "platform-campaign",
      fx("platform-campaign", CLIENT, { id: uid(78) }));
    const a = ask(await host.call("ad_build", { client: CLIENT,
      plan: { artifact: "paid-media-plan", version: 1 },
      act: "switch-on", campaign: uid(78), total: "400.00" }));
    expect(a.ok, a.message).toBe(true);
    expect([a.output.paused, a.output.state, a.output.waitsFor])
      .toEqual([false, "held", "a-person"]);
    const act = await r.ports.store.get(CLIENT, "action", a.output.action);
    expect(act.ok && [act.record.classId, act.record.amount])
      .toEqual(["launch-or-unpause-campaign", "400.00"]);
  });
  it("refuses other roles and a shape that mixes the acts", async () => {
    const o = await mk("social-media-manager");
    expect(said(ask(await o.host.call("ad_build", build()))))
      .toMatch(/not-your-task/);
    const { host } = await mk();
    expect(ask(await host.call("ad_build", build({ campaign: uid(78) })))
      .ok).toBe(false);
    expect(ask(await host.call("ad_build", build({ spec: undefined })))
      .ok).toBe(false);
  });
});

describe("hour_to_post", () => {
  it("answers with the pack's default and says so, for the manager",
    async () => {
      const { host } = await rig("content-calendar",
        "social-media-manager");
      const a = ask(await host.call("hour_to_post", { client: CLIENT,
        platform: "instagram" }));
      expect(a.ok, a.message).toBe(true);
      expect([a.output.route, a.output.hours])
        .toEqual(["pack-default", [12, 19]]);
      expect(a.output.rests).toMatch(/starting hypothesis/);
    });
  it("refuses other roles", async () => {
    const { host } = await rig("content-calendar", "copywriter");
    expect(said(ask(await host.call("hour_to_post", { client: CLIENT,
      platform: "instagram" })))).toMatch(/not-your-task/);
  });
});
