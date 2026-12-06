// In-memory secrets, sealed with AES-256-GCM under a key made for
// each host and client. The key and the cipher text never leave this
// closure; `open` is the only way to a value, and it asks for the
// adapter capability that covers the purpose.
import {
  createCipheriv, createDecipheriv, createHmac, randomBytes,
} from "node:crypto";
import { MarketingSecretRef } from "@payroll/contract";
import {
  marketingGuard, marketingHolds, marketingMayOpen, marketingOk,
  marketingRefuse, type MarketingSecrets,
} from "../ports";

const PURPOSE = /^[a-z0-9-]{1,40}$/;

type Sealed = { client: string; purpose: string; iv: Buffer;
  tag: Buffer; data: Buffer };

/** Makes an empty secrets vault with a fresh master key. */
export function marketingMemorySecrets(): MarketingSecrets {
  const master = randomBytes(32);
  const vault = new Map<string, Sealed>();
  const keyFor = (client: string) =>
    createHmac("sha256", master).update(client).digest();
  const denied = () => marketingRefuse("not-permitted",
    "no capability for it");
  const refuse = (c: "not-found" | "client-mismatch") =>
    marketingRefuse(c, c === "not-found"
      ? "no such secret" : "another client's secret");
  const port: MarketingSecrets = {
    seal: async (client, { purpose, value }) => {
      if (!PURPOSE.test(purpose) || typeof value !== "string"
        || value.length < 1 || value.length > 4096) {
        return marketingRefuse("invalid-input", "purpose or value");
      }
      const iv = randomBytes(12);
      const c = createCipheriv("aes-256-gcm", keyFor(client), iv);
      const data = Buffer.concat([c.update(value, "utf8"), c.final()]);
      const ref = `secret:${purpose}:${randomBytes(12).toString("base64url")}`;
      if (!MarketingSecretRef.safeParse(ref).success) {
        return marketingRefuse("invalid-input", "purpose");
      }
      vault.set(ref, { client, purpose, iv, tag: c.getAuthTag(), data });
      return marketingOk({ ref });
    },
    open: async (client, ref, cap) => {
      if (!marketingHolds(cap, "adapter")) return denied();
      const s = vault.get(ref);
      if (!s) return refuse("not-found");
      if (s.client !== client) return refuse("client-mismatch");
      if (!marketingMayOpen(cap, s.purpose)) return denied();
      const d = createDecipheriv("aes-256-gcm", keyFor(client), s.iv);
      d.setAuthTag(s.tag);
      const value = Buffer.concat([d.update(s.data), d.final()])
        .toString("utf8");
      return marketingOk({ value });
    },
    forget: async (client, ref, cap) => {
      if (!marketingHolds(cap, "adapter")) return denied();
      const s = vault.get(ref);
      if (!s) return refuse("not-found");
      if (s.client !== client) return refuse("client-mismatch");
      if (!marketingMayOpen(cap, s.purpose)) return denied();
      vault.delete(ref);
      return marketingOk();
    },
  };
  return marketingGuard(port, "invalid-input");
}
