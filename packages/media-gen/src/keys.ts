// A provider's key, opened for one call and never kept: it is passed
// to the adapter and goes into one header. No refusal, log line or
// record carries its value, and a missing one names only the secret.
import type { KeyConfig, ProviderId } from "./types";

/** The key for a provider, or the name of the secret that is missing. */
export async function openKey(k: KeyConfig, provider: ProviderId):
Promise<{ ok: true; key: string } | { ok: false; message: string }> {
  const slot = k.slots[provider];
  if (!slot) return { ok: false, message:
    `${provider} is not connected: no secret is named for it` };
  const missing = { ok: false as const, message:
    `${provider} is not connected: the secret "${slot.name}" is missing` };
  if (!slot.ref) return missing;
  try {
    const r = await k.secrets.open(k.holder, slot.ref, k.cap);
    return r.ok && r.value.length > 0
      ? { ok: true, key: r.value } : missing;
  } catch { return missing; }
}

/** The name the host gives a provider's secret, unless it sets its
 * own: `media-<provider>-key`. */
export const defaultSlotName = (provider: ProviderId) =>
  `media-${provider}-key`;
