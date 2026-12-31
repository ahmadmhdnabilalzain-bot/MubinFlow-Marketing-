// The tools of the newer parts, walked with scripted parts: who may
// call, what they refuse, that each acts once, and that the release
// rules bind them.
import { describe, expect, it } from "vitest";
import {
  marketingBrandKitScripted, marketingOk,
  marketingRefuse, type MarketingToolParts,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import { fx, uid } from "../kit";
import { CLIENT, said, storeDoc } from "./m2a-kit";
import { ask, t9Rig } from "./t9-kit";
import { standing } from "./worker-kit";
import { paidOrder } from "./paid-kit";

const SIGNER: Record<string, string> = { "brand-guidelines":
  "account-manager", "community-rules": "account-manager",
  "paid-media-plan": "performance-lead",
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

const reply = (over = {}) => ({ client: CLIENT, conversation: uid(70),
  rules: { artifact: "community-rules", version: 1 }, words: "Thank you!",
  replyClass: "praise", ...over });
const RULES = standing("reply-rules", CLIENT, { level: 1,
  limits: undefined, states: {
  "reply classes": "praise", "moderation classes": "praise",
  platforms: "instagram", limits: "none" } });

describe("reply_send and comment_moderate", () => {
  const mk = (agent = "social-media-manager") => rig("community-rules", agent,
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
  // the level and the released rules never send by themselves: only the
  // client's standing yes does, and only while it stands
  const hide = (standingRelease?: string) => ({ client: CLIENT,
    conversation: uid(70), message: uid(71), how: "hide",
    rules: { artifact: "community-rules", version: 1 },
    replyClass: "praise",
    ...(standingRelease ? { standingRelease } : {}) });
  it("sends nothing by itself with no yes of the client", async () => {
    const { host } = await rig("community-rules", "social-media-manager",
      { replies: true });
    const a = ask(await host.call("comment_moderate", hide()));
    expect([a.output?.state, a.output?.waitsFor])
      .toEqual(["held", "a-person"]);
  });
  it("stops at once when the yes is withdrawn", async () => {
    const { r, host } = await mk();
    const held: any = await r.ports.store.get(CLIENT, "standing-release",
      "rec-1");
    await r.ports.store.replace(CLIENT, "standing-release",
      { ...held.record, status: "ended" }, held.version);
    const a = ask(await host.call("comment_moderate", hide("rec-1")));
    expect(a.ok ? a.output.state : "refused").not.toBe("stored");
  });
  it("refuses other roles, other clients, and while the client "
    + "handles replies", async () => {
    const o = await mk("account-manager");
    expect(said(ask(await o.host.call("reply_send", reply()))))
      .toMatch(/not-your-task/);
    const { host } = await mk();
    expect(said(ask(await host.call("reply_send",
      reply({ client: "other-co" }))))).toMatch(/other-client/);
    const c = await rig("community-rules", "social-media-manager",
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
  const mk = async (agent = "ppc-specialist", adAed = 1000) => {
    const x = await rig("paid-media-plan", agent);
    if (adAed) {
      await paidOrder({ client: CLIENT, host: x.r } as never,
        { service: "paid-social", id: "ads-order", adAed });
    }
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
  it("files nothing without the client's own yes, or above it",
    async () => {
      const none = await mk("ppc-specialist", 0);
      expect(said(ask(await none.host.call("ad_build", build()))))
        .toMatch(/no-client-budget-yes/);
      const low = await mk("ppc-specialist", 300);
      expect(said(ask(await low.host.call("ad_build", build()))))
        .toMatch(/over-client-budget/);
      for (const x of [none, low]) {
        const l = await x.r.ports.store.list(CLIENT, "action");
        expect(l.ok && l.records.filter((a) =>
          a.record.payload.type === "campaign")).toEqual([]);
      }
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
