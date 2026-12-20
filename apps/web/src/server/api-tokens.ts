// Bearer tokens for a mobile app, built on the host's own sessions:
// a short-lived access token stands for one session of the Identity
// port; a long-lived refresh token, used once, makes the next pair.
// A device is one sign-in. Only hashes are kept. A refresh token used
// a second time ends its device (it was copied). Held in this
// process, like the scripted codes: a restart signs the devices out.
import { createHash, randomBytes } from "node:crypto";
import type { MarketingSigner } from "@payroll/contract";
import type { Tokens, Devices } from "@payroll/marketing-client-api";
import { kit } from "./host";
import type { Seat } from "./seat";

export const ACCESS_SECONDS = 15 * 60;
export const REFRESH_SECONDS = 30 * 24 * 3600;

type Device = { id: string; name: string; owner: string;
  signer: MarketingSigner; client: string | null; session: string;
  createdAt: string; lastUsedAt: string; refresh: string;
  refreshUntil: number; spent: Set<string> };
type Slot = { devices: Map<string, Device>;
  access: Map<string, { device: string; until: number }>;
  hits: Map<string, number[]> };
const g = globalThis as unknown as { __mubinTokens?: Slot };
const slot = (): Slot => (g.__mubinTokens ??= { devices: new Map(),
  access: new Map(), hits: new Map() });

const sha = (t: string) => createHash("sha256").update(t).digest("hex");
const fresh = (p: string) => `${p}_${randomBytes(32).toString("base64url")}`;
const ownerOf = (s: MarketingSigner, c: string | null) =>
  `${c ?? "-"}/${s.userId}`;

/** True while `key` has made fewer than `max` tries in `ms`. */
export function allow(key: string, max: number, ms: number,
  now = Date.now()): boolean {
  const h = (slot().hits.get(key) ?? []).filter((t) => t > now - ms);
  if (h.length >= max) { slot().hits.set(key, h); return false; }
  slot().hits.set(key, [...h, now]);
  return true;
}

async function open(d: Device): Promise<boolean> {
  const k = await kit();
  const s = k.signIn({ key: d.signer.userId, signer: d.signer,
    client: d.client });
  if (!s.ok) return false;
  k.signOut(d.session);
  d.session = s.session;
  return true;
}

function mint(d: Device, now: number): Tokens {
  const s = slot();
  const refreshToken = fresh("mfr");
  const accessToken = fresh("mfa");
  d.spent.add(d.refresh);
  d.refresh = sha(refreshToken);
  d.refreshUntil = now + REFRESH_SECONDS * 1000;
  for (const [h, a] of s.access) if (a.device === d.id) s.access.delete(h);
  s.access.set(sha(accessToken), { device: d.id,
    until: now + ACCESS_SECONDS * 1000 });
  return { tokenType: "Bearer", accessToken, expiresIn: ACCESS_SECONDS,
    refreshToken, refreshExpiresIn: REFRESH_SECONDS, device: d.id };
}

/** A new device for a person already proved by the e-mailed code. */
export function issue(o: { signer: MarketingSigner; client: string | null;
  session: string; device?: string | undefined }, now = Date.now()):
Tokens {
  const at = new Date(now).toISOString();
  const d: Device = { id: `dev_${randomBytes(6).toString("hex")}`,
    name: o.device ?? "mobile", owner: ownerOf(o.signer, o.client),
    signer: o.signer, client: o.client, session: o.session,
    createdAt: at, lastUsedAt: at, refresh: "", refreshUntil: 0,
    spent: new Set() };
  slot().devices.set(d.id, d);
  return mint(d, now);
}

async function end(id: string) {
  const d = slot().devices.get(id);
  if (!d) return;
  (await kit()).signOut(d.session);
  slot().devices.delete(id);
  for (const [h, a] of slot().access) {
    if (a.device === id) slot().access.delete(h);
  }
}

/** A new pair for a refresh token, or null: expired, unknown, or
 * used before (which ends the device). */
export async function refresh(token: string, now = Date.now()):
Promise<Tokens | null> {
  const h = sha(token);
  for (const d of slot().devices.values()) {
    if (d.spent.has(h)) { await end(d.id); return null; }
    if (d.refresh !== h) continue;
    if (d.refreshUntil < now || !(await open(d))) {
      await end(d.id);
      return null;
    }
    d.lastUsedAt = new Date(now).toISOString();
    return mint(d, now);
  }
  return null;
}

/** Ends the device a refresh token belongs to (also a spent one). */
export async function revokeRefresh(token: string) {
  const h = sha(token);
  for (const d of slot().devices.values()) {
    if (d.refresh === h || d.spent.has(h)) await end(d.id);
  }
}

/** The seat an access token stands for, or null. */
export async function seatOfAccess(token: string, now = Date.now()):
Promise<{ seat: Seat; device: string } | null> {
  const a = slot().access.get(sha(token));
  const d = a ? slot().devices.get(a.device) : undefined;
  if (!a || !d || a.until < now) return null;
  const r = await (await kit()).ports.identity.current(d.session);
  if (!r.ok) return null;
  d.lastUsedAt = new Date(now).toISOString();
  return { device: d.id, seat: { session: d.session, signer: r.signer,
    client: r.client, reader: r.signer.role === "operator"
      ? "operator" : "client" } };
}

export function devicesOf(seat: Seat, current: string | null): Devices {
  const owner = ownerOf(seat.signer, seat.client);
  return { devices: [...slot().devices.values()]
    .filter((d) => d.owner === owner).map((d) => ({ id: d.id,
      name: d.name, createdAt: d.createdAt, lastUsedAt: d.lastUsedAt,
      current: d.id === current })) };
}

/** Signs one of this person's devices out; false when not theirs. */
export async function endDevice(seat: Seat, id: string) {
  const d = slot().devices.get(id);
  if (!d || d.owner !== ownerOf(seat.signer, seat.client)) return false;
  await end(id);
  return true;
}

/** Forgets the tries counted so far (tests only). */
export const forgetTries = () => slot().hits.clear();
