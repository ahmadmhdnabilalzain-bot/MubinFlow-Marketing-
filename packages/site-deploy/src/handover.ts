// Hand-over and revoke (steps 11 and 12). The note lists, per host,
// exactly what the client deletes and where, and when. The next day
// the agent checks that its own credential no longer works; if it
// still does it says so and tries no other way. The sealed secret is
// forgotten when removal is confirmed, at close, or 30 days after
// hand-over, whichever comes first.
import { type Answer, ok, refuse } from "./answer";
import { type DeployOptions, type HostRef, withHost } from "./credential";
import { HOSTS, type HostType } from "./hosts";

const DAY = 86_400_000;
export const KEEP_DAYS = 30;
export const REMINDER_DAYS = 7;

export type Handover = {
  hostType: HostType; handedOn: string; reminderOn: string;
  revoke: string[]; created: string[]; broadNote?: string;
  neverDone: string[]; nextDayCheckOn: string;
};

const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** `created` lists every user, key or client the agent made, so the
 * client can keep or remove each. No secret appears here. */
export function buildHandover(
  hostType: HostType, handedOn: string, created: string[],
): Handover {
  const h = HOSTS[hostType]; const t = Date.parse(handedOn);
  return { hostType, handedOn, revoke: [...h.revoke], created,
    reminderOn: iso(t + REMINDER_DAYS * DAY),
    nextDayCheckOn: iso(t + DAY),
    ...(h.broad ? { broadNote: "this grant was broader than ideal: "
      + "rotate or remove it now" } : {}),
    neverDone: ["domain owner or contacts", "domain transfer",
      "the authorisation code", "renewals or payments"] };
}

export type Removal =
  | { state: "confirmed" } | { state: "still-active" }
  | { state: "unknown"; why: string };

/** Next-day check: one authenticated read. A rejected token means the
 * access is gone. */
export async function checkRemoval(
  o: DeployOptions, h: HostRef,
): Promise<Answer<{ removal: Removal; tell: string[] }>> {
  const r = await withHost(o, h, async (a) => ({ probe: await a.probe() }));
  if (r.ok) {
    return ok({ removal: { state: "still-active" } as Removal,
      tell: ["client", "operator"] });
  }
  if (r.code === "token-rejected") {
    return ok({ removal: { state: "confirmed" } as Removal, tell: [] });
  }
  if (r.code === "not-connected") {
    return refuse("already-forgotten", "the stored access is already "
      + "deleted", "operator");
  }
  return ok({ removal: { state: "unknown", why: r.message } as Removal,
    tell: [] });
}

/** True when the stored secret must be deleted now. */
export function deleteDue(i: {
  handedOn: string; now: number; closed: boolean; confirmed: boolean;
}): boolean {
  const aged = i.now - Date.parse(i.handedOn) >= KEEP_DAYS * DAY;
  return i.confirmed || i.closed || aged;
}

/** Deletes the stored secret (delete-stored-host-access). */
export async function forgetAccess(
  o: DeployOptions, h: HostRef,
): Promise<Answer> {
  const r = await o.secrets.forget(h.client, h.ref, o.adapter);
  return r.ok ? ok({}) : refuse("forget-failed", "the stored access could "
    + "not be deleted; the operator is told", "operator");
}
