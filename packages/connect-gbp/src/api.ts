// One call as the linked client: an access token (made from the
// refresh token when none is held) in the header, then the call.
import { send, platformWho, type Ans, type Json, type Send }
  from "./call";
import type { GbpCtx } from "./ctx";
import { accessFor } from "./oauth";
import { locName, type Session } from "./session";

/** Calls Google as the client of `s`. The token is made here, so a
 * refusal to make one (a lapsed grant) is the answer. */
export async function asClient(ctx: GbpCtx, client: string, s: Session,
  c: Send): Ans<{ json: Json }> {
  const t = await accessFor(ctx, client, s.refresh);
  if (!t.ok) return t;
  return send(ctx, platformWho(client), t.token, c);
}

/** The address of a path under the linked location, on a v4 host. */
export const under = (host: string, s: Session, tail: string) =>
  `${host}/${locName(s)}/${tail}`;
