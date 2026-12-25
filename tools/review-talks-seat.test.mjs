// A seat that objects ends its own matter: the independent reader of the
// director-led path opens a talk in its own name. Stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { inOrder, session } from './lib/make-testkit.mjs';
import { scriptedAsk } from './lib/concept-testkit.mjs';
import { good, keptOf, make, prepare, versioned,
} from './lib/concept-flow-kit.mjs';

process.env.MAKE_TEST_UNCHECKED = '1';

const maker = (input) => session(async (r) => {
  await r.dispatch('artifact_submit', input());
  r.emit({ kind: 'message', text: 'Submitted for review.' });
});

test('4vu: the independent seat opens its own talk, and the director '
  + 'does not confirm it for that seat', async () => {
  const flag = path.join(process.env.TMPDIR ?? '/tmp',
    `seat-wire-${process.pid}.json`);
  fs.writeFileSync(flag, JSON.stringify({ directorLed: true,
    barRetries: 0, independentSeat: 'marketing-strategist' }));
  const w = await prepare('seat-talk');
  process.env.MF_CONCEPT_WIRE_FILE = flag;
  const one = versioned(good(w, await keptOf()));
  const a = scriptedAsk(['approved'], false,
    { independent: 'changes-asked' });
  try {
    const r = await make(w, {}, inOrder(maker(one), maker(one), maker(one)),
      a.ask);
    assert.match(r.out, /still fails after its review revisions|ruling/);
  } finally { delete process.env.MF_CONCEPT_WIRE_FILE; }
  const talks = JSON.parse(fs.readFileSync(path.join(w.dir, 'docs',
    'website-concept-talks.json'), 'utf8'));
  const own = talks.filter((t) => t.asker === 'marketing-strategist');
  assert.ok(own.length, 'the objecting seat opened a talk');
  assert.ok(own.every((t) => t.turns.filter((x) => x.kind === 'confirm'
    && x.by === 'creative-director').length === 0
    || t.turns.some((x) => x.kind === 'ruling')));
});

