// Our team watched a film, on the team's screen. A team seat only; a
// press on a film that moved since it was shown does nothing.
import {
  marketingAnswerFilm, type MarketingFilmDone,
} from "@payroll/marketing/marketing";
import { kit } from "../host";
import type { Seat } from "../seat";
import { isTeamSeat, personOf } from "./access";
import { teamRelease } from "./queue";

export type FilmPress = { id: string; client: string; action: string;
  version: number; file: string; press: string; words: string };

export async function answerFilm(seat: Seat, p: FilmPress):
  Promise<MarketingFilmDone | "refused"> {
  if (!isTeamSeat(seat)) return "refused";
  if (p.press !== "goes-on" && p.press !== "not-good") return "refused";
  try {
    const { ports } = await kit();
    const who = personOf(seat);
    const done = await marketingAnswerFilm(ports, p.client, {
      action: p.action, version: p.version, file: p.file, verdict: p.press,
      by: { userId: who.id, name: who.name },
      ...(p.press === "not-good" ? { words: p.words } : {}) });
    if (done === "ok") await teamRelease(seat, p.id);
    return done;
  } catch { return "failed"; }
}
