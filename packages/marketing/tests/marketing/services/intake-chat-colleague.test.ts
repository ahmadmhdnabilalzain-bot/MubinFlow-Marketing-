// LEDGER 5dp: the client's chat agent asks a colleague while the chat
// runs, confirms or refuses the answer, and signs nothing before that.
// The client never waits. Replies are scripted; the talk is real.
import { describe, expect, it } from "vitest";
import {
  marketingFreeTalkTurn, type MarketingIntakeAgentTurn,
} from "../../../src/marketing";
import { MARKETING_COLLEAGUE_OPEN }
  from "../../../src/marketing/services/intake-chat-colleague";
import {
  BRAND_NONE, BRIEF, chatRig, CLIENT, GUARD, NEW_FLOOR, READBACK,
  type Script,
} from "./intake-chat-kit";
import { answer, talkOf } from "./talk-kit";

const WHO = "marketing-strategist";
const Q = "Can one landing page carry both offers?";
const say = (more: Partial<MarketingIntakeAgentTurn> = {}): Script =>
  () => ({ say: "Noted. What else should I know?", ...more });
const asks = say({ say: "I am checking that with my colleague.",
  colleague: { seat: WHO, question: Q, points: ["cakes", "classes"] } });
const theirs: Script = (i) => say({ talk: { id: i.colleagues![0]!.id,
  confirm: true, why: "That settles it, thank you." } })(i);
const no: Script = (i) => say({ talk: { id: i.colleagues![0]!.id,
  confirm: false, why: "It does not say which offer leads." } })(i);

async function open(...steps: Script[]) {
  const g = await chatRig(steps);
  await g.chat.start({ client: CLIENT, order: "o1", service: "website" });
  const tell = async (w: string) => {
    const out = await g.chat.reply(CLIENT, w);
    expect(out.ok, "message" in out ? out.message : "").toBe(true);
  };
  const talks = async () => {
    const l = await g.r.ports.store.list(CLIENT, "consult");
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  return { ...g, tell, talks };
}

describe("the chat agent asks a colleague", () => {
  it("opens it, goes on, reads the answer and confirms", async () => {
    const g = await open(say(), asks, say(), theirs);
    await g.tell("We sell cakes and classes.");
    const [t] = await g.talks();
    expect(t).toMatchObject({ asker: "client-onboarding", to: WHO,
      state: "open", order: "o1" });
    expect(t!.question).toContain("classes");
    const task = await g.r.ports.store.get(CLIENT, "task", t!.consultTask);
    expect(task.ok && task.record).toMatchObject({ agent: WHO,
      step: "loop-talk-turn", state: "queued" });
    expect(await marketingFreeTalkTurn(g.r.ports.store, CLIENT,
      t!.consultTask)).toBe(true);
    // the client keeps typing before any answer
    await g.tell("Also, we open on Friday.");
    expect(g.seen.at(-1)!.colleagues).toEqual([expect.objectContaining(
      { confirmed: false, yours: false })]);
    await answer(g.r as never, t!.id, WHO, "Yes: cakes first.");
    await g.tell("Anything else?");
    expect(g.seen.at(-1)!.colleagues![0]).toMatchObject(
      { answer: "Yes: cakes first.", yours: true });
    expect((await talkOf(g.r as never, t!.id)).state).toBe("confirmed");
  });

  it("refuses until the manager rules, then confirms it", async () => {
    let refusals = 0;
    let ruled = false;
    const either: Script = (i) => {
      if (!i.colleagues?.[0]?.yours) return say()(i);
      if (ruled) return theirs(i);
      refusals += 1;
      return no(i);
    };
    const g = await open(say(), asks, either);
    await g.tell("We sell cakes and classes.");
    const id = (await g.talks())[0]!.id;
    for (let n = 0; n < 6 && !(await talkOf(g.r as never, id)).ruler; n++) {
      await answer(g.r as never, id, WHO, `It can, way ${n}.`);
      await g.tell(`And point ${n}.`);
    }
    const up = await talkOf(g.r as never, id);
    expect(up.ruler).toBeDefined();
    expect(refusals).toBeGreaterThan(1);
    ruled = true;
    await answer(g.r as never, id, up.ruler!, "Cakes lead the page.");
    await g.tell("Fine.");
    const t = await talkOf(g.r as never, id);
    expect(t.turns.some((x) => x.kind === "confirm"
      && x.by === "client-onboarding")).toBe(true);
  });

  it("holds the sign-off while the talk is open", async () => {
    const whole = { say: READBACK, floor: NEW_FLOOR, brief: BRIEF,
      ...GUARD, brandSource: BRAND_NONE, noLogo: true, ready: true };
    const ready = say({ ...whole, colleague: { seat: WHO, question: Q } });
    const then: Script = (i) => ({ ...whole, talk: { id:
      i.colleagues![0]!.id, confirm: true, why: "Settled, thank you." } });
    const g = await open(say(), ready, then);
    await g.tell("We sell cakes.");
    expect(await g.chat.confirm(CLIENT, "yes")).toMatchObject({
      ok: false, message: MARKETING_COLLEAGUE_OPEN });
    const id = (await g.talks()).find((t) => t.asker
      === "client-onboarding")!.id;
    await answer(g.r as never, id, WHO, "Yes.");
    await g.tell("Is that settled?");
    const out = await g.chat.confirm(CLIENT, "yes");
    expect(out.ok, "message" in out ? out.message : "").toBe(true);
  });

  it("asks nobody who is not on the roster", async () => {
    const g = await open(say(), say({ colleague: { seat: "nobody",
      question: Q } }), say());
    await g.tell("We sell cakes.");
    expect(await g.talks()).toEqual([]);
    expect(g.seen.at(-1)!.notice).toContain("no colleague is called");
  });
});
