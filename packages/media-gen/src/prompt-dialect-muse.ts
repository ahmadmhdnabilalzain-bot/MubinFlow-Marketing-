// Muse Video 2.0 (Meta), written as sheet B and in line with Meta's
// prompting guide and fal's pages, read 2026-12-22
// (docs/benchmarks/makers/video-muse.md): say what is in the picture,
// never a ban list, since naming an unwanted thing can bring it in.
// Request fields from the connector's models_get, read 2026-12-18.
import { sheetB } from "./prompt-dialect-sheet-b";
import type { FilmDialect } from "./prompt-dialect-types";

export const MUSE_REALISM = "Skin keeps its pores, fine lines and uneven "
  + "tone; eyes catch the light; hair moves in strands; hands carry weight; "
  + "cloth folds; people and things move at real speed.";

export const muse: FilmDialect = {
  ...sheetB("muse", (n) => `Shot ${n} `),
  // in place of the shared ban lines
  noText: "Every surface is plain and unmarked.",
  extra: (s) => `${s.shots.length > 1 ? "Hard cuts between shots. "
    : ""}${MUSE_REALISM}`,
  fields: (s) => s.mode === "edit"
    ? { mode: "video_edit", aspect_ratio: s.aspect }
    : { mode: s.mode === "extend" ? "video_extend" : "generate",
      duration: s.seconds, aspect_ratio: s.aspect },
};
