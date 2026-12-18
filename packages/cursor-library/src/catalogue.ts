// The catalogue of the library: one row per cursor, for the editor and
// the catalogue unit.
import { MARKETING_CURSORS } from "./cursors";
import { marketingCursorSchemaFor } from "./schema";

export type MarketingCursorRow = {
  id: string; name: string; kind: string; about: string;
  stack: "React + TypeScript + Canvas 2D"; licence: "CC0-1.0";
  exports: ["html", "react", "svelte"]; settings: string[];
};

export const marketingCursorCatalogue = (): MarketingCursorRow[] =>
  MARKETING_CURSORS.map((d) => ({ id: d.id, name: d.name, kind: d.kind,
    about: d.about, stack: "React + TypeScript + Canvas 2D",
    licence: "CC0-1.0", exports: ["html", "react", "svelte"],
    settings: marketingCursorSchemaFor(d).controls.map((c) => c.key) }));
