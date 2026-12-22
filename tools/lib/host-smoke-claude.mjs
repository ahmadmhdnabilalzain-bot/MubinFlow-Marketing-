// The stand-in for the model door in the host smoke run (tools/
// host-smoke.mjs): a `claude` command that answers the card writers, the
// reader and the ranker with recorded replies, at no cost. It opens no
// connection. `SMOKE_ORDER` is the order the replies fit; while
// `SMOKE_SLOW` names a file, each answer takes that many seconds.
import fs from 'node:fs';
import { standInAsk } from './cards-standin.mjs';

const argv = process.argv.slice(2);
const after = (f) => (argv.includes(f) ? argv[argv.indexOf(f) + 1] : '');

const textOf = (line) => JSON.parse(line).message.content
  .filter((b) => b.type === 'text').map((b) => b.text).join('\n');

async function answer(input) {
  const order = JSON.parse(fs.readFileSync(process.env.SMOKE_ORDER, 'utf8'));
  const system = argv.includes('--system-prompt-file')
    ? fs.readFileSync(after('--system-prompt-file'), 'utf8')
    : after('--system-prompt');
  const family = after('--model') || 'sonnet';
  const model = `claude-${family}-9-9`;
  const r = await standInAsk(order)({ system, model, task: textOf(input) });
  return { type: 'result', is_error: false, result: r.text,
    total_cost_usd: 0, modelUsage: { [model]: {} }, session_id: 'smoke',
    usage: { input_tokens: 1, output_tokens: 1 } };
}

async function main() {
  if (argv.includes('--version')) return console.log('smoke stand-in');
  let input = '';
  for await (const d of process.stdin) input += d;
  const slow = process.env.SMOKE_SLOW;
  if (slow && fs.existsSync(slow)) {
    const s = Number(fs.readFileSync(slow, 'utf8'));
    await new Promise((done) => setTimeout(done, s * 1000));
  }
  console.log(JSON.stringify(await answer(input.trim().split('\n')[0])));
}
await main();
