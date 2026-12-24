// The live road of the meaning reader: one metered call a piece, on the
// Sonnet the loop drafts with, kept so the same piece is not read twice.
import { claudeAsk } from "./claude-ask.mjs";
import { loopConfig, loopModels } from "./gen-loop-config.mjs";
import { readPiece, settled } from "./meaning-reader.mjs";
import { withUsage } from "./usage.mjs";

/** `(kind, piece) => faults`. `ctx` is what the usage line records. */
export function meaningPort({ ask = claudeAsk, service, ...ctx }) {
  const kept = new Map();
  return async (kind, piece) => {
    const key = `${kind}${JSON.stringify(piece)}`;
    if (!kept.has(key)) {
      kept.set(key, await withUsage({ ...ctx, service,
        role: "quality-reviewer", step: `meaning-${kind}` },
      () => readPiece({ kind, piece, ask,
        model: loopModels(loopConfig()).draft })));
    }
    return kept.get(key);
  };
}

/** An expanded film ask's faults: with the reader joined the word rows are
 * its to judge (5br), and it reads every shot, speaker, guest and place. */
export async function filmSaid(meaning, { faults, film }) {
  const code = meaning ? settled(faults) : faults;
  if (code.length || !meaning) return code;
  return meaning("shots", { scenes: film.shots.map((s) => s.scene),
    speaker: film.speaker?.look, guest: film.guest?.look,
    place: film.place });
}
