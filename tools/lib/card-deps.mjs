// The card steps' paid seams for a live worker (LEDGER 4yg, 4yh, 4lc):
// Claude for the writers and the reader, Nano Banana for the pictures,
// the flow's own `make` for the picked card. A test or a rehearsal
// passes its own `cards` stand-ins instead.
import { claudeAsk } from './claude-ask.mjs';
import { modelsOf } from './cards-command.mjs';
import { readerModel } from './card-preview-command.mjs';
import { makeImage } from './preview-image.mjs';
import { expandViaFlow } from './card-expand-live.mjs';

/** Where a maker set holds the card seams: a symbol, so code that walks
 * the set's steps never takes them for a maker. */
export const CARDS = Symbol.for('mubinflow.card-seams');

/** The card seams of a maker set, or undefined when it is dry. */
export function cardDeps(deps = {}) {
  if (deps.cards) return deps.cards;
  if (!deps.live) return undefined;
  return { live: true, jobsRoot: deps.jobsRoot, brandDir: deps.brandDir,
    screensDir: deps.screensDir, models: modelsOf(),
    readerModel: readerModel(), ask: claudeAsk, direct: true,
    image: (a) => makeImage(a), expand: expandViaFlow };
}
