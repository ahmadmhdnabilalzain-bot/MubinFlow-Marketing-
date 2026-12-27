// Every frame of a storyboard is checked before anyone is cast or any
// picture paid for: a scene the people door refuses is said with its
// reason and rewritten, never carried on as nothing.

import { withActions } from './actions.mjs';

/** `check(still)` is the people door's { ok, prompt, why };
 * `rewrite(still, why)` asks the writer again. Returns the shots with
 * `prompt`; throws when a scene stays refused. */
export async function allowedScenes({ shots, check, rewrite, say }) {
  const out = [];
  for (const shot of shots) {
    let still = shot.still, got = check(still);
    for (let n = 0; !got.ok && n < 2; n += 1) {
      say(`shot ${shot.n} refused: ${got.why}; rewriting the scene`);
      still = await withActions({ pieceId: `shot-${shot.n}` },
        () => rewrite(still, got.why));
      got = check(still);
    }
    if (!got.ok) throw new Error(`shot ${shot.n} is still refused: ${
      got.why}`);
    out.push({ ...shot, still, prompt: got.prompt });
  }
  return out;
}
