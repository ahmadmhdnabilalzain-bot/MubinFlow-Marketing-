// Stand-in for the Claude command behind the real `claudeAsk`: the
// gateway, the door and the talk run for real, nothing is paid. `say`
// gets { agent, system, task, model } and returns the reply.
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PassThrough, Writable } from 'node:stream';
import { claudeAsk } from './claude-ask.mjs';
import { useSpawn } from './claude-spawn.mjs';
import { jobDir, readUsage, withUsage } from './usage.mjs';
import { pointedReply } from './points-testkit.mjs';

const after = (args, flag) => args[args.indexOf(flag) + 1];
const systemOf = (args) => (args.includes('--system-prompt')
  ? after(args, '--system-prompt')
  : fs.readFileSync(after(args, '--system-prompt-file'), 'utf8'));

/** What a seat told of a sector bar adds: a line for every point. */
export function barSaid(text) {
  const ids = [...String(text).matchAll(/^- ([a-z0-9-]+-\d+): /gm)]
    .map((m) => m[1]);
  return ids.length ? `\n<bar>\n${ids.map((id) =>
    `${id}: it does not apply to a confirmation`).join('\n')}\n</bar>` : '';
}

/** Who the call is: the colleague's own words name it. */
const agentIn = (system, opener) =>
  /\(([a-z-]+)\) of a UAE marketing agency/.exec(system)?.[1] ?? opener;

export function fakeCommand(say, seen, opener) {
  return (_cmd, args) => {
    const model = after(args, '--model');
    const system = systemOf(args);
    const p = new EventEmitter();
    p.stdout = new PassThrough(); p.stderr = new PassThrough();
    let got = '';
    p.stdin = new Writable({ write(b, _e, done) { got += b; done(); },
      final(done) {
        const task = JSON.parse(got.trim().split('\n')[0])
          .message.content.at(-1).text;
        const call = { agent: agentIn(system, opener), system, task, model };
        let text;
        try { text = pointedReply(task, say(call)); } catch (e) {
          done();
          return p.emit('error', e);
        }
        seen.push({ ...call, reply: text });
        p.stdout.end(`${JSON.stringify({ type: 'result', result: text,
          is_error: false, total_cost_usd: 0.01, session_id: 'dry-run',
          usage: { input_tokens: 10, output_tokens: 20 },
          modelUsage: { [model]: {} } })}\n`);
        p.emit('close', 0);
        done();
      } });
    return p;
  };
}

/** A temporary jobs root with `run(say, step, task, role)`: one seat
 * call through the real door, the copywriter's by default. */
export function openTalkWorld(root = fs.mkdtempSync(path.join(os.tmpdir(),
  'open-talk-'))) {
  const job = 'INT-open-talk';
  // stand-in calls cost nothing: their lines stay out of spend/
  process.env.MF_SPEND_ROOT ??= path.join(root, 'spend');
  const dir = jobDir(root, job);
  const seen = [];
  const run = async (say, step = 'web-copy',
    task = 'Write the hero line of the home page.', role = 'copywriter',
    files = []) => {
    useSpawn(fakeCommand(say, seen, role));
    try {
      return await withUsage({ job, root, step, role,
        service: 'social-content' }, () => claudeAsk({ model:
        'claude-sonnet-5-6', system: 'Answer in one line.', task,
        channel: 'open-talk', files }));
    } finally { useSpawn(null); }
  };
  return { root, job, dir, seen, run, usage: () => readUsage(dir) ?? [],
    talks: (step = 'web-copy') => JSON.parse(fs.readFileSync(path.join(dir,
      'talks', `${step}--copywriter.json`), 'utf8')) };
}
