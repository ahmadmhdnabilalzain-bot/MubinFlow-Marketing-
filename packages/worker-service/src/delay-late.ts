// The one place that notices an order late on our side, whatever stopped
// it: a seat that refuses or is silent, a talk never confirmed, a part
// nobody makes. The order net reads every kind of order, so no service is
// left out. A day on our side is told to the client, once for the order,
// or once for each post held; when it moves again that is said.
import { marketingClientLine, marketingClientLineHeld }
  from "@payroll/contract";
import { delayed, delayMatter, delayOpen, delayPassed, type Words }
  from "./delay-lines";
import type { JobEnv } from "./jobs";
import { dayIn, NAMES } from "./social-order-lines";

const DAY = 86_400_000;
const COLLECTION = "delay-late";
/** Since when each part of an order has stood with us. */
type Late = Record<string, string>;
type Piece = { id: string; day?: string; platform?: string };
export type LateOrder = { client: string; kind: string; order: string;
  step: string; pieces: readonly Piece[]; stuck: readonly string[] };

export const postWords = (p: Piece): Words => {
  const line = (lang: "en" | "ar") => marketingClientLine("delay.post", {
    day: dayIn(p.day ?? "-", lang),
    platform: NAMES[p.platform ?? ""] ?? p.platform ?? "-" });
  const ar = marketingClientLineHeld("delay.post") ? "en" : "ar";
  return { en: line("en").en, ar: line(ar).ar };
};

/** An ad held on our side: one matter, whatever step the order is at. */
export const OUR_AD = "our-ad";

/** The matter of one part: a held post is its own, an ad held on our side
 * too, any other part is the order's at its step. */
function partOf(o: LateOrder, part: string) {
  const piece = o.pieces.find((p) => p.id === part);
  return { piece, matter: delayMatter(`${o.kind}:${o.order}`,
    piece ? `post:${part}` : part === OUR_AD ? part
      : `${o.order}:${o.step}`) };
}

export async function noticeLate(e: JobEnv, o: LateOrder, at: string) {
  const key = `${o.client}/${o.kind}/${o.order}`;
  const was = await e.records.get<Late>(COLLECTION, key) ?? {};
  const now: Late = {};
  for (const part of o.stuck) now[part] = was[part] ?? at;
  for (const part of Object.keys(was)) {
    if (part in now) continue;
    await delayPassed(e, o.client, partOf(o, part).matter, at);
  }
  for (const [part, since] of Object.entries(now)) {
    if (Date.parse(at) - Date.parse(since) < DAY) continue;
    const { piece, matter } = partOf(o, part);
    // the order's own step already has its lines
    if (!piece && await delayOpen(e, o.client, matter.job)) continue;
    await delayed(e, o.client, { matter, at, team: true,
      ...(piece ? { what: postWords(piece) } : {}) });
  }
  if (JSON.stringify(now) !== JSON.stringify(was)) {
    await e.records.put(COLLECTION, key, now);
  }
}
