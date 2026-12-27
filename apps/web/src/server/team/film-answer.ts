// Our team watched a film, on the team's screen. A team seat only; a
// press on a film that moved since it was shown does nothing.
import {
  marketingAnswerFilm, marketingAnswerOrderFilm, type MarketingFilmDone,
} from "@payroll/marketing/marketing";
import { kit } from "../host";
import type { Seat } from "../seat";
import { isTeamSeat, personOf } from "./access";
import { teamQueue, teamRelease, teamSay } from "./queue";

export type FilmPress = { id: string; client: string; action: string;
  version: number; file: string; press: string; words: string };

type Verdict = "goes-on" | "not-good";
type By = { userId: string; name: string };

/** A social order's film: what it is comes from the queue's own item,
 * never from the browser. */
async function orderFilm(seat: Seat, id: string, verdict: Verdict,
  by: By, words: string): Promise<MarketingFilmDone | null> {
  const item = (await teamQueue(seat))?.find((i) => i.id === id);
  const f = item?.film;
  if (!item || !f || !("sha" in f)) return null;
  if (item.state !== "open" && item.state !== "taken") return "moved";
  const { ports } = await kit();
  const done = await marketingAnswerOrderFilm(ports, item.client, f,
    verdict, by, words);
  if (done === "ok" && verdict === "goes-on") await teamRelease(seat, id);
  if (done === "ok" && verdict === "not-good") {
    await teamSay(seat, id, `turned down, its maker is asked: ${
      words.trim()}`);
  }
  return done;
}

export async function answerFilm(seat: Seat, p: FilmPress):
  Promise<MarketingFilmDone | "refused" | "words-with-yes"> {
  if (!isTeamSeat(seat)) return "refused";
  if (p.press !== "goes-on" && p.press !== "not-good") return "refused";
  // words in the box say something is wrong: they never pass a film
  if (p.press === "goes-on" && p.words.trim()) return "words-with-yes";
  try {
    const who = personOf(seat);
    const by = { userId: who.id, name: who.name };
    const order = await orderFilm(seat, p.id, p.press, by, p.words);
    if (order) return order;
    const { ports } = await kit();
    const done = await marketingAnswerFilm(ports, p.client, {
      action: p.action, version: p.version, file: p.file, verdict: p.press,
      by, ...(p.press === "not-good" ? { words: p.words } : {}) });
    if (done === "ok") await teamRelease(seat, p.id);
    return done;
  } catch { return "failed"; }
}
