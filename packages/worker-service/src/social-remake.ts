// The way out of a piece held for a missing part: the Account Manager's
// answer on its row. goOn makes it once more by the piece's own road; a
// stop or "settled" buys nothing and the piece stays held.
import { noTry } from "../../../tools/lib/seat-silence.mjs";
import { closeRows } from "./order-close";
import { formOf } from "./social-calendar";
import { endChange } from "./social-order-held";
import { save, tell, type Ctx } from "./social-order-ctx";
import { hoursSince } from "./social-order-rules";
import { notWhole } from "./social-whole";
import { leftOutLine } from "./social-order-lines";
import type { PieceState, SocialPiece } from "./social-order-types";
import type { HeldRow } from "./types";

type Note = NonNullable<PieceState["talkHeld"]>[number];

const MATTER = "part-missing/";
/** How long a silent maker is left before the next try. */
const AGAIN_HOURS = 6;
/** A maker's rule: three makes that bought, then a person's. */
const MOST_BOUGHT = 3;

/** What the piece's makes have bought so far, one counted for the first
 * where nothing says it cost nothing. */
const boughtOf = (p: PieceState) => p.bought ?? (p.unsent ? 0 : 1);

/** One make, counted where it bought. */
async function makeOne(c: Ctx, p: PieceState, again: Again) {
  const before = boughtOf(p);
  const made = await c.p.remake!(c.client, c.order, again.plain(p));
  p.bought = before + (made?.unsent ? 0 : 1);
  return made;
}

export const partHeld = (p: PieceState, why: string, at: string):
  HeldRow => ({ order: null, to: "account-manager", matter: `${MATTER}${p.id}`,
    at,
  // the answers come first: a long reason is cut, never they
  why: `${p.id} is held. goOn makes it anew; stop buys nothing and keeps `
    + "this row; settled leaves it out and delivers the rest (your words "
    + `are never sent to the client): ${why}` });

export const partNote = (p: PieceState) =>
  p.talkHeld?.find((h) => h.matter.startsWith(MATTER));

/** The order's own steps a remade piece goes through. */
export type Again = { plain: (p: PieceState) => SocialPiece;
  carry: (c: Ctx, p: PieceState) => Promise<unknown> };

/** The piece's video job waits no longer: it is made, or left out. */
async function videoJobOver(c: Ctx, piece: string) {
  const at = `${c.client}/social-order:${c.order}:video:${piece}:`;
  for (const { key, value } of await c.e.records.list<{ state: string }>(
    "job-state", c.client)) {
    if (key.startsWith(at) && value.state === "held") {
      await c.e.records.put("job-state", key, { ...value, state: "done" });
    }
  }
}

/** The piece is not made: it leaves the set. The manager's reason stays
 * in the record; the client is told in our fixed words what is missing. */
async function closeOff(c: Ctx, p: PieceState,
  a: { words: string; by: string }) {
  c.rec.notMade = [...(c.rec.notMade ?? []), { id: p.id, form: formOf(p),
    day: p.day, why: p.reasons?.[0] ?? "", reason: a.words, by: a.by,
    at: c.at }];
  c.rec.pieces = c.rec.pieces.filter((x) => x.id !== p.id);
  await videoJobOver(c, p.id);
  if (c.rec.stories) c.rec.stories = c.rec.stories.filter(
    (x) => x.id !== `${p.id}-story`);
  await tell(c, `${p.id}/not-included`, "stage", leftOutLine("not-included",
    [{ form: formOf(p), day: p.day }]));
}

/** The film goes without the parts it lacks: judged as it is, and the
 * client's list says what it goes without. */
async function goWithout(c: Ctx, p: PieceState,
  a: { words: string; by: string }, note: Note, again: Again) {
  const parts = p.film!.missing!;
  const gone = parts.map((part) => ({ id: p.id, part, form: formOf(p),
    day: p.day, why: p.reasons?.[0] ?? "", reason: a.words, by: a.by,
    at: c.at }));
  c.rec.notMade = [...(c.rec.notMade ?? []), ...gone];
  await closeRows(c.e, c.client, [note], "settled", c.at);
  delete p.talkHeld;
  p.film = { ...p.film, without: parts };
  await tell(c, `${p.id}/not-included`, "stage",
    leftOutLine("not-included", gone));
  p.check = "todo";
  await again.carry(c, p);
  await videoJobOver(c, p.id);
}

/** A maker that was out of reach, nothing bought, is tried again by the
 * clock and no person: the row stays until the picture is there. */
async function byItself(c: Ctx, p: PieceState, again: Again) {
  // pictures only: a film's parts cost more and wait for a person
  const form = formOf(p);
  if (!p.standIn || !c.p.remake || form === "motion"
    || form === "cinematic" || boughtOf(p) >= MOST_BOUGHT) return;
  if (hoursSince(p.checkedAt ?? c.at, c.at) < AGAIN_HOURS) return;
  // no answer, a refused key or a held draft: thrown on, nothing stamped
  const made = await makeOne(c, p, again).catch((e: unknown) => {
    if (noTry(e)) throw e;
    return undefined;
  });
  p.checkedAt = c.at;
  if (!made || made.standIn) return;
  await closeRows(c.e, c.client, [partNote(p)!], "made again", c.at);
  delete p.talkHeld;
  await landed(c, p, made, again);
}

/** What was made goes on the piece's own road. */
async function landed(c: Ctx, p: PieceState, made: object, again: Again) {
  Object.assign(p, made, { check: "todo" });
  await save(c);
  await again.carry(c, p);
  if (!notWhole(p)) await videoJobOver(c, p.id);
}

/** Acts on what was answered on the piece's row, if anything. */
export async function partAnswered(c: Ctx, p: PieceState, again: Again) {
  const note = partNote(p)!;
  const got = await c.e.host.ports.store.get(c.client, "alarm",
    `talk-held/${note.alarm}`);
  if (!got.ok) return;
  const row = got.record;
  const reply = row.answer?.reply?.do;
  const settled = row.closedAt !== undefined && row.closedWhy === "settled";
  // a held change is ended either way: the piece is what it was
  if (p.before && (settled || reply === "stop")) return endChange(c, p);
  // which answer this is: it frees each refused or lost send once
  const answered = `${row.subject}#${row.goOns ?? 0}#${
    row.answer?.at ?? ""}`;
  const door = (how: "released?" | "free" | "drop" | "covered") =>
    c.p.parts?.(c.client, c.order, p.id, how, answered);
  if (row.closedAt === undefined) await door("covered");
  if (settled) {
    // one matter, one row: the paid door's own goes with it
    await door("drop");
    // a film that lacks only parts goes without them; else it is left out
    return p.film?.file && p.film.missing?.length
      ? goWithout(c, p, row.answer!, note, again)
      : closeOff(c, p, row.answer!);
  }
  if (!c.p.remake) return;
  // goOn on this row, or the door's own row answered: the same
  const go = row.goOns || reply === "go-on" || await door("released?");
  // a stop buys nothing: the row stays, for goOn or settled
  if (!go) return reply === "stop" ? undefined : byItself(c, p, again);
  // the row stands until the making is done: a run that dies here comes
  // back to it, frees nothing twice and buys nothing twice
  await door("free");
  // with no answer the row stays, so the next pass comes back to it
  const made = await makeOne(c, p, again).catch((e: unknown) => {
    if (noTry(e)) throw e;
    return { film: { error: String((e as Error).message) } };
  });
  await closeRows(c.e, c.client, [note], "made again", c.at);
  delete p.talkHeld;
  await landed(c, p, made, again);
  // a change that was held on it has now landed
  if (p.before && (p.check as string) === "passed") {
    delete p.before;
    delete p.awaitsYes;
    Object.assign(p, { stage: "final", revised: (p.revised ?? 0) + 1 });
  }
}

/** A film whose kept file could not be read, answered or due: the change
 * is made again, or the video is. */
export async function remade(c: Ctx, p: PieceState, again: {
  change: (p: PieceState) => Promise<void> }) {
  if (p.request !== undefined) return again.change(p);
  delete p.talkHeld;
  if (p.scripting) p.scripting.made = false;
}
