// Kling. Sources, read 2026-12-11: Kling's own prompt guide for 3.0
// and 3.0 Omni (kling.ai/blog/kling-ai-prompt-guide, 7 Aug 2026) and
// its API pages (kling.ai/document-api); the 4.0 Omni page is
// summarised in makers-video-kling-minimax.md. From the 3.0 guide:
// plain readable language; subject, visible action, scene, camera in
// everyday words (close-up, slow push-in, tracking), lighting and
// mood; dialogue with the speaker named and the line and its
// delivery kept together; ambience described plainly; in a
// multi-shot prompt the setting first, then shots in order, written
// "[Shot 1: Wide shot]". The 4.0 page gives no shot head form, so
// our head "[Shot 2] " is a reduced numbered form, the size written
// after it as "Medium shot."; whether the label helps is to test.
// Prompt length: 3072 characters (2500 advised) is the 3.0 Omni
// figure; the 4.0 page allows far more (26,000 English, 11,000
// other), so LIMITS.kling is stale for 4.0 (prompt-limits.ts).
// Not found: any fault list; the warping warning below is from our
// samples, not the maker. Wording is ours. MULTI_SHOT allows several
// shots for Kling (prompt-film-check.ts).
import type { Canon } from "./prompt-film-check";
import { plain } from "./prompt-dialect-plain";
import type { FilmDialect } from "./prompt-dialect-types";
import type { FilmSpec, Issue } from "./prompt-types";

function warp(s: FilmSpec, cs: Canon[]): Issue[] {
  const moving = cs.some((c) => c.move !== "locked-off");
  const people = /\b(man|woman|baker|person|child|people|worker)\b/i
    .test(s.shots[0]?.subject ?? "");
  return moving && people ? [{ code: "fault-warp", message: "Kling "
    + "warps a person's outline as the camera passes (our samples, "
    + "not the maker): keep the person still while the camera moves, "
    + "or move one thing at a time" }] : [];
}

export const kling: FilmDialect = {
  ...plain("kling", warp), unverified: false,
  head: (n: number) => `[Shot ${n}] `,
  styleLabel: "Look",
};
