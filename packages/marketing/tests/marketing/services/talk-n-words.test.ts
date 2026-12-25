// An answer in a talk is the maker's own words, sent in the call it
// already makes. No code writes one for it: a missing sentence is
// refused and asked again.
import { describe, expect, it } from "vitest";
import { marketingTalkMemory } from "@payroll/engine/marketing";
import { marketingIntakeAsked } from "../../../src/marketing";
import { CLIENT, m2aRig } from "./m2a-kit";
import { ask, make } from "./mk-kit";
import { moveOf, talkOf, type Rig } from "./talk-kit";
import {
  ATTEMPT_MAKER, floorRound, intakeRound, intakeTalk, refusedAttempt,
} from "./talk-n-probes";

const answers = (t: { turns?: { kind: string; text: string }[]
  | undefined }) => (t.turns ?? []).filter((x) => x.kind === "answer")
  .map((x) => x.text);

describe("an answer is the maker's own words", () => {
  it("takes the maker's reason for the redo", async () => {
    const a = await refusedAttempt();
    const at = await moveOf(a.r as never as Rig, a.id, ATTEMPT_MAKER);
    expect(ask(await at.host.call("media_make", make("still-one",
      "key-words-2", { redo: { replaces: 1,
        why: "I warmed the key light" } })))).toMatchObject({ ok: true });
    expect(answers(await talkOf(a.r as never as Rig, a.id)))
      .toEqual(["I warmed the key light"]);
  });
  it("takes the onboarding agent's account of the revision", async () => {
    const r = await m2aRig();
    await intakeRound(r, false, 1);
    await intakeRound(r, true, 2, undefined, "I named the audience");
    expect(answers(await intakeTalk(r))).toEqual(["I named the audience"]);
  });
  it("asks again where the revision says nothing", async () => {
    const r = await m2aRig();
    await intakeRound(r, false, 1);
    const got = await marketingIntakeAsked(r.ports.store, { client: CLIENT,
      order: "ord-1", version: 2, at: "2026-12-26T09:00:00.000Z" });
    expect(got.owed).toBe(true);
    expect((await intakeTalk(r)).state).toBe("open");
  });
  it("takes the floor maker's sentence, on each judging", async () => {
    const talks = marketingTalkMemory();
    await floorRound(1, 5, { talks }, "A first cut of the hero");
    const v = await floorRound(2, 9, { talks }, "I enlarged the type");
    expect(answers(v.talk!))
      .toEqual(["A first cut of the hero", "I enlarged the type"]);
  });
  it("judges nothing until the maker has said its sentence", async () => {
    let asked = 0;
    await expect(floorRound(1, 5, { judge: async () => {
      asked += 1;
      throw new Error("not reached");
    } }, " ")).rejects.toThrow("`said`");
    expect(asked).toBe(0);
  });
});
