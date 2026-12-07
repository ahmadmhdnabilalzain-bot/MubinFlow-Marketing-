// My figures. The daily records come from another unit; until they
// exist this draws from a made-up series, and the page says so.
import {
  FIGURE_KINDS, madeUpMonth, monthVerdict, type FigureDay, type FigureKind,
  type PostFigures,
} from "../../client/figures";
import type { Seat } from "../seat";
import { seatFor, yes, type Result } from "./common";

export type FiguresView = {
  period: string; made: true; elapsed: number;
  series: Record<FigureKind, FigureDay[]>;
  verdict: Record<FigureKind, ReturnType<typeof monthVerdict>>;
  posts: PostFigures[];
};

const BASE: Record<FigureKind, [number, number, number]> = {
  profileVisits: [500, 800, 1.04], reach: [4000, 7000, 0.88],
  engagement: [220, 330, 0.7] };

/** The made-up month of the signed-in client. */
export async function figuresOf(seat: Seat, client: string):
  Promise<Result<FiguresView>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const d = await s.value.ports.clock.localDate();
  const date = d.ok ? d.date : "2026-12-06";
  const period = date.slice(0, 7);
  const elapsed = Math.min(Number(date.slice(8, 10)), 28);
  const series = {} as Record<FigureKind, FigureDay[]>;
  FIGURE_KINDS.forEach((kind, n) => {
    const [baseline, target30, lift] = BASE[kind];
    series[kind] = madeUpMonth({ kind, start: `${period}-01`, days: 30,
      elapsed, baseline, target30, lift, seed: 11 + n });
  });
  const verdict = Object.fromEntries(FIGURE_KINDS.map((k) =>
    [k, monthVerdict(series[k])])) as FiguresView["verdict"];
  const posts: PostFigures[] = [
    { id: "p1", title: "Morning bake, reel", platform: "instagram",
      postedAt: `${period}-02T07:30:00+04:00`, reach: 2400,
      engagement: 190, profileVisits: 61 },
    { id: "p2", title: "Weekend offer, carousel", platform: "instagram",
      postedAt: `${period}-04T12:00:00+04:00`, reach: 1700,
      engagement: 96, profileVisits: 38 },
    { id: "p3", title: "Behind the oven, film", platform: "tiktok",
      postedAt: `${period}-05T18:00:00+04:00`, reach: 5200,
      engagement: 310, profileVisits: 84 }];
  return yes({ period, made: true, elapsed, series, verdict, posts });
}
