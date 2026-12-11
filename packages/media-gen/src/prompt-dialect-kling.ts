// Kling (3.0 and 4.0): one shot per clip; the catalogue gives modes,
// lengths and reference counts, the samples one fault: subtle warping
// along a shoulder when the camera passes a moving person.
import type { Canon } from "./prompt-film-check";
import { plain } from "./prompt-dialect-plain";
import type { FilmSpec, Issue } from "./prompt-types";

function warp(s: FilmSpec, cs: Canon[]): Issue[] {
  const moving = cs.some((c) => c.move !== "locked-off");
  const people = /\b(man|woman|baker|person|child|people|worker)\b/i
    .test(s.shots[0]?.subject ?? "");
  return moving && people ? [{ code: "fault-warp", message: "Kling "
    + "warps a person's outline as the camera passes: keep the person "
    + "still while the camera moves, or move one thing at a time" }]
    : [];
}

export const kling = plain("kling", warp);
