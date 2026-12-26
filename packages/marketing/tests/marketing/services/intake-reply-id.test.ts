// A reply carries the client messages it answers, and the store takes a
// reply to the same ones once, however the turn is run again.
import { describe, expect, it } from "vitest";
import { marketingIntakeChat } from "../../../src/marketing";
import { scripted, verdicts } from "./intake-chat-kit";
import { t9Rig } from "./t9-kit";

const KEY = "demo-bakery/website";
const M1 = "demo/website/m1";
const M2 = "demo/website/m2";

async function world() {
  const r = await t9Rig();
  const s = scripted(() => ({ say: "We open at nine.", floor: [],
    ready: false }));
  const at: { ids: string[] | undefined } = { ids: undefined };
  const chat = () => marketingIntakeChat({ ports: r.ports,
    agent: s.agent, reviewer: verdicts().reviewer,
    answers: () => at.ids });
  await chat().start({ client: "demo-bakery", order: "j1",
    service: "website" });
  const turns = async () => {
    const got = await chat().state(KEY);
    return got.ok ? got.record.turns : [];
  };
  const answering = async (id: string) => (await turns())
    .filter((t) => t.answers?.includes(id)).map((t) => t.text);
  return { r, at, chat, turns, answering };
}

describe("one reply for one set of messages", () => {
  it("is stored once, however often the turn is run", async () => {
    const w = await world();
    w.at.ids = [M1];
    await w.chat().reply(KEY, "When do you open?");
    await w.chat().resume(KEY);
    expect(await w.answering(M1)).toEqual(["We open at nine."]);
    w.at.ids = [M2];
    await w.chat().resume(KEY);
    expect(await w.answering(M2)).toEqual(["We open at nine."]);
  });

  it("two processes at once store one reply", async () => {
    const w = await world();
    await w.chat().reply(KEY, "When do you open?");
    w.at.ids = [M1];
    await Promise.all([w.chat().resume(KEY), w.chat().resume(KEY)]);
    expect(await w.answering(M1)).toEqual(["We open at nine."]);
  });

  it("an older record, with no ids, still opens", async () => {
    const w = await world();
    await w.chat().reply(KEY, "When do you open?");
    const old = await w.turns();
    expect(old.some((t) => t.answers)).toBe(false);
    w.at.ids = [M1];
    await w.chat().resume(KEY);
    expect((await w.turns()).length).toBe(old.length + 1);
  });
});
