// A consult taken to a ruling that the work does not stand.
import { expect } from "vitest";
import { asked, answer, call, close, moveOf, talkOf, type Ans, type Rig }
  from "./talk-kit";
import { m2aRig, runFor, submission } from "./m2a-kit";

export const TO = "marketing-strategist";
export const rule = async (r: Rig, id: string, by: string, more: object) =>
  call((await moveOf(r, id, by)).host, "consult_answer",
    { consult: id, answer: "Say the price.", ...more });
/** The ruling confirmed by both sides. */
export const settled = async (r: Rig, id: string) => {
  await close(r, id, "copywriter", true);
  await close(r, id, TO, true);
};

/** A document of the colleague's, disputed and ruled not to stand. */
export async function refused() {
  const r = await m2aRig();
  const h = await runFor(r, "marketing-strategist", "start",
    "research-dossier");
  const sent = await h.host.call("artifact_submit",
    submission("research-dossier", 1, "draft")) as Ans;
  expect(sent.ok, sent.message).toBe(true);
  const { id } = await asked(r, { artifact: "research-dossier",
    version: 1 });
  await answer(r, id, TO, "It reads well.");
  for (let n = 1; n <= 3 && !(await talkOf(r, id)).ruler; n += 1) {
    await close(r, id, "copywriter", false, `Not yet ${n}.`);
    if (!(await talkOf(r, id)).ruler) await answer(r, id, TO, `A${n}.`);
  }
  const ruler = (await talkOf(r, id)).ruler!;
  expect((await rule(r, id, ruler, { stands: false })).ok).toBe(true);
  await settled(r, id);
  return { r, id };
}
