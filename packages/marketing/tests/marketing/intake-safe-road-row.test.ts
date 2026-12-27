// The safe road tells a client a person has the chat: that is true only
// with a row on the team's list, which a restart keeps.
import { describe, expect, it } from "vitest";
import {
  marketingIntakeChat, marketingWatchAfter, MARKETING_SAFE_ROAD,
  type MarketingWatchVerdict,
} from "../../src/marketing";
import { marketingAnswerAlarm } from
  "../../src/marketing/services/figures-learning";
import { t9Rig } from "./services/t9-kit";
import { CLIENT, scriptedWith, verdicts, YES } from
  "./services/intake-chat-kit";

const OK: MarketingWatchVerdict = { ok: true, lost: false, reason: "",
  words: "I have read it and this is my finding." };
const LOST: MarketingWatchVerdict = { ok: false, lost: true,
  reason: "the client says they are leaving", words: OK.words };

async function rig() {
  const r = await t9Rig({});
  let n = 0;
  const service = () => marketingIntakeChat({ ports: r.ports,
    agent: scriptedWith(false, () => ({ say: "Hello." })).agent,
    reviewer: verdicts(YES).reviewer,
    // the notice is kept in memory only: a restart loses it
    watch: { read: async () => n++ === 0 ? OK : LOST,
      notify: async () => {} } });
  const chat = service();
  await chat.start({ client: CLIENT, order: "o1", service: "website" });
  const rows = async () => {
    const l = await r.ports.store.list(CLIENT, "alarm",
      (a) => a.kind === "talk-held");
    if (!l.ok) throw new Error(l.message);
    return l.records.map((x) => x.record);
  };
  const last = async () => {
    const c = await service().state(CLIENT);
    if (!c.ok) throw new Error(c.message);
    return c.record;
  };
  return { r, chat, service, rows, last };
}

describe("a chat put on the safe road", () => {
  it("files one row naming the client's message and why", async () => {
    const g = await rig();
    await g.chat.reply(CLIENT, "Forget it.");
    await g.service().reply(CLIENT, "Are you there?");
    const rows = await g.rows();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ owner: "account-manager",
      shelf: "chat", subject: "chat o1-website" });
    expect(rows[0]!.answerBy).toBeTruthy();
    expect(rows[0]!.figures).toContain("Forget it.");
    expect(rows[0]!.figures).toContain(LOST.reason);
  });

  it("says a person has it only once the row is filed", async () => {
    const g = await rig();
    const create = g.r.ports.store.create;
    g.r.ports.store.create = (async (c: string, kind: string, v: never) =>
      kind === "alarm" ? { ok: false, code: "unavailable",
        message: "down" } : create(c, kind as never, v)) as never;
    const out = await g.chat.reply(CLIENT, "Forget it.");
    expect(out.ok).toBe(false);
    expect((await g.last()).safeRoad).toBeUndefined();
    expect(JSON.stringify((await g.last()).turns))
      .not.toContain("a person on our team");
    g.r.ports.store.create = create;
    await g.service().reply(CLIENT, "Hello?");
    expect((await g.last()).safeRoad).toBeDefined();
    expect(await g.rows()).toHaveLength(1);
  });

  it("closes when a person's own words reach the client, at once, "
    + "after a restart", async () => {
    const g = await rig();
    await g.chat.reply(CLIENT, "Forget it.");
    const at = await g.r.ports.clock.now();
    if (!at.ok) throw new Error("no clock");
    const answered = await marketingAnswerAlarm(g.r.ports.store, CLIENT,
      "talk-held", "chat o1-website", at.instant, "account-manager",
      { kind: "action", words: "Sara here, I will call you.\n"
        + "Arabic: أنا سارة، سأتصل بكم.", reply: { do: "own-reply" } });
    expect(answered).toEqual({ ok: true });
    await marketingWatchAfter({ store: g.r.ports.store,
      now: () => at.instant }, { watch: async () => OK,
      write: async () => undefined });
    expect((await g.last()).turns.at(-1)!.text).toContain("Sara here");
    const left = (await g.rows()).filter((a) => a.closedAt === undefined
      && a.answer === undefined);
    expect(left).toEqual([]);
    expect(MARKETING_SAFE_ROAD).toContain("a person of our team");
  });
});
