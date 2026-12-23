// What the upload routes share: who may send a file (a client's own
// person), the address of the server's own sink for a store that is
// not reached by a signed address of its own, and the plain words of
// a refusal. A large file never passes through here as a whole: the
// browser sends it to the address it is given, and the server only
// answers for it afterwards.
import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { currentSeat } from "./seat";
import { sharedKv } from "./shared-kv";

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

const OWNERS = "upload-owner";
/** Kept well past the store's own expiry, which is the one that refuses. */
const KEPT_MS = 2 * 3600_000;

const hashed = (token: string) =>
  createHash("sha256").update(token).digest("hex");

const later = () => say(503, "Please try again in a moment.");

/** Remembers whom an address of this server's own sink was given to, in
 * the store every copy of the server reads; or says to try again. */
export async function giveTo(url: string, client: string):
Promise<NextResponse | null> {
  if (!url.startsWith(SINK)) return null;
  try {
    const kv = await sharedKv();
    await kv.sweep(OWNERS, Date.now() - KEPT_MS);
    await kv.put(OWNERS, hashed(url.slice(SINK.length)), client);
    return null;
  } catch (e) {
    console.error("upload owner not kept", e);
    return later();
  }
}

/** Null when the address was given to this client, else the refusal. */
export async function notGivenTo(token: string, client: string):
Promise<NextResponse | null> {
  let owner: string | undefined;
  try {
    owner = await (await sharedKv()).get(OWNERS, hashed(token));
  } catch (e) {
    console.error("upload owner not read", e);
    return later();
  }
  return owner === client ? null
    : say(403, "This upload address is not yours, or has expired.");
}

/** The address the browser sends to: a signed address of the store is
 * kept as it is; the server's own sink is answered by this server. */
export function sendTo(url: string): string {
  return url.startsWith(SINK) ? `/client/upload/${url.slice(SINK.length)}`
    : url;
}
