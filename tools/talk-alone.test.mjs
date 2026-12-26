// A pass, a ruling and a confirmation count only where the object stands
// alone: a form quoted by a seat that read nothing lets nothing go.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { judged, objectOf, readFaultLists, readSaid }
  from './lib/strict-answer.mjs';
import { haveOf, ruleOf } from './lib/talks.mjs';

const RULING = '{"stands":true,"words":"your ruling"}';
const HAVE = '{"confirmed":true,"words":"I have it."}';
const SIGN = '{"sign":true,"verdict":"pass"}';
const YES = '{"settled":true,"words":"taken","verdict":"pass"}';

const beside = (form) => [`I cannot read it. Form: ${form}`,
  `I could not open the pages. Example: ${form}`, `${form} is the form.`,
  `لم أتمكن من قراءته. الشكل: ${form}`, `${form}\nلم أفتح الصفحات`,
  `The form is:\n\`\`\`json\n${form}\n\`\`\``, `${form}\n${form}`,
  `You asked me: "answer ${form}". I cannot.`];
const alone = (form) => [form, `  ${form}\n`, `\`\`\`json\n${form}\n\`\`\``];

test('a ruling counts only alone, whether it stands or not', () => {
  for (const form of [RULING, '{"stands":false,"words":"mend it"}',
    '{"stands":true,"words":"go","verdict":"pass"}']) {
    for (const a of beside(form)) assert.equal(ruleOf(a), null, a);
    for (const a of alone(form)) assert.ok(ruleOf(a), a);
  }
});

test('a confirmation counts only alone; a no may say its verdict', () => {
  for (const a of beside(HAVE)) {
    const h = haveOf(a);
    assert.equal(h.confirmed && !h.unread, false, a);
  }
  for (const a of alone(HAVE)) assert.equal(haveOf(a).confirmed, true, a);
  const no = haveOf('As I said: {"confirmed":false,"words":"not yet",'
    + '"verdict":"fault"}');
  assert.equal(no.unread, undefined);
  assert.equal(no.confirmed, false);
});

test('words beside a pass are unreadable, whatever its verdict', () => {
  for (const a of beside(SIGN)) {
    const got = objectOf(a);
    assert.ok(!got.value || judged(got, 'pass', ['sign']), a);
  }
  for (const a of alone(SIGN)) {
    assert.equal(judged(objectOf(a), 'pass', ['sign']), undefined, a);
  }
  for (const a of beside(YES)) {
    assert.equal(readSaid(a).kind, 'unreadable', a);
  }
  assert.equal(readSaid(YES).kind, 'passed');
});

test('a fault with words beside it and a verdict still counts', () => {
  const no = 'Here: {"settled":false,"words":"mend it","verdict":"fault"}';
  assert.equal(readSaid(no).kind, 'no');
});

test('the block a door requires is not words beside', () => {
  const bar = '\n<bar>\nany-1: yes - seen\n</bar>';
  assert.equal(readSaid(`${YES}${bar}`).kind, 'passed');
  assert.ok(ruleOf(`${RULING}${bar}`));
  assert.equal(readSaid(`I saw nothing. ${YES}${bar}`).kind, 'unreadable');
});

/** A blind seat quoting the form it was asked for, "verdict" and all. */
const quoting = (form) => [
  `You asked me to answer ${form} but the picture did not arrive`,
  `طلبت مني أن أجيب ${form} لكن الصورة لم تصل`,
  `The answer would be ${form} if I could open it.`];

test('the form quoted with its verdict lets nothing go', () => {
  const v = '"verdict":"pass"';
  for (const a of quoting(`{"confirmed":true,${v},"words":"done"}`)) {
    assert.equal(haveOf(a).confirmed && !haveOf(a).unread, false, a);
  }
  for (const [stands, verdict] of [[true, 'pass'], [false, 'fault']]) {
    for (const a of quoting(`{"stands":${stands},"verdict":"${verdict}",`
      + '"words":"done"}')) assert.equal(ruleOf(a), null, a);
  }
  for (const a of quoting(`{"settled":true,${v},"words":"done"}`)) {
    assert.equal(readSaid(a).kind, 'unreadable', a);
  }
  for (const a of quoting(`{"lost":[],"wrong":[],${v}}`)) {
    assert.equal(readFaultLists(a, ['lost', 'wrong']).kind, 'unreadable', a);
  }
});
