// In-memory files: content-addressed, so the same bytes for the same
// client and purpose have the same reference.
import { createHash, randomBytes } from "node:crypto";
import { MarketingFileRef } from "@payroll/contract";
import {
  MARKETING_FILE_MAX_BYTES, MARKETING_FILE_PURPOSES,
  MARKETING_PUBLIC_PURPOSES, marketingGuard, marketingOk, marketingRefuse,
  type MarketingClock, type MarketingFiles,
} from "../ports";

const EXT = /^[a-z0-9]{1,8}$/;

/** Makes an in-memory file store; addresses expire by `clock`. */
export function marketingMemoryFiles(clock: MarketingClock):
MarketingFiles {
  const files = new Map<string, Uint8Array>();
  const addresses = new Map<string, { ref: string; until: number }>();
  const own = (client: string, ref: string) => ref.startsWith(`${client}/`);
  const port: MarketingFiles = {
    put: async (client, { purpose, bytes, extension }) => {
      const ext = extension ?? "bin";
      if (!MARKETING_FILE_PURPOSES.includes(purpose) || !EXT.test(ext)
        || !(bytes instanceof Uint8Array)
        || bytes.length > MARKETING_FILE_MAX_BYTES) {
        return marketingRefuse("invalid-input", "purpose, type or size");
      }
      const h = createHash("sha256").update(bytes).digest("hex").slice(0, 24);
      const ref = `${client}/${purpose}/${h}.${ext}`;
      if (!MarketingFileRef.safeParse(ref).success) {
        return marketingRefuse("invalid-input", "not a safe file name");
      }
      files.set(ref, new Uint8Array(bytes));
      return marketingOk({ ref });
    },
    read: async (client, ref) => {
      if (!own(client, ref)) {
        return marketingRefuse("client-mismatch", "another client's file");
      }
      const b = files.get(ref);
      return b ? marketingOk({ bytes: new Uint8Array(b) })
        : marketingRefuse("not-found", "no such file");
    },
    publicAddress: async (client, ref, ttl) => {
      if (!own(client, ref)) {
        return marketingRefuse("client-mismatch", "another client's file");
      }
      const purpose = ref.split("/")[1] ?? "";
      if (!files.has(ref)) return marketingRefuse("not-found", "no file");
      if (!MARKETING_PUBLIC_PURPOSES.includes(purpose)
        || !Number.isInteger(ttl) || ttl < 1 || ttl > 86_400) {
        return marketingRefuse(MARKETING_PUBLIC_PURPOSES.includes(purpose)
          ? "invalid-input" : "not-public", "no public address for this");
      }
      const now = await clock.now();
      if (!now.ok) return marketingRefuse("invalid-input", "no clock");
      const until = Date.parse(now.instant) + ttl * 1000;
      const token = randomBytes(12).toString("base64url");
      addresses.set(token, { ref, until });
      return marketingOk({ url: `https://files.example.invalid/${token}`,
        expiresAt: new Date(until).toISOString() });
    },
    remove: async (client, ref) => {
      if (!own(client, ref)) {
        return marketingRefuse("client-mismatch", "another client's file");
      }
      if (!files.delete(ref)) {
        return marketingRefuse("not-found", "no such file");
      }
      for (const [t, a] of addresses) if (a.ref === ref) addresses.delete(t);
      return marketingOk();
    },
  };
  return marketingGuard(port, "invalid-input");
}
