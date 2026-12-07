// The Secrets vault, sealed at start from the environment's named
// variables. The configuration names each secret and the variable that
// holds it; the value goes into the vault and nowhere else: not into
// a file, a log, a record or an answer. A name whose variable is unset
// or empty is simply not stored, and every part that needs it says so
// by name.
import type {
  MarketingAdapterCapability, MarketingSecrets,
} from "@payroll/marketing/marketing";

/** The purpose of a token or a key. */
export const TOKEN = "platform-token";
/** The purpose of the payment provider's keys. */
export const PAY = "payment-provider";

export type Vault = {
  /** The reference of a secret by its name, or undefined. */
  ref(name: string | undefined): string | undefined;
  /** Whether a secret is stored. */
  has(name: string | undefined): boolean;
  /** Names asked for that are not stored. */
  missing: string[];
  /** Opens a secret for the host's own adapters. */
  open(name: string | undefined): Promise<string | null>;
};

/** The adapter capability that covers each purpose. */
export type Adapters = Record<string, MarketingAdapterCapability>;

/** Seals every named secret that has a value in `env`. */
export async function sealVault(secrets: MarketingSecrets,
  caps: Adapters, holder: string, names: Record<string, string>,
  env: Record<string, string | undefined>,
  purposeOf: (name: string) => string): Promise<Vault> {
  const refs = new Map<string, { ref: string; purpose: string }>();
  const missing: string[] = [];
  for (const [name, variable] of Object.entries(names)) {
    const value = env[variable]?.trim();
    const purpose = purposeOf(name);
    if (!value) { missing.push(name); continue; }
    const s = await secrets.seal(holder, { purpose, value });
    if (s.ok) refs.set(name, { ref: s.ref, purpose });
    else missing.push(name);
  }
  return {
    ref: (n) => (n ? refs.get(n)?.ref : undefined),
    has: (n) => !!n && refs.has(n), missing,
    open: async (n) => {
      const h = n ? refs.get(n) : undefined;
      const cap = h ? caps[h.purpose] : undefined;
      if (!h || !cap) return null;
      const r = await secrets.open(holder, h.ref, cap);
      return r.ok ? r.value : null;
    },
  };
}
