// A silent seat in the combo chat is no answer: the client's words stay,
// the team has one row at the third silence (at once for a refused key),
// and the answer closes it.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "../../src/marketing";
import {
  marketingComboChat, type ComboAgentTurn, type ComboChatState,
  type ComboRecord, type ComboRecords,
} from "../../src/marketing/services/combo-chat";
import { accountFault, noAnswer }
  from "../../../../tools/lib/seat-silence.mjs";

const C = "demo-bakery", ID = "combo-1";
const AT = "2026-12-20T09:00:00.000Z";

async function rig(answers: (ComboAgentTurn | Error)[]) {
  const all = new Map<string, string>();
  const records: ComboRecords = {
    get: async <T>(c: string, k: string) => {
      const v = all.get(`${c}|${k}`);
      return v === undefined ? undefined : JSON.parse(v) as T;
    },
    put: async (c, k, v) => { all.set(`${c}|${k}`, JSON.stringify(v)); } };
  const combo: ComboRecord = { id: ID, client: C, orders: { logo: "o-l" },
    changes: [], openedAt: AT };
  await records.put("combo-order", `${C}/${ID}`, combo);
  const store = marketingMemoryStore();
  let n = 0;
  const chat = marketingComboChat({ records,
    ports: { store, clock: { now: async () => ({ ok: true as const,
      instant: AT }) } } as never,
    agent: async () => {
      const x = answers[n++]!;
      if (x instanceof Error) throw x;
      return x;
    } });
  const say = () => chat.reply(C, ID, "the first one",
    { kind: "client", id: "noor" }, { concepts: [],
      limits: { logo: 2, website: 2 } });
  const state = async () => (await records.get<ComboChatState>("combo-chat",
    `${C}/${ID}`))!;
  const rows = async () => {
    const r = await store.list(C, "alarm");
    return r.ok ? r.records.map((x) => x.record) : [];
  };
  return { say, state, rows };
}

const silent = () => noAnswer("the seat gave no answer");

describe("the combo chat's silent agent", () => {
  it("counts silences, keeps the words and files one row at three",
    async () => {
      const r = await rig([silent(), silent(), silent()]);
      expect(await r.say()).toMatchObject({ ok: false,
        code: "agent-silent" });
      await r.say();
      expect(await r.rows()).toHaveLength(0);
      await r.say();
      expect(await r.rows()).toHaveLength(1);
      const st = await r.state();
      expect(st.silences).toBe(3);
      expect(st.notice).toBeUndefined();
      expect(st.turns.some((t) => t.from === "client")).toBe(true);
    });
  it("files the row at once for a refused key", async () => {
    const r = await rig([accountFault("refused")]);
    expect(await r.say()).toMatchObject({ ok: false,
      code: "agent-account" });
    expect(await r.rows()).toHaveLength(1);
  });
  it("closes the row by the answer", async () => {
    const r = await rig([accountFault("refused"),
      { say: "Which one do you like?" }]);
    await r.say();
    expect((await r.say()).ok).toBe(true);
    expect((await r.state()).silences).toBeUndefined();
    expect(JSON.stringify(await r.rows())).toContain("answered");
  });
});
