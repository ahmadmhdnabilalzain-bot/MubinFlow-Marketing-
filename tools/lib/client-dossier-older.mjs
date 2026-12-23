// What orders made before the profile hold (LEDGER 4zq): their forms,
// social facts and comment books in the service's own records. The
// Store's chats and briefs are read by the caller's `older`.
import fs from 'node:fs';
import path from 'node:path';
import {
  marketingDossierOfBrief, marketingDossierOfIntake,
} from '../../packages/contract/src/marketing-dossier-intake.ts';

const BOOK = 'client-wishes';

// the same file name the service records give a key (records.ts)
const safe = (s) => encodeURIComponent(s).replace(/_/g, '_5F')
  .replace(/%/g, '_');

/** An old book's file in a service folder, or null. */
export function oldValue(folder, client) {
  try {
    return JSON.parse(fs.readFileSync(path.join(folder, 'service',
      safe(BOOK), `${safe(client)}.json`), 'utf8')).value;
  } catch { return null; }
}

/** An old comment book (4zh) as rows of the profile, with their ids,
 * history and the client's own words. */
export function bookRows(book) {
  if (!book) return [];
  const row = (x, area, extra) => ({ id: x.id, area, say: x.say,
    at: x.at, source: { kind: 'comment',
      ref: `${x.service ?? 'a service'}: ${x.piece || 'a piece'}` },
    ...extra, comment: comment(x),
    ...(x.removedAt ? { removedAt: x.removedAt } : {}),
    ...(x.replacedBy ? { replacedBy: x.replacedBy } : {}) });
  return [...(book.wishes ?? []).map((w) => row(w,
    w.ban?.length ? 'refusal' : 'wish', {})),
  ...(book.facts ?? []).map((f) => row(f, 'answer',
    f.confirmed ? { confirmedAt: f.confirmedAt ?? f.at }
      : { unconfirmed: true }))];
}

/** What a comment's row keeps beside its words. */
export const comment = (x) => ({ words: x.words || x.say,
  piece: x.piece ?? '', order: x.order ?? '',
  service: x.service || 'a service',
  ...Object.fromEntries(['ban', 'apart', 'languages']
    .filter((k) => x[k]?.length).map((k) => [k, x[k]])) });

export const oldBook = async (records, client) =>
  bookRows(await records.get(BOOK, client));

const values = async (records, kind, prefix) => records.list
  ? (await records.list(kind, prefix)).map((x) => ({ key: x.key,
    value: x.value })) : [];

async function socialFacts(records, client) {
  const rows = await values(records, 'social-facts', `${client}/`);
  return rows.flatMap(({ key, value }) => {
    const b = value?.brief;
    if (!b) return [];
    const ref = `the social order ${String(key ?? '').split('/').at(-1)}`;
    return [...marketingDossierOfBrief({ sectorWords: b.sector,
      positioning: b.positioning,
      brandAndAssets: { toneOfVoiceObserved: b.tone,
        forbiddenClaims: b.mustNotSay } }, ref),
    ...marketingDossierOfIntake({ floor: { goal: { value: b.goals },
      offer: { value: b.offer } } }, { kind: 'form', ref })];
  });
}

// what the forms of each service asked that is of the client
const FORMS = [['search-form', 'search', (f) => ({ areas: f.areas,
  site: f.site, business: f.sector })],
['social-form', 'social content', (f) => ({
  handles: f.platforms?.map((p) => `${p.platform} ${p.handle}`),
  languages: f.answers?.languages })],
['ads-form', 'ads', (f) => ({ areas: f.emirates,
  languages: f.languages })]];

async function formFacts(records, client) {
  const out = [];
  for (const [kind, service, read] of FORMS) {
    for (const { key, value } of await values(records, kind,
      `${client}/`)) {
      const floor = Object.fromEntries(Object.entries(read(value ?? {}))
        .filter(([, v]) => v?.length).map(([k, v]) => [k,
          { value: [v].flat().join(', ') }]));
      out.push(...marketingDossierOfIntake({ floor }, { kind: 'form',
        ref: `the ${service} form of order ${key.split('/').at(-1)}` }));
    }
  }
  return out;
}

export async function olderFacts(records, client, older) {
  // what the client themselves said in a chat comes before a form
  return [...await older?.(client) ?? [],
    ...await socialFacts(records, client),
    ...await formFacts(records, client)];
}
