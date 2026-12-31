// A figures price table too old to read with: the agent is told it has
// not read the figures and asks the client for them, and the Operations
// Manager gets an alarm naming the table and its date. Stand-ins only.
import { describe, expect, it } from "vitest";
import {
  marketingBrowser,
} from "../../../src/marketing/services/intake-chat-browse";
import {
  marketingTurnFault,
} from "../../../src/marketing/services/intake-chat-web";
import { marketingSurveyFigures }
  from "../../../src/marketing/services/survey-figures";
import { marketingToolPublic }
  from "../../../src/marketing/services/toolhost-public";
import { marketingTalkHold }
  from "../../../src/marketing/services/talks";
import { marketingAlarmUp }
  from "../../../src/marketing/services/talks-alarm";
import { t9Rig } from "./t9-kit";

const C = "demo-bakery";
const INSTA = "https://www.instagram.com/dunebakery";
const WHY = "price-stale: the instagram price table was read on "
  + "2026-12-10: too old for this day";

async function rig() {
  const r = await t9Rig({});
  const no = async () => ({ ok: false as const,
    code: "provider-error" as const, message: WHY });
  const ports = { ...r.ports,
    publicFigures: { can: async () => true, account: no, posts: no },
    site: { ...r.ports.site, read: async () => ({ ok: true as const,
      reads: [{ address: INSTA, refused: "asked for a sign-in" }] }) } };
  return { ports: ports as typeof r.ports,
    b: marketingBrowser({ ports: ports as typeof r.ports, client: C,
      order: "o1", given: ["instagram.com/dunebakery"] }) };
}

const alarms = async (ports: Awaited<ReturnType<typeof rig>>["ports"]) => {
  const a = await ports.store.list(C, "alarm");
  const t = await ports.store.list(C, "consult");
  return { alarms: a.ok ? a.records.map((x) => x.record) : [],
    talks: t.ok ? t.records.map((x) => x.record) : [] };
};

describe("a price table too old to read with", () => {
  it("tells the agent it read nothing and to ask the client",
    async () => {
      const { b, ports } = await rig();
      const a = await b.open(INSTA);
      expect(a.text).toContain("price-stale");
      expect(a.text).toContain("never say or imply you checked them");
      expect(a.text).toContain("ask the client");
      const fault = await marketingTurnFault({ ports } as never,
        { client: C, order: "o1" } as never,
        { say: "I checked your Instagram.", checked: [INSTA] });
      expect(fault).toContain("which was not read");
    });

  it("alarms the Operations Manager once, naming table and date",
    async () => {
      const { b, ports } = await rig();
      await b.open(INSTA);
      await marketingSurveyFigures(ports, C, "instagram", "dunebakery",
        "2026-12-07T09:00:00.000Z");
      const got = await alarms(ports);
      expect(got.alarms).toHaveLength(1);
      expect(got.alarms[0]).toMatchObject({ kind: "price-stale",
        escalatedTo: "operations-manager" });
      expect(got.alarms[0]!.figures).toContain("instagram price table");
      expect(got.alarms[0]!.figures).toContain("2026-12-10");
      expect(got.alarms[0]!.clientWords).not.toMatch(/price|table/i);
      expect(got.talks).toHaveLength(1);
      expect(got.talks[0]).toMatchObject({ channel: "escalation" });
      expect(JSON.stringify(got.talks[0])).toContain("operations-manager");
    });

  it("holds no delivery or closing, unlike any other alarm", async () => {
    const { b, ports } = await rig();
    await b.open(INSTA);
    expect((await alarms(ports)).talks).toHaveLength(1);
    expect(await marketingTalkHold(ports.store, C)).toBeNull();
    expect(await marketingTalkHold(ports.store, C, undefined, "o1"))
      .toBeNull();
    await marketingAlarmUp(ports.store, { client: C, kind: "post-behind",
      subject: "p1", figures: "low", answerBy: "2026-12-08T09:00:00.000Z",
      raisedAt: "2026-12-07T09:00:00.000Z", clientWords: "Low.",
      owner: "account-manager" }, "2026-12-07T09:00:00.000Z");
    expect(await marketingTalkHold(ports.store, C)).toContain("1 talk(s)");
  });

  it("does the same for the team's figures tool", async () => {
    const { ports } = await rig();
    const got = await marketingToolPublic({ ports, run: { client: C,
      agent: "marketing-analyst", task: { period: "2026-12" } } } as never,
    { client: C, what: "account", platform: "instagram",
      handle: "dunebakery" });
    expect(JSON.stringify(got)).toContain("never say or imply");
    expect((await alarms(ports)).alarms).toHaveLength(1);
  });

  it("raises nothing for any other refusal", async () => {
    const { ports } = await rig();
    const other = { ...ports, publicFigures: { ...ports.publicFigures,
      account: async () => ({ ok: false as const,
        code: "provider-error" as const, message: "HTTP 500" }) } };
    await marketingSurveyFigures(other as never, C, "instagram",
      "dunebakery", "2026-12-07T09:00:00.000Z");
    expect((await alarms(ports)).alarms).toHaveLength(0);
  });
});
