// What the store hand-off tells retention: our copy is read back and
// hashed, so the provider's copy is deleted only if ours matches.
import type { MarketingFiles, MarketingMediaRequest }
  from "@payroll/marketing/marketing";
import { hashBytes } from "./retain-run";
import type { Delivered } from "./retain-types";
import type { GeneratingMediaOptions, Made, ProviderId } from "./types";

/** The delivered file as retention reads it. A copy that cannot be
 * read back is given a blank hash, so it counts as not verified. */
export async function deliveredOf(o: GeneratingMediaOptions,
  client: string, r: MarketingMediaRequest,
  p: { adapter: { provider: ProviderId } }, made: Made, ref: string):
  Promise<Delivered> {
  const back = await readBack(o.files, client, ref);
  return { provider: p.adapter.provider,
    requestId: made.providerRequestId as string, piece: r.piece,
    stepId: r.stepId, storeKeepDays: o.storeKeepDays ?? 365,
    copies: [{ ref, providerHash: hashBytes(made.bytes),
      storedHash: back ? hashBytes(back) : "" }] };
}

async function readBack(f: MarketingFiles, client: string, ref: string):
Promise<Uint8Array | null> {
  try {
    const g = await f.read(client, ref);
    return g.ok ? g.bytes : null;
  } catch { return null; }
}
