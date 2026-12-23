// What the upload routes share: who may send a file (a client's own
// person), the address of the server's own sink for a store that is
// not reached by a signed address of its own, and the plain words of
// a refusal. A large file never passes through here as a whole: the
// browser sends it to the address it is given, and the server only
// answers for it afterwards.
import { NextResponse } from "next/server";
import { currentSeat } from "./seat";

const CLIENT = /^[a-z0-9][a-z0-9-]{1,62}$/;
/** Where a folder or database store points an upload address. */
const SINK = "https://files.example.invalid/upload/";

export const say = (status: number, why: string) => NextResponse.json(
  { ok: false, why }, { status, headers: { "cache-control": "no-store" } });

/** The client of the signed-in person, or the answer that refuses. */
export async function clientOnly(): Promise<
{ client: string; err?: undefined } | { err: NextResponse }> {
  const seat = await currentSeat();
  if (!seat) return { err: say(401, "Sign in to send a file.") };
  if (seat.reader !== "client" || !seat.client
    || !CLIENT.test(seat.client)) {
    return { err: say(403, "Only a client's own people send a file.") };
  }
  return { client: seat.client };
}

type Given = Map<string, { client: string; until: number }>;
const slot = globalThis as unknown as { __mubinUploads?: Given };
const given = () => slot.__mubinUploads ??= new Map();

/** Remembers whom an address of this server's own sink was given to. */
export function giveTo(url: string, client: string, expiresAt: string) {
  if (!url.startsWith(SINK)) return;
  const now = Date.now();
  for (const [token, g] of given()) {
    if (g.until < now) given().delete(token);
  }
  // kept past the store's own expiry, which is the one that refuses
  given().set(url.slice(SINK.length), { client,
    until: Math.max(now, Date.parse(expiresAt)) + 3_600_000 });
}

export const givenTo = (token: string, client: string) =>
  given().get(token)?.client === client;

/** The address the browser sends to: a signed address of the store is
 * kept as it is; the server's own sink is answered by this server. */
export function sendTo(url: string): string {
  return url.startsWith(SINK) ? `/client/upload/${url.slice(SINK.length)}`
    : url;
}
