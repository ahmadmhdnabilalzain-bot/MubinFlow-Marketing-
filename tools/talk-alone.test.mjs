// A pass, a ruling and a confirmation count only where the object stands
// alone: a form quoted by a seat that read nothing lets nothing go.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { judged, objectOf, readFaultLists, readSaid }
  from './lib/strict-answer.mjs';
import { haveOf, ruleOf } from './lib/talks.mjs';
import { judgingObject } from './lib/judging-object.mjs';
import { judged as judgedLines, takeBar }
  from './lib/sector-bar-door.mjs';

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

const BLOCKS = ['<bar>\nI judged nothing\n</bar>',
  '<bar>\nلم أحكم على شيء\n</bar>',
  '<bar>\nany-1: yes - seen plainly\nI judged nothing\n</bar>'];

test('a bar block no reader takes off: with it, nothing is taken', () => {
  const block = '<bar>\nany-1: yes - seen plainly\n</bar>';
  for (const bar of [...BLOCKS, block]) {
    for (const said of ['I could not see the piece. The form is:',
      'لم أتمكن من رؤية العمل. الشكل:', '']) {
      for (const [form, read] of [
        [RULING, (a) => ruleOf(a) !== null],
        [HAVE, (a) => haveOf(a).confirmed && !haveOf(a).unread],
        [YES, (a) => readSaid(a).kind === 'passed'],
        ['{"lost":[],"wrong":[]}',
          (a) => readFaultLists(a, ['lost', 'wrong']).kind === 'passed'],
        [RULING, (a) => judgingObject(a) !== null]]) {
        for (const a of [`${bar}\n${said} ${form}`,
          `${said} ${form}\n${bar}`]) assert.equal(read(a), false, a);
      }
    }
  }
});

const door = (block, ids = ['any-1', 'any-2']) => {
  const at = { text: `${RULING}\n<bar>\n${block}\n</bar>` };
  const said = takeBar(at, ids);
  return { said, left: at.text };
};

const YES2 = 'any-1: yes - seen plainly\nany-2: yes - seen plainly';
const BOTH = ['any-1', 'any-2'];

test('the block: asked point lines, one each, a known heading', () => {
  for (const block of [YES2, YES2.replace('\n', '\n\n'),
    `Points:\n${YES2}`, `BAR\n${YES2}`, `The bar:\n${YES2}`,
    'any-1: yes - السعر ظاهر هنا\nany-2: yes - ظاهر هنا']) {
    const { said, left } = door(block);
    assert.equal(left, RULING, block);
    assert.deepEqual(Object.keys(said), BOTH, block);
  }
});

test('an unknown id or an indented line stays with the answer', () => {
  for (const block of [`${YES2}\nzz-9: the line above only quotes the form`,
    `${YES2}\nzz-9: yes - السطر أعلاه مجرد الشكل`,
    `${YES2}\n  I could not see it.`, `${YES2}\n\tلم أر شيئا`,
    'any-1: yes - the price is shown\n  on the first screen']) {
    const { said, left } = door(block);
    assert.match(left, /<bar>/, block);
    assert.deepEqual(Object.keys(said), [], block);
  }
});

test('without a leading yes, a point that saw nothing is not met', () => {
  for (const words of ['could not see it', 'I did not look at it',
    'the page did not load', 'لم أتمكن من رؤيتها']) {
    const { said } = door(`any-1: ${words}\nany-2: yes - seen plainly`);
    const met = judgedLines(said);
    assert.equal(met['any-1']?.yes === true, false, words);
    assert.equal(met['any-2'].yes, true);
  }
});

const LINES = ['I could not see it.', 'I did not look.', 'Nothing loaded.',
  'The page was blank for me.', 'I have not ruled on this.',
  'The line above only quotes the form; I have not ruled.',
  'لم أتمكن من رؤيتها.', 'لم أنظر.', 'لم يظهر شيء.', 'الصفحة فارغة عندي.',
  'لم أحكم على هذا.', 'ما سبق مجرد الشكل المطلوب.'];

test('a free line, a strange heading or a quoted form stays', () => {
  const stays = [...LINES.map((l) => `${YES2}\n${l}`),
    `I judged nothing:\n${YES2}`, `Form only:\n${YES2}`,
    `الشكل فقط:\n${YES2}`, `لم أر:\n${YES2}`,
    `لم أر any-1: yes - seen plainly`,
    `${YES2}\nI could not see the piece. The form: ${RULING}`,
    `${YES2}\nلم أر العمل. الشكل: ${RULING}`,
    `old-9: I could not see the piece. The form: ${RULING}`];
  for (const block of stays) {
    const { said, left } = door(block);
    assert.match(left, /<bar>/, block);
    assert.deepEqual(Object.keys(said), [], block);
    assert.equal(ruleOf(left), null, block);
  }
});

test('a point that says it was not judged is unsaid, rest and all', () => {
  for (const words of ['I judged nothing', 'yes - seen, I judged nothing',
    'not judged, the picture did not load', 'لم أحكم على شيء',
    'لم أتمكن من رؤية الصورة']) {
    const { said } = door(`any-1: ${words}\nany-2: yes - seen plainly`);
    assert.deepEqual(Object.keys(said), ['any-2'], words);
  }
  const no = door('any-1: no - I could not see a price on the page\n'
    + 'any-2: yes - seen plainly');
  assert.deepEqual(Object.keys(no.said), BOTH);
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
