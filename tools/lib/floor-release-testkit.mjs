// A stand-in `claude` program for the release tests: the real commands run
// against it. It rules a talk, takes the ruling once `$TAKES` exists, and
// logs each task it was given to `$SEEN`.
export const STAND_IN = `#!/usr/bin/env node
const fs = require('fs');
const a = process.argv;
const model = a[a.indexOf('--model') + 1];
let got = '';
process.stdin.on('data', (d) => { got += d; }).on('end', () => {
  const task = JSON.parse(got.split('\\n')[0]).message.content.at(-1).text;
  fs.appendFileSync(process.env.SEEN, JSON.stringify(task) + '\\n');
  const text = task.includes('did not agree')
    ? '{"stands":false,"words":"Cut the second panel."}'
    : task.includes('work on it once more')
      ? JSON.stringify({ takes: fs.existsSync(process.env.TAKES),
        words: 'So be it.' })
      : '{"confirmed":true,"words":"I have it."}';
  // as a real seat does, it says a line for every point of the sector bar
  const at = a.indexOf('--system-prompt-file');
  const sys = (at > 0 ? fs.readFileSync(a[at + 1], 'utf8')
    : a[a.indexOf('--system-prompt') + 1]) + task;
  const ids = [...sys.matchAll(/^- ([a-z0-9-]+-\\d+): /gm)].map((m) => m[1]);
  const bar = ids.length ? '\\n<bar>\\n' + ids.map((i) => i
    + ': it does not apply to a confirmation').join('\\n') + '\\n</bar>' : '';
  console.log(JSON.stringify({ type: 'result', result: text + bar, usage: {},
    is_error: false, total_cost_usd: 0, session_id: 's',
    modelUsage: { [model]: {} } }));
});
`;
