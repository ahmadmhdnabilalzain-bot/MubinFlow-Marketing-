// What the social order's steps share: the context of one order in one
// tick, the mail to the client, the record's save, the preview.
import { delayMatter, delayPromise } from "./delay-lines";
import { roundsOf, type MarketingSilenceWindow }
  from "@payroll/engine/marketing";
import { toldAt } from "./answer-window";
import { queueClientMessage } from "./client-messages";
import type { JobEnv, JobRan } from "./jobs";
import type { JobRow } from "./jobs-table";
import { isSocialClosed, SOCIAL_ORDER } from "./social-order-close";
import { nextFreeSlot, slotOn } from "./social-calendar";
import { socialLine, type Words } from "./social-order-lines";
import type {
  PieceState, SocialOrderPorts, SocialPiece, SocialRecord,
} from "./social-order-types";

/** The order's record, with the story beside each piece (4ul). A story
 * is kept apart from the pieces the client approves: it is made from
 * its piece, so it needs no approval of its own and follows its
 * piece's words as the piece is revised. */
export type Kept = SocialRecord & { stories?: SocialPiece[] };

/** Every piece is also shared as a story, made from the same piece:
 * its words and pictures, never a second making. A piece the maker
 * already made as a story has none beside it. */
export const storyOf = (p: SocialPiece): SocialPiece => ({
  id: `${p.id}-story`, kind: "story", platform: p.platform, day: p.day,
  caption: { ...p.caption }, files: [...p.files], standIn: p.standIn,
  unsent: p.unsent,
  ...(p.time ? { time: p.time } : {}),
  ...(p.storyAt ? { publishAt: p.storyAt } : {}),
  ...(p.film ? { film: { ...p.film } } : {}) });

export function keepStory(rec: Kept, p: SocialPiece) {
  if (p.kind === "story") return;
  const s = storyOf(p);
  rec.stories = [...(rec.stories ?? []).filter((x) => x.id !== s.id), s];
}

export type Ctx = { e: JobEnv; p: SocialOrderPorts; row: JobRow;
  client: string; order: string; at: string; zone: string; rec: Kept;
  regulated: boolean; out: JobRan[];
  /** The client's own silence setting, and its hours; null hours when
   * silence approves nothing for them (never, or not readable). */
  window: MarketingSilenceWindow; hours: number | null;
  /** True when the setting could not be read on this tick: nothing
   * that states a window is sent until it can. */
  unread: boolean;
  /** Pieces go to the client one at a time. */
  oneByOne?: boolean };

export const tell = (c: Ctx, key: string, kind: string, w: Words,
  link?: string) => queueClientMessage(c.e, { client: c.client,
  key: `social/${c.order}/${key}`, kind, at: c.at, ...w,
  ...(link ? { link } : {}) });

/** Keeps the record; a close made meanwhile stays on it. */
export async function save(c: Ctx) {
  if (await isSocialClosed(c.e.records, c.client, c.order)) {
    c.rec.closed = true;
  }
  await c.e.records.put(SOCIAL_ORDER, `${c.client}/${c.order}`, c.rec);
}

/** The hours a piece waits, or null: a regulated client's piece waits
 * for their own word. */
export const answerOf = (c: Ctx): number | null =>
  c.regulated ? null : c.hours;

/** A line that states the window, or its twin that says nothing goes
 * out without the client's answer. */
export const lineFor = (hours: number | null, id: string,
  vars: Record<string, string | number> = {}): Words => hours === null
  ? socialLine(`${id}-wait`, vars) : socialLine(id, { ...vars, hours });

export const heardAt = (c: Ctx, key: string) =>
  toldAt(c.e.records, c.client, `social/${c.order}/${key}`);

type Line = "preview" | "revised";
const lineOf = (p: PieceState): Line =>
  p.stage === "final" ? "revised" : "preview";

/** The key of the message that showed a piece. */
export const shownKey = (p: PieceState, line: Line = lineOf(p)) => {
  const n = roundsOf(p.revised);
  return `${p.id}/${line}${n > 1 ? `-${n}` : ""}/${p.stage}`;
};

/** The preview mail of a shown piece; queued once. */
export async function tellShown(c: Ctx, p: PieceState,
  line: Line = lineOf(p), waits = false) {
  if (c.unread) return;
  if (await tell(c, shownKey(p, line), "preview",
    lineFor(waits ? null : answerOf(c), line, slots(p)), previewOf(c, p))) {
    p.told = answerOf(c);
  }
}

export const slots = (p: PieceState) =>
  ({ day: p.day, platform: p.platform });
export const previewOf = (c: Ctx, p: PieceState) =>
  `/client/chat?piece=${c.order}/${p.id}`;

/** The day the client is shown is the day the post is booked for: it
 * has that day's slot, and one new day when that slot has passed. */
export function booked(c: Ctx, p: PieceState) {
  if (!p.publishAt) Object.assign(p, slotOn(p,
    c.rec.pieces.indexOf(p), c.rec.best));
  if (Date.parse(p.publishAt!) > Date.parse(c.at)) return;
  Object.assign(p, nextFreeSlot(p, c.rec.pieces, c.at, c.rec.best),
    { moved: (p.moved ?? 0) + 1 });
  keepStory(c.rec, p);
}

/** Shows a piece to the client: the preview mail, at once (4ry). */
export async function show(c: Ctx, p: PieceState, line?: Line,
  /** `quiet`: another line shows it; `waits`: silence approves nothing. */
  how: { quiet?: boolean; waits?: boolean } = {}) {
  if (p.standIn) return;
  booked(c, p);
  p.status = "waiting"; p.shownAt = c.at; p.reminded = false;
  delete p.told;
  delete p.from;
  delete p.lookAwaited;
  if (!how.quiet) await tellShown(c, p, line, how.waits);
}

/** A line that says the month is being made, by when. */
export async function tellPromise(c: Ctx, key: string, w: Words) {
  const until = c.rec.making?.deadline
    ?? new Date(Date.parse(c.at) + 24 * 3_600_000).toISOString();
  await delayPromise(c.e, c.client,
    delayMatter(`social-order:${c.order}`, "make"), until,
    () => tell(c, key, "stage", w));
}
