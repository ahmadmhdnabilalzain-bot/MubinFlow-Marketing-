// The signed-in person's seat: read from the session cookie, asked of
// the Identity port, never from what the cookie says about itself.
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { MarketingSigner } from "@payroll/contract";
import { kit } from "./host";
import type { Reader } from "./access";

export const SESSION_COOKIE = "mf_session";
/** Holds the PKCE verifier between the link sent and the code that
 * comes back: this browser only, ten minutes. */
/** Which platform a sign-in with a platform was started for. */
export const CONNECT_COOKIE = "mf_connect";
export const PKCE_COOKIE = "mf_pkce";

export type Seat = {
  session: string; signer: MarketingSigner;
  /** The client of a client's person; null for the operator. */
  client: string | null; reader: Reader;
};

/** The seat of this request, or null when no one is signed in. */
export async function currentSeat(): Promise<Seat | null> {
  const jar = await cookies();
  const session = jar.get(SESSION_COOKIE)?.value;
  if (!session) return null;
  const k = await kit();
  const r = await k.ports.identity.current(session);
  if (!r.ok && r.code === "unreadable") throw new SeatUnreadable();
  if (!r.ok) return null;
  const { signer, client } = r;
  return { session, signer, client,
    reader: signer.role === "operator" ? "operator" : "client" };
}

/** Whether a person is signed in cannot be read now. It is never taken
 * for signed out, and nothing of theirs is shown on a guess. */
export class SeatUnreadable extends Error {
  constructor() { super("the sessions cannot be read"); }
}

/** Any signed-in person; others go to the sign-in page. While that
 * cannot be told, the page that says so (503), with the session kept. */
export async function requireSeat(): Promise<Seat> {
  const s = await currentSeat().catch((e) => {
    if (e instanceof SeatUnreadable) return "unread" as const;
    throw e;
  });
  if (s === "unread") {
    const at = (await headers()).get("x-mf-back") ?? "/client";
    redirect(`/away?to=${encodeURIComponent(at)}`);
  }
  if (!s) {
    // a sign-in that ran out on a chat leads back to it (5bz)
    const to = (await headers()).get("x-mf-back");
    redirect(to ? `/sign-back?to=${encodeURIComponent(to)}` : "/sign-in");
  }
  return s;
}

/** A client's person (owner or member), for their own client. */
export async function requireClientPerson(): Promise<Seat & {
  client: string }> {
  const s = await requireSeat();
  if (s.reader !== "client" || s.client === null) {
    // the owner's dashboard is not there for the rest of the team
    const { isOwnerSeat } = await import("./owner/access");
    redirect(isOwnerSeat(s) ? "/owner" : "/team/queue");
  }
  return s as Seat & { client: string };
}
