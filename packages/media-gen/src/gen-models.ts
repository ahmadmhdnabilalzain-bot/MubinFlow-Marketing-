// The one allow-list of generation models (LEDGER 4pa, 4pb, 4pc),
// read from org/gen-models.json. A name not on it is refused at every
// place that picks a model; nothing falls back to another model.
import craft from "../../../org/craft-handover.json";
import list from "../../../org/gen-models.json";
import { isWebsite, WEBSITE_MODEL }
  from "../../../tools/lib/website-picture-rule.mjs";

export type GenKind = "picture" | "video";
type Entry = { id: string; names: string[] };

const ROWS: Record<GenKind, readonly Entry[]> =
  { picture: list.picture, video: list.video };

/** The ids allowed for a kind. */
export const genModelIds = (k: GenKind): string[] =>
  ROWS[k].map((e) => e.id);

/** The allowed id a name belongs to, or undefined. */
export function genModelOf(k: GenKind, name: string): string | undefined {
  return ROWS[k].find((e) => e.names.includes(name))?.id;
}

/** Null when the name is on the list for the kind, else the refusal. */
export function whyNotAllowed(k: GenKind, name: string): string | null {
  if (genModelOf(k, name)) return null;
  return `"${name}" is not an allowed ${k} model: only ${
    genModelIds(k).join(" and ")} (LEDGER ${k === "picture" ? "4zm"
    : "4pa"})`;
}

/** The model for a picture nobody named one for, by its kind (4zm):
 * the craft table's row, or its larger model past what it covers. A
 * website picture is Nano Banana 3 whatever its kind (5cv). */
export function pictureModelFor(job: string | undefined,
  asked: { width?: number | undefined; height?: number | undefined },
  service?: string): string {
  if (isWebsite(service)) return WEBSITE_MODEL;
  if (job !== "people") return craft.defaultModel.picture;
  const p = craft.pictureModels.people;
  const pixels = (asked.width ?? 0) * (asked.height ?? 0);
  return pixels > p.coversPixels ? p.larger : p.model;
}
