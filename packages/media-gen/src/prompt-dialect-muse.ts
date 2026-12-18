// Muse Video 2.0 (Meta), written as sheet B. Request fields from the
// connector's models_get, read 2026-12-18: mode, duration (4 to 30 s,
// whole seconds), aspect ratio, and references by role. Sound is
// native and has no field. No maker prompting guide was read, so the
// wording is the shared sheet-B form and the dialect says so.
import { sheetB } from "./prompt-dialect-sheet-b";
import type { FilmDialect } from "./prompt-dialect-types";

export const muse: FilmDialect = {
  ...sheetB("muse", (n) => `Shot ${n} `),
  unverified: true,
  fields: (s) => s.mode === "edit"
    ? { mode: "video_edit", aspect_ratio: s.aspect }
    : { mode: s.mode === "extend" ? "video_extend" : "generate",
      duration: s.seconds, aspect_ratio: s.aspect },
};
