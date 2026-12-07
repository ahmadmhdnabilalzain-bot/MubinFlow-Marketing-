// A service's key, opened for one call and never kept: it goes into
// the X-Goog-Api-Key header and nowhere else. No refusal, log line
// or record carries its value; a missing one names only the secret.
import type {
  MarketingAdapterCapability, MarketingSecrets,
} from "@payroll/marketing/marketing";

export type Service = "places" | "youtube" | "pagespeed";

/** Where a key is: the host's name for it, and its reference. */
export type KeySlot = { name: string; ref?: string };

export type KeyConfig = {
  secrets: MarketingSecrets;
  cap: MarketingAdapterCapability;
  /** The holder of the operator's keys in Secrets. */
  holder: string;
  slots: Partial<Record<Service, KeySlot>>;
};

export async function openKey(k: KeyConfig, service: Service):
Promise<{ ok: true; key: string } | { ok: false; message: string }> {
  const slot = k.slots[service];
  if (!slot) return { ok: false, message:
    `google ${service} is not connected: no secret is named for it` };
  const missing = { ok: false as const, message:
    `google ${service} is not connected: the secret "${slot.name}" `
    + "is missing" };
  if (!slot.ref) return missing;
  try {
    const r = await k.secrets.open(k.holder, slot.ref, k.cap);
    return r.ok && r.value.length > 0
      ? { ok: true, key: r.value } : missing;
  } catch { return missing; }
}
