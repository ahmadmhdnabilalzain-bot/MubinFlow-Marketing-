#!/usr/bin/env node
// Ranks channels for a community need from five answers.
//   --who one|few|many       --search yes|no     --private yes|no
//   --fast minutes|hours|days --own yes|no
// Starting rules [judgment]; the answer opens a talk, it decides nothing.
import { pathToFileURL } from 'node:url';

const CHANNELS = {
  inbox: { who: ['one'], search: 'no', priv: 'both', fast: 'minutes' },
  whatsapp: { who: ['one', 'few'], search: 'no', priv: 'yes',
    fast: 'minutes' },
  telegram: { who: ['many', 'few'], search: 'no', priv: 'no',
    fast: 'hours' },
  discord: { who: ['many'], search: 'no', priv: 'no', fast: 'hours' },
  slack: { who: ['few', 'many'], search: 'no', priv: 'yes',
    fast: 'hours' },
  forum: { who: ['many'], search: 'yes', priv: 'no', fast: 'days',
    own: true },
  comments: { who: ['one'], search: 'no', priv: 'no', fast: 'hours' },
};
const SPEED = { minutes: 0, hours: 1, days: 2 };

function check(a) {
  const ok = { who: ['one', 'few', 'many'], search: ['yes', 'no'],
    private: ['yes', 'no'], fast: ['minutes', 'hours', 'days'],
    own: ['yes', 'no'] };
  for (const [k, v] of Object.entries(ok)) {
    if (!v.includes(a[k])) throw new Error(`bad --${k}: ${a[k]}`);
  }
}

export function choose(a) {
  check(a);
  const picked = [];
  const rejected = [];
  for (const [name, c] of Object.entries(CHANNELS)) {
    const why = [];
    if (!c.who.includes(a.who)) why.push(`not built for ${a.who} talking`);
    if (a.search === 'yes' && c.search !== 'yes') why.push('not searchable');
    if (a.private === 'yes' && c.priv === 'no') why.push('no privacy');
    if (a.private === 'no' && c.priv === 'yes' && name === 'slack') {
      why.push('closed by design');
    }
    if (a.own === 'yes' && !c.own && name !== 'whatsapp'
      && name !== 'slack') why.push('platform owns the list');
    if (SPEED[a.fast] < SPEED[c.fast] - 1) why.push('too slow a medium');
    (why.length ? rejected : picked).push(why.length
      ? { name, why } : { name });
  }
  return { picked: picked.map((p) => p.name), rejected };
}

export function run(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 2) {
    a[argv[i].replace(/^--/, '')] = argv[i + 1];
  }
  return choose(a);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const r = run(process.argv.slice(2));
    console.log('fits:', r.picked.join(', ') || 'none: ask again');
    for (const x of r.rejected) {
      console.log(`not ${x.name}: ${x.why.join('; ')}`);
    }
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
