// Kit for the tests of `make` and `signoff` (LEDGER 4lc): a fictional
// UAE order opened through `init`, and scripted model sessions that
// act through the real tool host and the real product store, so that
// nothing is paid and every gate is the real one.
import { lifting } from './had-testkit.mjs';
import { plantBrief } from './brief-fixture.mjs';
import './gate-testkit.mjs';
import './sector-bar-testkit.mjs';
import './gen-loop-open-testkit.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { init } from './visual-flow-init.mjs';
import { payOrder } from './paid-order.fixture.mjs';
import { EXISTING_BRAND, signedIntake } from './intake-testkit.mjs';
import { confirmedReadBack } from './readback-testkit.mjs';
import { tempDir } from './cards-test-kit.mjs';

export const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
export const write = (p, v) => fs.writeFileSync(p,
  JSON.stringify(v, null, 2));
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
/** The contract's fixtures write long text as `$lines`: joined here as
 * the contract's own reader joins them (blank line: a new paragraph). */
function expand(v) {
  if (Array.isArray(v)) return v.map(expand);
  if (!v || typeof v !== 'object') return v;
  if (Array.isArray(v.$lines)) {
    return v.$lines.reduce((out, p, i) => (p === '' ? `${out}\n\n`
      : out === '' || out.endsWith('\n\n') || i === 0 ? out + p
        : `${out} ${p}`), '');
  }
  return Object.fromEntries(Object.entries(v).map(([k, x]) =>
    [k, expand(x)]));
}
const fixture = (n) => expand(read(path.join(ROOT, 'packages', 'contract',
  'tests', 'fixtures', 'marketing', `${n}.json`)));
const today = () => new Date().toISOString().slice(0, 10);

/** A folder for one test: the order, its intake, the jobs root. */
export function workdir(name) {
  const dir = tempDir(`make-${name}-`);
  const jobs = path.join(dir, 'jobs');
  // stand-in calls cost nothing: their lines stay out of spend/
  process.env.MF_SPEND_ROOT ??= path.join(dir, 'spend');
  fs.mkdirSync(path.join(jobs, 'internal', 'INT-make-test'),
    { recursive: true });
  plantBrief(jobs, 'demo-bakery-site');
  return { dir, jobs, job: 'INT-make-test' };
}

/** A fictional UAE bakery's order, opened as `init` opens one. */
export function openOrder(dir, change = {}, { unpaid, ...opts } = {}) {
  const intake = path.join(dir, 'intake.json');
  const base = signedIntake();
  write(intake, signedIntake({ brandSource: EXISTING_BRAND,
    order: 'demo-bakery-site', sector: 'food-drink',
    floor: { ...base.floor, contact: { ...base.floor.contact,
      value: 'Mariam, on WhatsApp' } },
    brief: { 'The business': 'A home bakery in Dubai that sells cakes.',
      'Who buys': 'Families and offices in Dubai ordering for events.',
      'What is sold': 'Custom cakes, pastry boxes and gift sets.',
      'The goal': 'More repeat orders and more office accounts.',
      'The budget': 'Media AED 25000.00 a month, agency fee AED 12000.00 '
        + 'a month, paid by the client card.' },
    ...change }));
  const order = path.join(dir, 'order.json');
  init(order, { intake, job: 'client', client: 'demo-bakery',
    'order-id': 'demo-bakery-site', ...opts });
  // the client confirms the read-back page, as the real flow does
  confirmedReadBack(order);
  // LEDGER 4re: concept work needs a paid order; the verified event is
  // stood for by the fixture, as in every tool test (4qx)
  if (!unpaid) payOrder(order);
  return order;
}

const END = { reason: 'finished', turns: 2, costMicros: 4200,
  usage: { inputTokens: 10, outputTokens: 5, cachedTokens: 0 } };

/** A scripted model: `script(request, helpers)` acts through the
 * request's dispatch, as a model's tool calls would. */
export const session = (script) => ({ async run(r) {
  await script({ ...r, dispatch: answered(r) });
  return END;
} });

/** A hand-in asked for the scripted agent's word on each document its
 * task uses is sent again with its own sentence for each. */
export const answered = (r) => async (name, input) => {
  const first = await r.dispatch(name, input);
  const ask = /own sentence for (.+?): what you took/.exec(first.text);
  if (!ask) return first;
  const used = ask[1].split(', ').map((at) => {
    const [artifact, version] = at.split('@');
    return { ref: { artifact, version: Number(version) },
      words: `I make my piece from what ${artifact} ${version} states.` };
  });
  return r.dispatch(name, { ...input, used });
};

/** A tool call; the host's answer as an object (its text if it is not
 * JSON, so a refusal is read, never lost). */
const call = async (r, name, input) => {
  const text = (await r.dispatch(name, input)).text;
  try {
    return JSON.parse(text.replace(/^[^{]*/, '').replace(/[^}]*$/, ''));
  } catch { return { raw: text }; }
};

/** The client brief as its maker submits it: the contract's fixture,
 * made the order's own. */
export function briefInput(order, as = 'for-review', version = 1,
  answers = []) {
  const f = fixture('client-brief');
  const { signOff: _s, clientApproval: _c, release: _r, ...env } =
    f.envelope;
  return { as, document: { body: { ...f.body, sector: order.sector },
    envelope: { ...env, client: order.client, date: today(), version,
      status: as === 'draft' ? 'draft' : 'in-review', reviews: [],
      ...(answers.length > 0 ? { answers } : {}) } } };
}

/** The website assessment as its maker submits it. */
export function assessInput(order) {
  const f = fixture('assessment-website');
  const { signOff: _s, ...env } = f.envelope;
  // no survey of the site is held: no coverage is the host's to give
  const { coverage: _c, ...body } = f.body;
  return { as: 'for-review', document: { body, envelope: {
    ...env, client: order.client, date: today(), version: 1,
    status: 'in-review', reviews: [] } } };
}

/** What a maker's session does: submits `input` and says so. */
export const submits = (input) => session(async (r) => {
  await call(r, 'artifact_check', input);
  const out = await call(r, 'artifact_submit', input);
  if (out.ok !== true) throw new Error(`the host refused it: ${
    out.message ?? out.raw}`);
  r.emit({ kind: 'message', text: 'Submitted for review.' });
});

/** What a returning signer asks, in the five parts a change has. */
const ASKED = { where: 'The first section of the document.',
  wrong: 'Say who is asked: it names nobody, though a return must.',
  becomes: 'The section names the person who is asked.',
  how: 'Add one sentence that names that person.',
  stays: 'Every other line stays as it is.' };

/** A signer's session: reads the document to the end of every part
 * the host asks for, then passes (or returns) it. */
export function signs(client, artifact, decision = 'pass', version = 1,
  held = []) {
  return session(async (r) => {
    const ref = { artifact, version };
    const out = await call(r, 'artifact_read', { client, artifact });
    const names = (out.output?.outline?.sections ?? out.output?.sections
      ?? []).map((s) => s.name);
    for (const kind of ['ledger', 'answers', 'reviews']) {
      for (let page = 1, more = true; more; page++) {
        const p = await call(r, 'artifact_read', { client, artifact,
          part: { kind }, ...(page > 1 ? { cursor: page } : {}) });
        more = (p.output?.pages ?? 1) > page;
      }
    }
    for (let i = 0; i < names.length; i += 20) {
      for (let page = 1, more = true; more; page++) {
        const p = await call(r, 'artifact_read', { client, artifact,
          part: { kind: 'sections', names: names.slice(i, i + 20) },
          ...(page > 1 ? { cursor: page } : {}) });
        more = (p.output?.pages ?? 1) > page;
      }
    }
    // as a real signer: it closes what its task names as its own, and
    // `held`, each in its own words
    const shut = [...new Set([...held, ...named(r)])];
    await call(r, 'signoff_decide', { client, ref, kind: 'sign-off',
      decision, ...(shut.length ? { closes: shut.map((point) => ({ point,
        how: 'fixed', words: 'Seen in this version.' })) } : {}),
      openItems: decision === 'pass' ? held.map((point) => ({
        item: 'Carry on after the sign-off', owner: 'client-onboarding',
        point, due: today() }))
        : [{ item: 'Say who is asked', owner: 'client-onboarding',
          change: ASKED }] });
  });
}

// a return says where, what is wrong, what it becomes, how and what stays
const ASKED = { where: 'the whole brief', wrong: 'nobody is named to ask',
  becomes: 'the brief says who is asked', how: 'name the person',
  stays: 'the rest' };

/** The points the run's task names as the signer's own. */
const named = (r) => {
  const at = JSON.stringify(r.first ?? '')
    .split('First close each of your own')[1] ?? '';
  return [...at.matchAll(/\\?"([a-z]\d+-\d+): /g)].map((m) => m[1]);
};

/** The business read as a strategist's answer: `n` statements. */
export const readText = (n = 5) => ['Ambition: the bakery Dubai asks '
  + 'for first when a gift must impress, with a site that sells like a '
  + 'flagship and looks like a gallery.',
'Category: bakery and gifting, '
  + 'Dubai. Sold: custom cakes and pastry boxes for events and offices. '
  + 'To whom: families and office managers. Money: orders by WhatsApp. '
  + 'Leaders: three Dubai patisseries present photography first.',
...Array.from({ length: n }, (_, i) => `S${i + 1} The work must make `
  + `true that the bakery is trusted for events, claim ${i + 1}.`)]
  .join('\n\n');

/** A read-writing session: the answer is the read. */
export const writesRead = (text) => session(async (r) => {
  r.emit({ kind: 'message', text });
});

/** A reviewer's session: its answer is the verdict. */
export const says = (text) => session(async (r) => {
  r.emit({ kind: 'message', text });
});

/** One scripted session for each run, in the order the runs come. */
export function inOrder(...sessions) {
  const left = [...sessions];
  return { async run(r) {
    // the two seats of a "stands" answer beside the scripted runs
    const asked = Object.values(r).find((v) => typeof v === 'string'
      && v.includes('--- the review ---'));
    const both = asked && lifting(asked);
    if (both) return says(both).run(r);
    const next = left.shift();
    if (!next) throw new Error('a run came with no scripted session');
    return next.run(r);
  } };
}
