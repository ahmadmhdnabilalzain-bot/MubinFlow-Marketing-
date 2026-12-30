// The version of an ad as a page shows it: what an approval is bound to,
// and whether the ad is being changed.
import { createHash } from "node:crypto";
import type { AdsAct, AdsCreative, AdsPorts } from "./ads-ports";
import type { AdsState } from "./ads-order";
import type { AdsRun } from "./ads-core";
import { clearMatter, fileMatter } from "./team-matter";

/** The mark of one ad's words, media and round of change. */
export const adMark = (c: AdsCreative, rounds: number): string =>
  createHash("sha256").update(JSON.stringify([rounds, c.text,
    c.search ?? null, c.media ?? null,
    ...(c.film ? [c.film] : [])])).digest("hex").slice(0, 16);

type Creative = AdsState["creatives"][string];

/** What a page shows of one ad, and so what its yes covers: the words
 * and round, and with media the print of the bytes on the page. */
export const adShown = (c: Creative, print = c.print): string =>
  adMark(c.creative, c.rounds)
  + (c.creative.media ? `.${print ?? ""}` : "");

/** What the money's yes covers where an ad has media: every ad as shown. */
export function moneyShown(all: Creative[], now?: Map<string, string>) {
  if (!all.some((c) => c.creative.media)) return undefined;
  return createHash("sha256").update(all.map((c) => adShown(c,
    now?.get(c.creative.id) ?? c.print)).sort().join()).digest("hex")
    .slice(0, 16);
}

/** The prints of a platform's media ads as approved; none without media. */
export function printOf(s: AdsState, platform: string) {
  const mine = Object.values(s.creatives).filter((c) => c.creative.media
    && c.creative.platform === platform);
  return mine.length ? mine.map((c) => c.print).join() : undefined;
}
/** Reads the print of one media file. */
export type MediaRead = (file: string) => Promise<string | undefined>;

/** The host's reader for one client; a failed read is no print. */
export const mediaOf = (p: AdsPorts, client: string): MediaRead =>
  async (file) => p.mediaPrint?.(client, file).catch(() => undefined);

/** Whether an approval is still of the ad as it is recorded: its words,
 * and with media, the print of the bytes shown. No print: asked anew. */
export const approvedStill = (c: Creative): boolean =>
  c.status !== "approved" || c.approvedMark === adMark(c.creative,
    c.rounds) && (!c.creative.media || c.print !== undefined);

/** Keeps the print of the media each ad not yet approved is shown with. */
export async function stampPrints(s: AdsState, read: MediaRead) {
  for (const c of Object.values(s.creatives)) {
    if (!c.creative.media || c.status === "approved" || c.print) continue;
    const print = await read(c.creative.media.file);
    if (print !== undefined) c.print = print;
  }
}

/** One row while an ad's media cannot be read, so no yes to it is
 * taken; cleared once it is read. */
export async function tellUnread({ e, s, client, order, at }: AdsRun) {
  const key = `${client}/${order}/media-unread`;
  const ids = Object.values(s.creatives).filter((c) => c.creative.media
    && c.status !== "approved" && c.print === undefined)
    .map((c) => c.creative.id);
  if (ids.length === 0) return clearMatter(e, key);
  await fileMatter(e, key, { seat: "operations-manager",
    client, order, kind: "ads-held", at,
    reasons: [`The picture or film of ad ${ids.join(", ")} cannot be read, `
      + "so no approval of it is taken. Put the file right."] });
}

/** An ad that is no longer what was shown or approved (other words, or
 * other, cut or missing bytes) waits for the client again. */
export async function dropMoved(s: AdsState, at: string, read: MediaRead):
  Promise<string[]> {
  const moved: string[] = [];
  for (const c of Object.values(s.creatives)) {
    const file = c.creative.media?.file;
    const now = file === undefined ? undefined : await read(file);
    const bytes = file !== undefined && c.print !== undefined
      && now !== c.print;
    if (approvedStill(c) && !bytes) continue;
    if (bytes && now !== undefined) c.print = now;
    else if (bytes) delete c.print;
    moved.push(c.creative.id);
    Object.assign(c, { moved: true, shownAt: at,
      status: c.status === "rewriting" ? "rewriting" : "shown" });
    delete c.how;
    delete c.told;
    delete c.approvedMark;
  }
  // the money's yes was to what stood on the page then
  if (moved.length > 0) delete s.money;
  return moved;
}

/** The client's or silence's yes, bound to what was shown; an ad whose
 * media has no print cannot be approved. */
export function approve(c: Creative, how: "client-signed-in" | "silence") {
  if (c.creative.media && c.print === undefined) return;
  Object.assign(c, { status: "approved", how,
    approvedMark: adMark(c.creative, c.rounds) });
  delete c.moved;
}

/** A change is asked for and not yet taken up, or is being written. */
export const adChanging = (s: AdsState, acts: AdsAct[], id: string):
  boolean => s.creatives[id]?.status === "rewriting" || acts.some((a) =>
  a.kind === "revise" && a.creative === id && !s.seenActs.includes(a.id));
