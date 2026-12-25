// A manager's ruling says whether the work stands. One that does not
// holds the order until the maker has acted on it.
import { describe, expect, it } from "vitest";
import { marketingTalkHold } from "../../../src/marketing";
import { CLIENT, m2aRig } from "./m2a-kit";
import { asked, answer, call, close, moveOf, talkOf, type Rig }
  from "./talk-kit";

const TO = "marketing-strategist";
const hold = (r: Rig) => marketingTalkHold(r.ports.store, CLIENT);

/** A consult taken up to the manager; its id and the ruler's host. */
async function up() {
  const r = await m2aRig();
  const { id } = await asked(r);
  await answer(r, id, TO, "Warm.");
  for (let n = 1; n <= 3 && !(await talkOf(r, id)).ruler; n += 1) {
    await close(r, id, "copywriter", false, `Not yet ${n}.`);
    if (!(await talkOf(r, id)).ruler) await answer(r, id, TO, `A${n}.`);
  }
  const ruler = (await talkOf(r, id)).ruler!;
  return { r, id, ruler };
}
const rule = async (r: Rig, id: string, by: string, more: object) =>
  call((await moveOf(r, id, by)).host, "consult_answer",
    { consult: id, answer: "Say the price.", ...more });
/** The ruling confirmed by both sides. */
const settled = async (r: Rig, id: string) => {
  await close(r, id, "copywriter", true);
  await close(r, id, TO, true);
};

describe("a ruling in the app says whether the work stands", () => {
  it("is refused without the flag, naming the shape", async () => {
    const { r, id, ruler } = await up();
    const a = await rule(r, id, ruler, {});
    expect(a.ok).toBe(false);
    expect(a.message).toContain('"stands": true or false');
    expect((await talkOf(r, id)).turns.map((x) => x.kind))
      .not.toContain("ruling");
  });
  it("takes the flag from the manager only", async () => {
    const r = await m2aRig();
    const { id } = await asked(r);
    const a = await rule(r, id, TO, { stands: true });
    expect(a.ok).toBe(false);
  });
  it("that the work stands lets go once both confirm", async () => {
    const { r, id, ruler } = await up();
    expect((await rule(r, id, ruler, { stands: true })).ok).toBe(true);
    await settled(r, id);
    expect(await hold(r)).toBeNull();
  });
  it("that it does not holds until the maker has acted", async () => {
    const { r, id, ruler } = await up();
    expect((await rule(r, id, ruler, { stands: false })).ok).toBe(true);
    await settled(r, id);
    expect((await talkOf(r, id)).state).toBe("confirmed");
    expect(await hold(r)).toContain(`${TO} to act on the ruling`);
    const t = await talkOf(r, id);
    const task = await r.ports.store.get(CLIENT, "task", t.consultTask);
    expect(task.ok && [task.record.agent, task.record.state])
      .toEqual([TO, "queued"]);
    const a = await rule(r, id, TO, { answer: "The price is now said." });
    expect(a.ok, a.message).toBe(true);
    expect((await talkOf(r, id)).turns.at(-1)).toMatchObject(
      { by: TO, kind: "answer", text: "The price is now said." });
    expect(await hold(r)).toBeNull();
  });
});
