// The sign-in state of the Google Ads and Threads sign-ins: it names
// the client, the seat that asked and the minute it ends, and is signed
// with the application's secret, so no other client, seat or host can
// finish it and nothing has to be kept. The code a platform sends back
// is its own once-only, so a replay gets no second grant.
import { createHmac, timingSafeEqual } from "node:crypto";

const MINUTES = 10;
const sign = (secret: string, body: string) =>
  createHmac("sha256", secret).update(body).digest("base64url");

export function makeState(secret: string, client: string, seat: string,
  now: number): string {
  const body = Buffer.from(JSON.stringify([client, seat,
    now + MINUTES * 60_000])).toString("base64url");
  return `${body}.${sign(secret, body)}`;
}

/** True when this state was made here for this client and seat and has
 * not run out. */
export function stateOk(secret: string, state: unknown, client: string,
  seat: unknown, now: number): boolean {
  if (typeof state !== "string" || typeof seat !== "string") return false;
  const [body, mac, more] = state.split(".");
  if (!body || !mac || more !== undefined) return false;
  const want = Buffer.from(sign(secret, body)), got = Buffer.from(mac);
  if (want.length !== got.length || !timingSafeEqual(want, got)) {
    return false;
  }
  try {
    const [c, s, until] = JSON.parse(Buffer.from(body, "base64url")
      .toString("utf8")) as [string, string, number];
    return c === client && s === seat && now < until;
  } catch { return false; }
}
