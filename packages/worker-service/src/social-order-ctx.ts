// What the social order's steps share: the context of one order in one
// tick, the mail to the client, the record's save, the preview.
import { roundsOf, type MarketingSilenceWindow }
  from "@payroll/engine/marketing";
import { queueClientMessage } from "./client-messages";
import type { JobEnv, JobRan } from "./jobs";
import type { JobRow } from "./jobs-table";
import { isSocialClosed, SOCIAL_ORDER } from "./social-order-close";
import { socialLine, type Words } from "./social-order-lines";
import type {
  PieceState, SocialOrderPorts, SocialPiece, SocialRecord,
} from "./social-order-types";

export const WINDOW = 48;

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
  /** The client's own silence setting. */
  window: MarketingSilenceWindow };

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

export const slots = (p: PieceState) =>
  ({ day: p.day, platform: p.platform });
export const previewOf = (c: Ctx, p: PieceState) =>
  `/client/chat?piece=${c.order}/${p.id}`;

/** Shows a piece to the client: the preview mail, at once (4ry). */
export async function show(c: Ctx, p: PieceState,
  line: "preview" | "revised") {
  if (await isSocialClosed(c.e.records, c.client, c.order)) return;
  p.status = "waiting"; p.shownAt = c.at; p.reminded = false;
  const n = roundsOf(p.revised);
  await tell(c, `${p.id}/${line}${n > 1 ? `-${n}` : ""}/${p.stage}`,
    "preview", socialLine(line, { ...slots(p), hours: WINDOW }),
    previewOf(c, p));
}
