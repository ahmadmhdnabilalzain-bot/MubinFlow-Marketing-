// The one allow-list of generation models (LEDGER 4pa, 4pb, 4pc),
// read from org/gen-models.json. A name not on it is refused at every
// place that picks a model; nothing falls back to another model.
import list from "../../../org/gen-models.json";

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
    genModelIds(k).join(" and ")} (LEDGER ${k === "picture" ? "4pc"
    : "4pa"})`;
}
