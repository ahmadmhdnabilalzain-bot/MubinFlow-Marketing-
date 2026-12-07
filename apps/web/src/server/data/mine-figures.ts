// My figures: the client's own records, read from the store: each
// target against its path, the days read and not read, each post, the
// week's learning and the alarms. Only the client's person reads it.
import type { FiguresView, Span } from "../../client/figures";
import type { Seat } from "../seat";
import { buildFigures, type Audience } from "./figures-build";
import { loadFigures } from "./figures-load";
import { no, seatFor, yes, type Result } from "./common";

/** The figures of `client` as `audience` may see them. */
export async function figuresFor(seat: Seat, client: string,
  audience: Audience, span: Span): Promise<Result<FiguresView>> {
  const s = await seatFor(seat, client, audience === "operator"
    ? ["operator"] : ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const k = s.value;
  const d = await k.ports.clock.localDate();
  const n = await k.ports.clock.now();
  if (!d.ok || !n.ok) {
    return no("facts-missing", "The clock did not answer.");
  }
  const l = await loadFigures(k, client, d.date, span);
  return yes(buildFigures(l, audience, d.date, n.instant, span));
}

/** The signed-in client's own figures. */
export const figuresOf = (seat: Seat, client: string, span: Span) =>
  figuresFor(seat, client, "client", span);
