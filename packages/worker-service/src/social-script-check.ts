// The writer's check of a client's edited script. A silent seat or a
// refused key is no verdict on the edit: it waits, is asked again on the
// quiet clock and stands as one row for the team from the third silence.
import type { Ctx } from "./social-order-ctx";
import type { PieceState } from "./social-order-types";
import { quietDue, quieted, refused, unanswered } from "./search-quiet";
import { clearMatter, fileMatter, spendMark } from "./team-matter";

const SILENT_TOLD = 3;
const keyOf = (c: Ctx, p: PieceState) =>
  `${c.client}/${c.order}/script-check/${p.id}`;

/** The edit is checked no more: its clock and its row are over. */
export async function checkOver(c: Ctx, p: PieceState) {
  delete p.scripting!.quiet;
  await clearMatter(c.e, keyOf(c, p));
}

/** The writer's checks on the client's words; null while the edit waits
 * for the writer. */
export async function checked(c: Ctx, p: PieceState, text: string) {
  const s = p.scripting!, key = keyOf(c, p);
  const unrun = { ok: false as const,
    reasons: ["the writer's checks could not be run"] };
  if (s.quiet) {
    const woken = s.quiet.tries >= SILENT_TOLD
      && await spendMark(c.e, key, c.at);
    if (!quietDue(s.quiet, c.at, woken)) return null;
  }
  try {
    const got = await c.p.checkScript?.(c.client, c.order, p, text) ?? unrun;
    await checkOver(c, p);
    return got;
  } catch (e) {
    if (!unanswered(e) && !refused(e)) return unrun;
    s.quiet = quieted(s.quiet, "script-check", c.at);
    if (s.quiet.tries >= SILENT_TOLD) {
      await fileMatter(c.e, key, {
        seat: "social-media-manager", client: c.client, order: c.order,
        kind: "social-held", at: c.at, reasons: [`The client edited the `
          + `script of ${p.id} and the writer has not answered its check `
          + `since ${s.quiet.since.slice(0, 16).replace("T", " ")} UTC. `
          + "It is asked again by itself."] });
    }
    return null;
  }
}
