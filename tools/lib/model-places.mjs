// The only places a Claude model may be chosen other than by the agent's
// own line in org/runtime.json (5dh), each with its reason. Read by
// tools/one-model.test.mjs: anything not here fails.

/** Files that may write a model id. `ids` caps how many. */
export const WRITES_AN_ID = [
  { file: 'tools/lib/claude-pair.mjs', why: 'the two names themselves' },
  { file: 'tools/lib/claude-pair.d.mts', why: 'their types' },
  { file: 'tools/lib/past-seats.mjs', why: 'past records: what made them' },
  { file: 'tools/lib/usage-prices.json', why: 'price table' },
  { file: 'packages/media-gen/src/prices-anthropic.ts', why: 'price table' },
  { file: 'packages/queue/data/model-prices.json', why: 'price table' },
  { file: 'packages/queue/data/vendor-limits.json', why: 'limit table' },
  { dir: '/arabic-records/', why: 'records of who wrote the Arabic' },
  { file: 'org/gen-loop.json', ids: 2,
    why: 'the loop\'s steps, draft and review (4ty)' },
];

const reader = 'a small reader that judges or sorts: no agent';
const step = 'the loop\'s draft step (4ty)';
const tool = 'a developer tool run by hand: no agent';
const exam = 'an examiner, stand-in client or test case: no agent';
const table = 'the two names as a list or a price row';

/** Files that may take SONNET, OPUS or PAIR from claude-pair.mjs. */
export const USES_THE_PAIR = {
  'apps/web/src/server/chat-presence.ts': reader,
  'apps/web/scripts/live-chat-player.ts': exam,
  'apps/web/scripts/measure-picture-tokens.ts': tool,
  'packages/runner/src/intake-watch.ts': 'the watcher and mail reader: '
    + 'no agent file',
  'packages/runner/src/sorter.ts': reader,
  'packages/intake-reader/src/sdk-see.ts': reader,
  'packages/host-prod/src/model-ask.ts': 'readers whose role is no agent',
  'packages/host-prod/src/config.ts': 'the host gate\'s model: no agent',
  'packages/host-prod/src/queue.ts': table,
  'packages/queue/src/sim/day.ts': table,
  'packages/rival-find/src/live-search.ts': reader,
  'packages/task-visitor/src/cli.ts': exam,
  'packages/eval-run/src/run.ts': exam,
  'packages/e2e-agency/src/practice/compare.ts': exam,
  'packages/e2e-agency/src/practice/planted.ts': exam,
  'packages/e2e-agency/src/practice/rejudge.ts': exam,
  'packages/e2e-agency/src/practice/round.ts': exam,
  'tools/fal-proof.mjs': tool,
  'tools/seat-sees-website-live.mjs': exam,
  'tools/lib/action-gaps.mjs': tool,
  'tools/lib/arabic-headlines.mjs': table,
  'tools/lib/capacity-inputs.mjs': table,
  'tools/lib/load-engine.mjs': table,
  'tools/lib/no-gemini-arabic.mjs': 'the second Arabic read: no agent',
  'tools/lib/people-read.mjs': reader,
  'tools/lib/reader-prompts.mjs': reader,
  'tools/lib/interaction-journey-seat.mjs': exam,
  'tools/lib/social-seat-guides-cases.mjs': exam,
  'tools/lib/preview-flowkit.mjs': exam,
  'tools/lib/rich-ask.mjs': step,
  'tools/lib/studies-choice.mjs': step,
  'tools/lib/website-build-maker.mjs': step,
  'tools/lib/website-motion-film.mjs': step,
  'tools/lib/website-motion-maker.mjs': step,
};

/** Files where the pair stands beside an agent's name that only bills
 * the call: the call carries its own instructions, not the agent's. */
export const BILLED_NOT_SPOKEN = {
  'apps/web/src/server/chat-presence.ts': 'judges whether the client asks '
    + 'if we are there; billed to client onboarding',
  'apps/web/scripts/live-chat-player.ts': 'plays the client in a live run',
};
