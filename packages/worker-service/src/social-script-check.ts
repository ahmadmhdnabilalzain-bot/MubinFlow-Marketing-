// The writer's check of a client's edited script. A silent seat or a
// refused key is no verdict on the edit: it waits, is asked again on the
// quiet clock and stands as one row for the team: a refused key at once,
// a silence from the third.
import { slots, tell, type Ctx } from "./social-order-ctx";
import { socialLine } from "./social-order-lines";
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
    // the team's "done" on the row has it asked at once
    const woken = await spendMark(c.e, key, c.at);
    if (!quietDue(s.quiet, c.at, woken)) return null;
  }
  try {
    const got = await c.p.checkScript?.(c.client, c.order, p, text) ?? unrun;
    await checkOver(c, p);
    return got;
  } catch (e) {
    if (!unanswered(e) && !refused(e)) return unrun;
    s.quiet = quieted(s.quiet, "script-check", c.at);
    // the client hears once that their words wait to be read
    await tell(c, `${p.id}/words-being-read/${s.edits}`, "stage",
      socialLine("words-being-read", slots(p)));
    // a refused key is the team's at once, a silence from the third
    if (refused(e) || s.quiet.tries >= SILENT_TOLD) {
      const since = s.quiet.since.slice(0, 16).replace("T", " ");
      const row = (what: string) => ({ client: c.client, order: c.order,
        kind: "social-held", at: c.at, reasons: [`The client edited the `
          + `script of ${p.id} and ${what} since ${since} UTC. `
          + "It is asked again by itself."] });
      // our own key or credit refused is not the checker's doing
      if (refused(e)) {
        await fileMatter(c.e, key, { seat: "operations-manager", ...row(
          "our key or credit for the writer was refused on its check") });
      } else {
        await fileMatter(c.e, key, { seat: "social-media-manager",
          ...row("the writer has not answered its check") });
      }
    }
    return null;
  }
}
