// Live case (LEDGER 4er): a complaint from the help widget. The ticket
// and support services run for real over the memory store; the seat's
// answer comes from a fresh in-session reader (no paid call): run once
// with no answer to write the case, then with the answer's file.
//   node --import tsx lab/w-no-operator/complaint-live.mjs <dir> [answer]
import fs from 'node:fs';
import path from 'node:path';
import {
  marketingAnswerSupport, marketingFileSupport, marketingMemoryStore,
  marketingRaiseTicket,
} from '../../packages/marketing/src/marketing/index.ts';
import {
  readDraft, SUPPORT_SYSTEM,
} from '../../packages/worker-service/src/support-draft.ts';

const [out, answer] = process.argv.slice(2);
const now = () => '2026-12-24T13:40:00.000Z';
const store = marketingMemoryStore();
const client = 'demo-bakery';
const words = 'The opening hours on my website are wrong: we close at 9 '
  + 'in the evening, not 6. Two customers turned up to find the site '
  + 'saying we were shut. I am very unhappy and I want this put right.';
const must = (r) => {
  if (!r.ok) throw new Error(`${r.code}: ${r.message}`);
  return r;
};
must(await marketingRaiseTicket({ store, now }, client,
  { kind: 'complaint', page: '/client/plan', words, lang: 'en' }));
must(await marketingFileSupport({ store, now, fallbackClient: 'operator-own',
  limit: { hit: async () => 0 } }, { client, topic: 'complaint',
  email: 'owner@demo-bakery.example', visitor: 'u1', message: words,
  lang: 'en' }));
const pass = await marketingAnswerSupport({ store, now }, async (a) => {
  fs.writeFileSync(path.join(out, `complaint-r${a.round}.md`),
    `${SUPPORT_SYSTEM(a.seat, a.matter, a.final === true)}\n\n## Task\n${
      JSON.stringify({ topic: a.topic, message: a.message,
        round: a.round, language: a.lang })}`);
  if (!answer) return { ok: false, message: 'no answer yet' };
  console.log(`SEAT ${a.seat}, round ${a.round}`);
  return readDraft(fs.readFileSync(answer, 'utf8'))
    ?? { ok: false, message: 'the answer was not usable' };
});
console.log(`support pass ${JSON.stringify(pass)}`);
for (const k of ['help-ticket', 'support-entry', 'support-reply',
  'client-message']) {
  const l = await store.list(client, k);
  for (const { record: r } of l.records) {
    console.log(k, JSON.stringify(k === 'client-message'
      ? { reason: r.reason, en: r.text.en, ar: r.text.ar }
      : { id: r.id, seat: r.seat, state: r.state, outcome: r.outcome,
        held: r.heldForPerson }));
  }
}
