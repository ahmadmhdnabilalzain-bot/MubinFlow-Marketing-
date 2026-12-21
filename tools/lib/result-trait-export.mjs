// Cross-client trait candidates (LEDGER 4wl): a trait that holds for at
// least three clients in the same sector and channel becomes an agency
// candidate for the lead. The candidate carries the trait, the sector,
// the channel, the count of clients and the median lift band, and
// nothing else: no client name or id, no copy, no post or impression
// count, no figure. The lead turns it into a pack change through
// `node tools/pool.mjs ingest`; nothing here writes a pack.

export const MIN_TRAIT_CLIENTS = 3;
const TAG = 'result:v1 ';

/** The facts of a result lesson's evidence line, or null. */
export function readEvidence(e) {
  if (typeof e !== 'string' || !e.startsWith(TAG)) return null;
  const f = Object.fromEntries(e.slice(TAG.length).split(' ')
    .map((x) => x.split('=')));
  const lift = Number(f.lift);
  if (f.sector === 'unspecified') return null;
  if (!f.ch || !f.trait || !f.dir || !f.sector || !(lift > 0)) return null;
  return { channel: f.ch, trait: f.trait, direction: f.dir,
    sector: f.sector, lift, season: f.season === 'none' ? null : f.season };
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** The band a median lift falls in; never the figure itself. */
export function liftBand(direction, lift) {
  if (direction === 'win') {
    return lift >= 2 ? '2 or more' : lift >= 1.5 ? '1.5 to 2'
      : '1.25 to 1.5';
  }
  return lift < 0.5 ? 'under 0.5' : lift < 0.65 ? '0.5 to 0.65'
    : '0.65 to 0.8';
}

/** Trait candidates from a list of lessons: approved client lessons
 * from results, grouped by sector, channel, trait, direction and
 * season, each held by at least three distinct clients. */
export function traitCandidates(lessons) {
  const groups = new Map();
  for (const l of lessons) {
    if (l?.scope !== 'client' || l.status !== 'approved') continue;
    const e = readEvidence(l.evidence);
    if (!e) continue;
    const k = [e.sector, e.channel, e.trait, e.direction,
      e.season ?? 'none'].join('|');
    const g = groups.get(k) ?? { e, clients: new Map(), roles: new Set() };
    g.clients.set(l.client, e.lift);
    for (const r of l.roles ?? []) g.roles.add(r);
    groups.set(k, g);
  }
  return [...groups.values()].filter((g) => g.clients.size
    >= MIN_TRAIT_CLIENTS).map(({ e, clients, roles }) => ({
    kind: 'result-trait', trait: e.trait, direction: e.direction,
    sector: e.sector, channel: e.channel, season: e.season,
    clients: clients.size,
    liftBand: liftBand(e.direction, median([...clients.values()])),
    packs: [...roles].sort().map((r) => `skills/${r}/`),
    note: 'to be rewritten by the lead; seasonal ones stay seasonal',
  })).sort((a, b) => a.sector.localeCompare(b.sector)
    || a.channel.localeCompare(b.channel)
    || a.trait.localeCompare(b.trait));
}
