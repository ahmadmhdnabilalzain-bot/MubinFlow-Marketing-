// The intake review and the attempt judge: each turn is what that agent
// said in its own call. Without its words the talk does not move.
import { describe, expect, it } from "vitest";
import {
  marketingIntakeAsked, marketingIntakeJudged,
} from "../../../src/marketing";
import { CLIENT, m2aRig } from "./m2a-kit";
import { ask, judge, make } from "./mk-kit";
import { ATTEMPT_MAKER, refusedAttempt, remake } from "./talk-n-probes";
import { moveOf, talkOf } from "./talk-kit";
import {
  BRAND_NONE, BRIEF, CLIENT as CHAT_CLIENT, GUARD, NEW_FLOOR, READBACK,
  heldRig, HELD,
} from "./intake-chat-kit";

const AT = "2026-12-26T09:00:00.000Z";
const at = { work: {}, client: CLIENT, order: "ord-1", at: AT };

async function refused() {
  const r = await m2aRig();
  const s = r.ports.store;
  await marketingIntakeJudged(s, { draft: "{}", ...at, enough: false,
    gaps: ["no audience"] });
  const talk = async () => {
    const all = await s.list(CLIENT, "consult");
    if (!all.ok) throw new Error(all.message);
    return all.records[0]!.record;
  };
  const texts = async () => (await talk()).turns!.map((x) => x.text);
  return { s, talk, texts };
}

describe("intake-review talk words", () => {
  it("files the onboarding agent's and the reviewer's words", async () => {
    const { s, talk, texts } = await refused();
    expect(await marketingIntakeAsked(s, { ...at,
      words: "I added who it is for." })).toEqual(
      { open: ["no audience"], silent: false });
    const j = await marketingIntakeJudged(s, { draft: "{}", ...at, enough: true,
      gaps: [], words: "The audience is clear now." });
    expect(j.enough).toBe(true);
    expect((await talk()).state).toBe("confirmed");
    expect(await texts()).toEqual(["no audience",
      "I added who it is for.", "The audience is clear now."]);
  });
  it("leaves the talk open when the maker said nothing", async () => {
    const { s, talk } = await refused();
    expect((await marketingIntakeAsked(s, at)).silent).toBe(true);
    expect((await talk()).state).toBe("open");
  });
  it("holds a pass the reviewer put no words to", async () => {
    const { s, talk } = await refused();
    await marketingIntakeAsked(s, { ...at, words: "I added it." });
    const j = await marketingIntakeJudged(s, { draft: "{}", ...at, enough: true,
      gaps: [] });
    expect(j.enough).toBe(false);
    expect((await talk()).state).toBe("answered");
    expect(j.held).toContain("account-manager");
  });
});

describe("attempt-judge talk words", () => {
  it("pays for no further attempt without the maker's words", async () => {
    const { r, id } = await refusedAttempt();
    const at = await moveOf(r as never, id, ATTEMPT_MAKER);
    const out = await at.host.call("media_make", make("still-one",
      "key-talk-9", { redo: { replaces: 1, why: "Cold light" } }));
    expect(JSON.stringify(out)).toContain("give `words`");
    expect((await talkOf(r as never, id)).state).toBe("open");
  });
  it("files both seats' words and no sentence of code", async () => {
    const { r, q, id } = await refusedAttempt();
    await remake(r, id);
    const bare = await q.call("media_make", judge("still-one", 2,
      "accept"));
    expect(JSON.stringify(bare)).toContain("give `words`");
    ask(await q.call("media_make", judge("still-one", 2, "accept",
      { words: "Warm enough to use." })));
    const t = await talkOf(r as never, id);
    expect(t.state).toBe("confirmed");
    expect(t.turns!.slice(1).filter((x) => x.kind !== "event")
      .map((x) => x.text)).toEqual(
      ["I warmed the light in the prompt.", "Warm enough to use."]);
  });
});

const CHAT = CHAT_CLIENT;
const OPEN = { client: CHAT, order: "o-1", service: "website" as const };
const ask2 = (say: string) => () => ({ say });
const fin = { say: `Shall I send this? ${READBACK}`, floor: NEW_FLOOR,
  brief: BRIEF, brandSource: BRAND_NONE, ...GUARD, ready: true };

describe("the chat asks the agent again for its words", () => {
  it("calls no reviewer on a revised brief with no words", async () => {
    const rig = await heldRig([ask2("Business?"), () => fin,
      () => ({ say: "Do you have photos?" }),
      () => ({ ...fin, say: `Now? ${READBACK}` }),
      () => ({ ...fin, say: `So? ${READBACK}`,
        words: "The client has photos." })],
    [{ enough: false, gaps: ["no photos held"] },
      { ...HELD, words: "Photos are held." }]);
    await rig.chat.start(OPEN);
    await rig.chat.reply(CHAT, "all of it");
    const out = await rig.chat.reply(CHAT, "yes, photos");
    expect(out.ok && out.state.ready).toBe(true);
    expect(rig.reviews).toHaveLength(2);
    expect(rig.seen.at(-1)!.notice).toContain("give `words`");
  });
});
