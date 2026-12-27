// Our team turned down a film of the order: its maker gets their words
// on the road every change of a made piece takes. Once by itself; after
// that, or where the order can take no change, one row asks. The words
// are ours and the client's own change rounds are not touched.
import {
  marketingOrderFilmRow, marketingOrderFilmSubject,
} from "@payroll/marketing/marketing";
import { closeRows } from "./order-held";
import { save, type Ctx } from "./social-order-ctx";
import type { PieceState } from "./social-order-types";

type Turned = { file: string; words: string; piece: string };

async function turnedDown(c: Ctx): Promise<Turned[]> {
  const mine = `${c.order}/`;
  const l = await c.e.host.ports.store.list(c.client, "film-watch",
    (w) => w.verdict === "not-good" && w.action.startsWith(mine));
  if (!l.ok) throw new Error(`film-watch: ${l.message}`);
  return l.records.map((x) => x.record)
    .sort((a, b) => a.at.localeCompare(b.at))
    .map((w) => ({ file: w.file, words: w.words!,
      piece: w.action.slice(mine.length) }));
}

/** Sends the piece round again, the words kept for its maker. */
function start(c: Ctx, p: PieceState, t: Turned) {
  p.before = structuredClone(p);
  Object.assign(p, { status: "revising", request: t.words, ours: true,
    asked: `team:${t.file.slice(0, 12)}`,
    teamAsked: [...p.teamAsked ?? [], t.file] });
}

async function one(c: Ctx, t: Turned) {
  const store = c.e.host.ports.store;
  const p = c.rec.pieces.find((x) => x.id === t.piece);
  if (p?.teamAsked?.includes(t.file)) return;
  const subject = marketingOrderFilmSubject(c.order, t.piece);
  const got = await store.get(c.client, "alarm", `talk-held/${subject}`);
  const rounds = 1 + (got.ok ? got.record.goOns ?? 0 : 0);
  const over = c.rec.closed || c.rec.done || !p;
  if (over || (p.teamAsked?.length ?? 0) >= rounds) {
    return marketingOrderFilmRow(store, c.client, subject, t.words, c.at);
  }
  // only a piece the client has been shown, and one change at a time
  if (!p.shownAt || p.status !== "waiting" && p.status !== "approved") {
    return;
  }
  start(c, p, t);
  await save(c);
  if (got.ok && got.record.closedAt === undefined) {
    await closeRows(c.e, c.client, [{ matter: subject, alarm: subject }],
      "made again", c.at);
  }
}

export async function teamChanges(c: Ctx): Promise<void> {
  for (const t of await turnedDown(c)) await one(c, t);
}

/** Three tries and nothing made: a person takes it up. */
export async function makerGaveUp(c: Ctx, p: PieceState): Promise<void> {
  await marketingOrderFilmRow(c.e.host.ports.store, c.client,
    marketingOrderFilmSubject(c.order, p.id), p.request ?? "", c.at);
}
