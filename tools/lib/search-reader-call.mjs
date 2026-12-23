// The reader's one model call, through the metered door (W-RECALL): the
// usage line says step `knowledge-search`, the seat and the service. The
// job and order are those of the call that is searching; with none, the
// door refuses and the search keeps its own order.
import { spawnClaude } from './claude-spawn.mjs';
import { claudeUnits } from './prompt-cache.mjs';
import { estimateSeatUsd } from './seat-cost.mjs';
import { gatedCommand, usageContext, withUsage } from './usage.mjs';
import { withKnowledge, withPassages } from './model-door.mjs';
import { servedAs } from './claude-ask.mjs';

export const READ_MODEL = 'claude-haiku-5-5';
export const STEP = 'knowledge-search';

/** Runs the command once; killed when it is late. */
function run(system, task, ms) {
  return new Promise((resolve, reject) => {
    const p = spawnClaude(['-p', '--model', READ_MODEL, '--output-format',
      'json', '--tools', '', '--no-session-persistence', '--system-prompt',
      system]);
    let out = '';
    let err = '';
    const t = setTimeout(() => {
      p.kill();
      reject(new Error(`no answer within ${ms} ms`));
    }, ms);
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err += d));
    p.on('error', (e) => { clearTimeout(t); reject(e); });
    p.on('close', (c) => {
      clearTimeout(t);
      try {
        const j = JSON.parse(out);
        if (j.is_error) reject(new Error(`claude failed: ${j.result}`));
        else resolve(j);
      } catch {
        reject(new Error(`claude exited ${c}: ${(err || out).slice(-200)}`));
      }
    });
    p.stdin.end(task);
  });
}

/** The model's text for one reading task. */
export async function readerCall({ system, task, ask, seat, service, ms }) {
  // no job, no paid call: the door would refuse it
  const at = usageContext();
  return withUsage({ ...at, step: STEP, role: seat ?? at.role,
    service: service ?? at.service ?? at.services, actions: [] },
    async () => (await gatedCommand({ provider: 'anthropic',
      model: READ_MODEL, query: ask, stepKind: 'make', askStep: STEP,
      estimateUsd: (k) => estimateSeatUsd('haiku',
        withKnowledge(system, k), withPassages(task, k), 0) }, async (k) => {
      const j = await run(withKnowledge(system, k), withPassages(task, k),
        ms);
      const served = Object.keys(j.modelUsage ?? {});
      const model = servedAs(READ_MODEL, served);
      if (!model) throw new Error(`asked for ${READ_MODEL}, got ${served}`);
      return { text: j.result, costUsd: j.total_cost_usd ?? null, model,
        requestId: j.session_id, units: claudeUnits(j.usage) };
    })).text);
}
