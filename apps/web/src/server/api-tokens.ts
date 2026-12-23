// Bearer tokens for a mobile app, built on the host's own sessions:
// a short-lived access token stands for one session of the Identity
// port; a long-lived refresh token, used once, makes the next pair.
// A device is one sign-in. Only hashes are kept. A refresh token used
// a second time ends its device (it was copied). The records are in
// the shared store: the host's Postgres when there is one, so every
// process sees the same devices; memory otherwise.
import { createHash, randomBytes } from "node:crypto";
import type { MarketingSigner } from "@payroll/contract";
import type { Tokens, Devices } from "@payroll/marketing-client-api";
import { kit } from "./host";
import { sharedKv } from "./shared-kv";
import { personOf } from "./sign-in-core";
import type { Seat } from "./seat";

export const ACCESS_SECONDS = 15 * 60;
export const REFRESH_SECONDS = 30 * 24 * 3600;

type Device = { id: string; name: string; owner: string;
  email: string;
  signer: MarketingSigner; client: string | null; session: string;
  createdAt: string; lastUsedAt: string; refresh: string;
  access: string; refreshUntil: number };
const DEV = "api-device", RT = "api-refresh", SPENT = "api-spent",
  AT = "api-access", ENDED = "api-ended";

const sha = (t: string) => createHash("sha256").update(t).digest("hex");
const fresh = (p: string) => `${p}_${randomBytes(32).toString("base64url")}`;
const ownerOf = (s: MarketingSigner, c: string | null) =>
  `${c ?? "-"}/${s.userId}`;
const load = async (id: string): Promise<Device | undefined> => {
  const v = await (await sharedKv()).get(DEV, id);
  return v ? JSON.parse(v) as Device : undefined;
};
const save = async (d: Device) =>
  (await sharedKv()).put(DEV, d.id, JSON.stringify(d));

/** The directory still knows the person, for the same client. */
async function stillThere(d: Device): Promise<boolean> {
  const found = d.email ? await personOf(d.email) : null;
  if (!found || found.client !== d.client
    || found.signer.userId !== d.signer.userId) return false;
  d.signer = found.signer;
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

/** Gives the device a new pair; the old access token goes. */
async function mint(d: Device, now: number): Promise<Tokens | null> {
  const kv = await sharedKv();
  const refreshToken = fresh("mfr");
  const accessToken = fresh("mfa");
  if (d.access) await kv.del(AT, d.access);
  d.refresh = sha(refreshToken);
  d.access = sha(accessToken);
  d.refreshUntil = now + REFRESH_SECONDS * 1000;
  await save(d);
  await kv.put(RT, d.refresh, d.id);
  await kv.put(AT, d.access, JSON.stringify({ device: d.id,
    until: now + ACCESS_SECONDS * 1000 }));
  // the device was ended while this pair was made: take it all back
  if (await kv.get(ENDED, d.id)) {
    await kv.del(DEV, d.id);
    await kv.del(RT, d.refresh);
    await kv.del(AT, d.access);
    return null;
  }
  if (Math.random() < 0.01) {
    await kv.sweep(SPENT, now - (REFRESH_SECONDS + 3600) * 1000);
    await kv.sweep(ENDED, now - (REFRESH_SECONDS + 3600) * 1000);
    await kv.sweep(AT, now - 3600_000);
  }
  return { tokenType: "Bearer", accessToken, expiresIn: ACCESS_SECONDS,
    refreshToken, refreshExpiresIn: REFRESH_SECONDS, device: d.id };
}

/** A new device for a person already proved by the e-mailed code. */
export async function issue(o: { signer: MarketingSigner;
  email: string; client: string | null; session: string;
  device?: string | undefined },
now = Date.now()): Promise<Tokens> {
  const at = new Date(now).toISOString();
  const d: Device = { id: `dev_${randomBytes(6).toString("hex")}`,
    name: o.device ?? "mobile", owner: ownerOf(o.signer, o.client),
    email: o.email, signer: o.signer, client: o.client, session: o.session,
    createdAt: at, lastUsedAt: at, refresh: "", access: "",
    refreshUntil: 0 };
  return (await mint(d, now))!;
}

async function end(id: string) {
  const kv = await sharedKv();
  await kv.put(ENDED, id, "1");
  const d = await load(id);
  if (!d) return;
  (await kit()).signOut(d.session);
  await kv.del(DEV, id);
  if (d.refresh) await kv.del(RT, d.refresh);
  if (d.access) await kv.del(AT, d.access);
}

/** A new pair for a refresh token, or null: expired, unknown, or
 * used before (which ends the device). The token is taken in one
 * step, so two requests with it cannot both get a pair. */
export async function refresh(token: string, now = Date.now()):
Promise<Tokens | null> {
  const kv = await sharedKv();
  const h = sha(token);
  // the directory is read before the token is spent: a read that fails
  // leaves the token good for another try
  const held = await kv.get(RT, h);
  const seen = held ? await load(held) : undefined;
  const known = seen ? await stillThere(seen) : false;
  const id = await kv.take(RT, h, SPENT);
  if (!id) {
    const old = await kv.get(SPENT, h);
    if (old) await end(old);
    return null;
  }
  const d = await load(id);
  if (!d) return null;
  if (seen) d.signer = seen.signer;
  if (d.refreshUntil < now || !known || !(await open(d))) {
    await end(d.id);
    return null;
  }
  // ended meanwhile (a second use of the token): no pair
  if (!(await load(id))) return null;
  d.lastUsedAt = new Date(now).toISOString();
  return mint(d, now);
}

/** Ends the device a refresh token belongs to (also a spent one). */
export async function revokeRefresh(token: string) {
  const kv = await sharedKv();
  const h = sha(token);
  const id = (await kv.get(RT, h)) ?? (await kv.get(SPENT, h));
  if (id) await end(id);
}

/** The seat an access token stands for, or null. */
export async function seatOfAccess(token: string, now = Date.now()):
Promise<{ seat: Seat; device: string } | null> {
  const kv = await sharedKv();
  const raw = await kv.get(AT, sha(token));
  const a = raw ? JSON.parse(raw) as { device: string; until: number }
    : undefined;
  const d = a ? await load(a.device) : undefined;
  if (!a || !d || a.until < now) return null;
  const r = await (await kit()).ports.identity.current(d.session);
  if (!r.ok) return null;
  if (now - Date.parse(d.lastUsedAt) > 60_000) {
    d.lastUsedAt = new Date(now).toISOString();
    await save(d);
  }
  return { device: d.id, seat: { session: d.session, signer: r.signer,
    client: r.client, reader: r.signer.role === "operator"
      ? "operator" : "client" } };
}

export async function devicesOf(seat: Seat, current: string | null):
Promise<Devices> {
  const owner = ownerOf(seat.signer, seat.client);
  const ids = await (await sharedKv()).keys(DEV);
  const all = await Promise.all(ids.map(load));
  return { devices: all.filter((d): d is Device => !!d
    && d.owner === owner).map((d) => ({ id: d.id, name: d.name,
    createdAt: d.createdAt, lastUsedAt: d.lastUsedAt,
    current: d.id === current })) };
}

/** Signs one of this person's devices out; false when not theirs. */
export async function endDevice(seat: Seat, id: string) {
  const d = await load(id);
  if (!d || d.owner !== ownerOf(seat.signer, seat.client)) return false;
  await end(id);
  return true;
}

export { allow, forgetTries } from "./rate-limit";
