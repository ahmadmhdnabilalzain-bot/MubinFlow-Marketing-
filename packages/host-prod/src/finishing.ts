// The finishing engines, by data: the configuration names the ids it
// wants. The FFmpeg draft engine is in this build; a professional
// engine needs a machine and a licence that are not part of it, and
// is reported as not connected until one is joined.
import { marketingEditDraftEngine, type MarketingEditEngine }
  from "@payroll/marketing-edit";
import type { HostConfig } from "./config";
import type { PartBook } from "./parts";

const KNOWN: Record<string, MarketingEditEngine> = {
  draft: marketingEditDraftEngine,
};

/** The engines named, as far as this build has them. */
export function buildEngines(c: HostConfig, parts: PartBook):
Record<string, MarketingEditEngine> {
  const out: Record<string, MarketingEditEngine> = {};
  for (const id of c.finishing.engines) {
    const e = KNOWN[id];
    if (e) { out[id] = e; parts.on(`finishing:${id}`); } else {
      parts.notConnected(`finishing:${id}`, "this engine is not in this "
        + "build; it needs a machine and a licence the host does not hold");
    }
  }
  if (c.finishing.engines.length === 0) parts.off("finishing");
  return out;
}
