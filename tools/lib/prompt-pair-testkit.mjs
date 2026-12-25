// A set's two calls through the real gateway with no model: the writer's
// and the rule reader's answers are stood in, for tests and scenarios.
import { gatedCommand, withUsage } from './usage.mjs';
import { ruleAnswer } from './rule-read-standin.mjs';

/** An `ask` for writeSet / rereadSet; `answer(q)` gives the writer's
 * JSON. The reader finds nothing. */
export const standInAsk = (ctx, answer) => async (q) => {
  const shape = q.maker
    ? { makerWrite: { system: q.system, task: q.task, maker: q.maker } }
    : { ruleRead: { system: q.system, task: q.task } };
  let callId;
  const text = q.maker ? JSON.stringify(answer(q)) : ruleAnswer(q.task);
  const got = await withUsage({ step: 'prompt-set', ...ctx }, () =>
    gatedCommand({ provider: 'anthropic', model: 'claude-opus-5-6',
      query: q.task, estimateUsd: 0.01, ...shape },
    async () => ({ costUsd: 0, text })));
  ({ callId } = got);
  return { text, costUsd: 0, callId, model: 'claude-opus-5-6' };
};
