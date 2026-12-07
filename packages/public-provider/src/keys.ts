// The token, opened for one call and never kept.
import type { KeyConfig } from "./types";

export async function openToken(k: KeyConfig):
Promise<{ ok: true; token: string } | { ok: false; message: string }> {
  const missing = { ok: false as const, message:
    `the public figures provider is not connected: the secret "${
      k.slot.name}" is missing` };
  if (!k.slot.ref) return missing;
  try {
    const r = await k.secrets.open(k.holder, k.slot.ref, k.cap);
    return r.ok && r.value.length > 0
      ? { ok: true, token: r.value } : missing;
  } catch { return missing; }
}
