// Silence approves only what our team has let go (LEDGER 4ry): a film
// the posting gate would hold as unwatched is left out of it, stands on
// the team's page, and the client reads once that it follows.
import { TEAM_QUEUE } from "@payroll/contract";
import { changeTeamRow } from "@payroll/contract";
import { marketingUnpassedSent } from "@payroll/marketing/marketing";
import { closeFilms, filmStands } from "./film-watch-job";
import { answerOf, lineFor, previewOf, tell, type Ctx }
  from "./social-order-ctx";
import { socialLine, type Words } from "./social-order-lines";
import { isVideo } from "./social-script";
import type { PieceState } from "./social-order-types";

const itemsOf = (c: Ctx, p: PieceState) =>
  `${c.client}/film/order/${c.order}/${p.id}/`;

/** Whether our team has let this piece's film go. */
export async function letGo(c: Ctx, p: PieceState): Promise<boolean> {
  const name = isVideo(p) ? p.film?.file : undefined;
  if (!name || !c.p.fileSha) return true;
  const sha = await c.p.fileSha(c.client, c.order, name);
  // a film that cannot be read is let go by nobody
  if (!sha) return false;
  const left = await marketingUnpassedSent(c.e.host.ports.store, c.client,
    [sha]);
  if (left.length === 0) return true;
  // one item a film: a scheduling order may have filed it already
  const items = await c.e.records.list(TEAM_QUEUE,
    `${c.client}/film/order/`);
  if (items.some((x) => x.key.endsWith(`/${p.id}/${sha}`)
    && !x.key.startsWith(itemsOf(c, p)))) return false;
  await filmStands(c.e, `${itemsOf(c, p)}${sha}`, { client: c.client,
    piece: p.id, order: c.order, film: { name, sha }, due: p.publishAt },
  c.at);
  return false;
}

/** The one maker of a line that names an approval by time: it asks
 * the posting gate whether silence approves these pieces now. */
export async function timedLine(c: Ctx, id: string,
  pieces: readonly PieceState[], vars: Record<string, string | number> = {},
  hours = answerOf(c)): Promise<Words> {
  if (hours === null) return lineFor(null, id, vars);
  let can = 0;
  for (const p of pieces) {
    if (!p.awaitsYes && await letGo(c, p)) can += 1;
  }
  if (can === 0) return lineFor(null, id, vars);
  if (can < pieces.length) {
    return socialLine(`${id}-some`, { ...vars, hours });
  }
  return lineFor(hours, id, vars);
}

/** Whether silence may approve the piece now. While its film is not let
 * go it waits for our team, and the client is told once. */
export async function silenceMay(c: Ctx, p: PieceState): Promise<boolean> {
  if (await letGo(c, p)) {
    await closeFilms(c.e, itemsOf(c, p), new Set());
    return true;
  }
  p.lookAwaited ??= c.at;
  await tell(c, `${p.id}/video-follows`, "stage", socialLine(
    "video-follows", { day: p.day, platform: p.platform }));
  return false;
}

/** A film let go after its day is told its new one, once. */
export async function tellNewDay(c: Ctx, p: PieceState, was: string) {
  if (!p.lookAwaited || p.day === was) return;
  await tell(c, `${p.id}/video-day`, "stage", socialLine("video-day",
    { day: was, platform: p.platform, to: p.day }), previewOf(c, p));
}

/** The client watched it and said yes: their yes stands, and the team's
 * item closes saying so. */
export async function clientSaidYes(c: Ctx, p: PieceState) {
  if (!isVideo(p)) return;
  for (const { key, value } of await c.e.records.list<{ order?: string;
    piece?: string; status: string }>(TEAM_QUEUE,
    `${c.client}/film/order/`)) {
    if (value.order !== c.order || value.piece !== p.id
      || value.status !== "open") continue;
    await changeTeamRow(c.e.records, key,
      { status: "released", why: "the client watched it and said yes" });
  }
}
