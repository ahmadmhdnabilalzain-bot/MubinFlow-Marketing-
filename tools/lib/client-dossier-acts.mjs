// What a client approved or chose in any service (LEDGER 4zq), read from
// the records each service keeps of its own orders, so no door has to
// remember to file it. A comment or a refusal in words is filed where it
// is read (comment-take.mjs). Silence is not the client's approval.
import {
  marketingDossierApproved,
} from '../../packages/contract/src/marketing-dossier-ops.ts';
import {
  marketingDossierProduct,
} from '../../packages/contract/src/marketing-dossier-read.ts';

const held = async (records, kind, key) =>
  (await records.get(kind, key)) ?? undefined;
const listed = async (records, kind, prefix) => records.list
  ? (await records.list(kind, prefix)) ?? [] : [];

// the words of a piece, in whichever of its shapes holds them
const wordsOf = (...found) => found.map((x) => typeof x === 'string' ? x
  : x?.en ?? x?.ar).find((x) => typeof x === 'string' && x.trim());

const item = (id, service, order, say, at, kind = 'approved', about) =>
  ({ id, service, order, say: String(say).slice(0, 4000), at, kind,
    ...(about ? { about } : {}) });

async function social(records, client) {
  const rows = await listed(records, 'social-order', `${client}/`);
  const out = [];
  for (const { key, value } of rows) {
    const order = String(key).split('/').at(-1);
    const about = (await held(records, 'social-facts',
      `${client}/${order}`))?.brief?.business;
    for (const p of value?.pieces ?? []) {
      if (p.status !== 'approved' || p.approvedBy !== 'client') continue;
      out.push(item(`social/${order}/${p.id}`, 'social content', order,
        wordsOf(p.hook, p.caption) ?? `a ${p.kind}`, p.approvedAt,
        'approved', about));
    }
    const d = value?.direction;
    if (d?.chosen && d.by !== 'silence') {
      out.push(item(`social/${order}/direction`, 'social content', order,
        `The campaign idea: ${d.chosen}`, d.chosenAt, 'chosen', about));
    }
  }
  return out;
}

async function logo(records, client) {
  const out = [];
  for (const order of await held(records, 'logo-orders', client) ?? []) {
    const events = await held(records, 'logo-order-events',
      `${client}/${order}`) ?? [];
    const pick = events.filter((e) => e.kind === 'picked').at(-1);
    if (pick) {
      out.push(item(`logo/${order}/pick`, 'logo', order,
        `Logo concept ${pick.concept}`, pick.at, 'chosen'));
    }
    const yes = events.find((e) => e.kind === 'accepted');
    if (yes) {
      out.push(item(`logo/${order}/accepted`, 'logo', order,
        `The logo set of concept ${pick?.concept ?? 'picked'}`, yes.at));
    }
  }
  return out;
}

async function search(records, client) {
  return (await listed(records, 'search-order'))
    .map((r) => r.value)
    .filter((o) => o?.client === client && o.approvedBy === 'client')
    .map((o) => item(`search/${o.id}`, 'search', o.id,
      'The set of search changes', o.approvedAt));
}

async function ads(records, client) {
  const rows = await listed(records, 'ads-order', `${client}/`);
  return rows.flatMap(({ key, value }) => {
    const order = String(key).split('/').at(-1);
    return Object.entries(value?.creatives ?? {})
      .filter(([, c]) => c.status === 'approved'
        && c.how === 'client-signed-in')
      .map(([id, c]) => item(`ads/${order}/${id}`, 'ads', order,
        wordsOf(c.creative?.headline, c.creative?.text) ?? `ad ${id}`,
        c.shownAt));
  });
}

export async function approvalsOf(records, client) {
  return (await Promise.all([social, logo, search, ads]
    .map((read) => read(records, client)))).flat();
}

/** The profile with what was approved added, or null when all of it is
 * there already. `now` dates an act whose record holds no time. */
export function withApprovals(dossier, taken, now) {
  const have = new Map(dossier.approved.map((x) => [x.id, x.say]));
  let d = null;
  for (const { about, at, ...piece } of taken) {
    if (have.get(piece.id) === piece.say.trim()) continue;
    const product = marketingDossierProduct(dossier, undefined, about);
    d = marketingDossierApproved(d ?? dossier, { ...piece,
      seat: 'account-manager',
      say: piece.say.trim() || piece.id, at: at ?? now,
      ...(product ? { product } : {}) });
  }
  return d;
}
