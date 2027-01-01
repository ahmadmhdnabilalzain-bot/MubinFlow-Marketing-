// The concept maker reads the order context; its shared block carries
// only what that context does not, never a whole file beside it.
import { LIVE } from './lib/website-order.mjs';
import { usableUploads } from './lib/client-pictures.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sharedOf } from './lib/make-text.mjs';
import { orderContext, contextParts, talkNamed }
  from './lib/order-context.mjs';
import { gateBrief } from './lib/gate-rules.mjs';
import { amendmentsText } from './lib/visual-flow-amend.mjs';

const order = JSON.parse(fs.readFileSync(
  `${LIVE}/order.json`, 'utf8'));
const read = fs.readFileSync(order.businessRead.file, 'utf8');
const intake = JSON.parse(fs.readFileSync(order.intake.file, 'utf8'));

test('the lean block repeats nothing the order context carries', () => {
  const lean = sharedOf(order, read, false, true);
  const context = orderContext(order);
  assert.ok(lean.length < sharedOf(order, read).length / 3, `${lean.length}`);
  assert.ok(!lean.includes(amendmentsText(order)));
  assert.ok(!lean.includes(read));
  assert.ok(context.includes(amendmentsText(order)));
  assert.ok(context.includes(contextParts(order).read));
});

test('the lean block keeps what only the intake holds', () => {
  const lean = sharedOf(order, read, false, true);
  assert.ok(lean.includes(JSON.stringify(intake.floor)));
  assert.ok(lean.includes(order.orderId));
  const usable = usableUploads(intake.uploads);
  for (const u of intake.uploads.filter((x) => x.summary)) {
    // what was read of a picture the door has not marked is not used
    const said = JSON.stringify([u.name, u.summary]);
    assert.equal(lean.includes(said), usable.includes(u), u.name);
  }
});

test('a talk line an amendment holds whole is named, not written twice',
  () => {
    const said = 'The footer names the maker and links the privacy page.';
    const planted = 'A planted line nobody else holds: the door is teal.';
    const talk = `**Client:** ${said}\n**Client:** ${planted}`;
    const got = talkNamed(talk, [said], []);
    assert.equal(got, `**Client:** (Amendment 1)\n**Client:** ${planted}`);
    assert.equal(talkNamed(talk, [], [`- add page "x" ${said}`]),
      `**Client:** (Change 1)\n**Client:** ${planted}`);
    assert.equal(talkNamed('**Client:** yes', ['yes'], []),
      '**Client:** yes');
  });

test('a card order\'s maker is told only the gates that can fail it, '
  + 'each list once', () => {
  const brief = gateBrief('website-concept', { order });
  assert.ok(!brief.includes('[distinct,'), 'one concept: nothing to differ');
  assert.ok(!brief.includes('[bench,'));
  assert.ok(brief.includes('[card-pick,'));
  const name = 'MubinFlow - Insurance Brokers, MubinFlow - Marketing';
  assert.equal(brief.split(name).length - 1, 1);
  const other = gateBrief('website-concept', { order: {} });
  assert.ok(other.includes('[distinct,') && other.includes('[bench,'));
});
