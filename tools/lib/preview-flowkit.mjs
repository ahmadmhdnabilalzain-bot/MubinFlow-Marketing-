// Kit for the tests that need a concept preview on the order (LEDGER
// 4qe): `make concept-preview` run through the real command, with the
// one-concept maker and judge replaced by a fake that answers from a
// table. Nothing is paid and no browser is reached.
import { run } from './concept-flow-kit.mjs';

/** A previewOne that answers `outcomes[concept id]` ('passed' by
 * default), with the paths a real run records. */
export const fakeOne = (outcomes = {}) => async (c) => {
  const outcome = outcomes[c.id] ?? 'passed';
  const at = `docs/concept-preview/${c.id}`;
  const shot = outcome === 'passed' || outcome === 'held-shot';
  return { concept: c.id, headline: c.headline, page: `${at}/index.html`,
    ...(shot ? { desktop: `${at}/capture/desktop.png`,
      phone: `${at}/capture/phone.png`, verdict: `${at}/verdict.json` }
      : {}),
    outcome: outcome === 'passed' ? 'passed' : 'held',
    reasons: outcome === 'passed' ? [] : ['it fell short of the reference '
      + 'list on type (ours 3, the floor 5)'], rounds: 1, costUsd: 0.1 };
};

/** `make concept-preview` on a prepared order, through the real command. */
export const previewed = (w, outcomes, deps = {}) => run('make', w.file,
  'concept-preview', { ...w.o, model: 'claude-sonnet-5-5' },
  { previewOne: fakeOne(outcomes), ...deps });
