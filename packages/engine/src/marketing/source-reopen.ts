// A document that waits for a source (the research dossier, where the
// leaders' figures could not be read) is made again, as the next
// version, once a source can read: a link or a token has arrived.
import type { MarketingArtifactId } from "@payroll/contract";
import { marketingCatalogueEntry } from "./common";
import type { MarketingStep } from "./lifecycle-moves";

/** A document as the reopening reads it. */
export type SourceWaiting = {
  artifact: MarketingArtifactId; version: number; status: string;
  period?: string | undefined; key?: string | undefined;
  waitsForSource?: boolean | undefined;
};

const DONE = ["signed-off", "released"];

/** The start of the next version of each signed document that waits for
 * a source, when a source can read now. Nothing otherwise. */
export function marketingSourceReopens(live: readonly SourceWaiting[],
  sourceReady: boolean | undefined): MarketingStep[] {
  if (sourceReady !== true) return [];
  return live.flatMap((d) => {
    const e = marketingCatalogueEntry(d.artifact);
    if (d.waitsForSource !== true || !DONE.includes(d.status) || !e) {
      return [];
    }
    return [{ kind: "start" as const, artifact: d.artifact,
      version: d.version + 1, ...(d.period === undefined ? {}
        : { period: d.period }), ...(d.key === undefined ? {}
        : { key: d.key }), by: e.producer }];
  });
}
