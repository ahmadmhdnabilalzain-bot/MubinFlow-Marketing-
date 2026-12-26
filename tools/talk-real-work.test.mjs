// After "does not stand" a talk goes on only on work that really changed
// and that the one who asked then takes (LEDGER 5dp).
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, jobTalks } from './lib/had-testkit.mjs';
import { settleWishes, wishFaults } from './lib/wish-checks.mjs';

const SEE = { say: 'Never use see.', ban: ['see'] };
const NO = '{"settled":false,"words":"Not yet."}';
const YES = '{"settled":true,"words":"I take it."}';
const RULED = '{"stands":false,"words":"Say what they can do."}';

/** `after`: the writer's piece on the ruling. The director says no until
 * a piece comes on the ruling, then `takes`. */
async function wish(after, takes = true) {
  const held = { talks: jobTalks() };
  const asked = [];
  let ruled = false;
  const say = async (seat, system, task) => {
    if (system.includes('Rule on this talk')) return (ruled = true, RULED);
    if (!system.includes('Confirm or not')) return had('I have it.');
    if (!ruled) return NO;
    asked.push(task);
    return takes ? YES : NO;
  };
  const mend = async (w, why) => ({ caption: why.join(' ')
    .includes('Say what they can do') ? after : 'Come and try it' });
  let error = null;
  await settleWishes({ caption: 'Come and see it' }, { id: 'o1/wish',
    check: (w) => wishFaults([SEE], w), held, say, mend })
    .catch((e) => { error = e; });
  return { error, asked, talk: held.talks[0] };
}

test('wish check: a re-spaced piece is no work and no one is asked',
  async () => {
    const got = await wish('Come  and\u200B try it ');
    assert.ok(got.error, 'the talk closed on an unchanged piece');
    assert.equal(got.asked.length, 0);
    assert.notEqual(got.talk.acted, true);
  });

test('wish check: a changed piece passes only on the director\'s yes',
  async () => {
    const no = await wish('Book a table tonight', false);
    assert.ok(no.error, 'the talk closed without the asker\'s pass');
    const yes = await wish('Book a table tonight');
    assert.equal(yes.error, null);
    assert.equal(yes.asked.length, 1);
    assert.match(yes.asked[0], /Book a table tonight/);
  });

test('wish check: a talk the director leaves unconfirmed shows nothing',
  async () => {
    const say = async (seat, system) => {
      if (system.includes('Rule on this talk')) return RULED;
      return system.includes('Confirm or not') ? NO : 'no shape at all';
    };
    await assert.rejects(settleWishes({ caption: 'Come and see it' }, {
      id: 'o1/wish', check: (w) => wishFaults([SEE], w), say,
      held: { talks: jobTalks() },
      mend: async () => ({ caption: 'Come and try it' }) }), /confirm/i);
  });
