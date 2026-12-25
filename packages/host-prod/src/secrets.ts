// The Secrets port for a host of several processes. A client's token
// is sealed (AES-256-GCM, a key derived from a master key in the
// environment and from the client) and kept as cipher text in the
// database, so the worker that publishes can open what the application
// sealed at sign-in. The operator's own keys, sealed at start from the
// environment, stay in each process's memory and are never written.
import {
  createCipheriv, createDecipheriv, createHmac, randomBytes,
} from "node:crypto";
import { MarketingSecretRef } from "@payroll/contract";
import {
  marketingGuard, marketingHolds, marketingMayOpen, marketingOk,
  marketingRefuse, type MarketingSecrets,
} from "@payroll/marketing/marketing";
import type { SqlRunner } from "@payroll/marketing-host-pg";

const PURPOSE = /^[a-z0-9-]{1,40}$/;

/** The purposes of a client's own access: a host login and an
 * integration key, sealed by the secure form, opened for one call. The
 * adapter capability of the memory host names two purposes only; the
 * database port, which is the host's, adds these two for it. */
export const SITE_PURPOSES = ["site-host", "site-integration"] as const;

/** The master key from its variable: 64 hex digits or 32 bytes in
 * base64; null if it is not set or is not a key. */
export function masterKey(v: string | undefined): Buffer | null {
  if (!v) return null;
  const b = /^[0-9a-f]{64}$/i.test(v.trim()) ? Buffer.from(v.trim(), "hex")
    : Buffer.from(v.trim(), "base64");
  return b.length === 32 ? b : null;
}

/** One sealing for all that is kept of a client's: AES-256-GCM under a
 * key derived from the master key and the client. */
export function sealing(master: Buffer) {
  const key = (client: string) =>
    createHmac("sha256", master).update(client).digest();
  return {
    seal(client: string, value: string) {
      const iv = randomBytes(12);
      const c = createCipheriv("aes-256-gcm", key(client), iv);
      const data = Buffer.concat([c.update(value, "utf8"), c.final()]);
      return { iv: iv.toString("base64"),
        tag: c.getAuthTag().toString("base64"),
        data: data.toString("base64") };
    },
    open(client: string, s: { iv: string; tag: string; data: string }) {
      const d = createDecipheriv("aes-256-gcm", key(client),
        Buffer.from(s.iv, "base64"));
      d.setAuthTag(Buffer.from(s.tag, "base64"));
      return Buffer.concat([d.update(Buffer.from(s.data, "base64")),
        d.final()]).toString("utf8");
    },
  };
}

/** Sealed secrets in the database. */
export function pgSecrets(db: SqlRunner, master: Buffer,
  now: () => string): MarketingSecrets {
  const sealed = sealing(master);
  const denied = () => marketingRefuse("not-permitted",
    "no capability for it");
  const gone = (c: "not-found" | "client-mismatch") => marketingRefuse(c,
    c === "not-found" ? "no such secret" : "another client's secret");
  const row = async (ref: string) => (await db.query("select client, "
    + "purpose, iv, tag, data from host_secrets where ref = $1", [ref]))
    .rows[0];
  const check = async (client: string, ref: string,
    cap: Parameters<MarketingSecrets["open"]>[2]) => {
    if (!marketingHolds(cap, "adapter")) return { no: denied() };
    const s = await row(ref);
    if (!s) return { no: gone("not-found") };
    if (String(s.client) !== client) return { no: gone("client-mismatch") };
    const purpose = String(s.purpose);
    if (!marketingMayOpen(cap, purpose) && !(SITE_PURPOSES as readonly
      string[]).includes(purpose)) return { no: denied() };
    return { s: s as Record<string, string> };
  };
  const port: MarketingSecrets = {
    seal: async (client, { purpose, value }) => {
      if (!PURPOSE.test(purpose) || typeof value !== "string"
        || value.length < 1 || value.length > 4096) {
        return marketingRefuse("invalid-input", "purpose or value");
      }
      const s = sealed.seal(client, value);
      const ref = `secret:${purpose}:${randomBytes(12).toString("base64url")}`;
      if (!MarketingSecretRef.safeParse(ref).success) {
        return marketingRefuse("invalid-input", "purpose");
      }
      await db.query("insert into host_secrets values ($1,$2,$3,$4,$5,$6,"
        + "$7)", [ref, client, purpose, s.iv, s.tag, s.data, now()]);
      return marketingOk({ ref });
    },
    open: async (client, ref, cap) => {
      const { no, s } = await check(client, ref, cap);
      if (no || !s) return no!;
      const value = sealed.open(client,
        { iv: s.iv!, tag: s.tag!, data: s.data! });
      return marketingOk({ value });
    },
    forget: async (client, ref, cap) => {
      const { no } = await check(client, ref, cap);
      if (no) return no;
      await db.query("delete from host_secrets where ref = $1", [ref]);
      return marketingOk();
    },
  };
  return marketingGuard(port, "invalid-input");
}

/** One port from two: the operator's holder goes to `operator` (the
 * memory vault), every other client to `clients` (the database). */
export function routedSecrets(holder: string, operator: MarketingSecrets,
  clients: MarketingSecrets): MarketingSecrets {
  const to = (c: string) => c === holder ? operator : clients;
  return {
    seal: (c, i) => to(c).seal(c, i),
    open: (c, r, cap) => to(c).open(c, r, cap),
    forget: (c, r, cap) => to(c).forget(c, r, cap),
  };
}
