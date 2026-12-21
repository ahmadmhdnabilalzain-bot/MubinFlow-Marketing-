// Posts for the results lessons (LEDGER 4wl), read from a client record
// (tools/lib/client-record.mjs): each delivered piece with results gives
// one post: its channel, date, impressions, the one metric judged, and
// its traits. A piece's `format` is a trait; the others (hookStyle,
// length, postTime, topic) and a movable `season` (Ramadan, Eid) are
// named on the piece by the order when it was made. Nothing is guessed:
// a piece with no results or no such metric is not a post.

/** The posts of a record for the periods named (all when none). */
export function postsOf(record, o = {}) {
  const metric = o.metric ?? 'ctr';
  const out = [];
  for (const p of record.pieces ?? []) {
    const r = p.results;
    const v = r?.metrics?.[metric];
    if (typeof v !== 'number' || !(r.impressions > 0)) continue;
    if (o.periods && !o.periods.includes(r.period)) continue;
    out.push({ id: p.id, channel: p.channel, date: p.date,
      impressions: r.impressions, value: v,
      traits: { format: p.format, ...(p.traits ?? {}) },
      ...(p.season ? { season: p.season } : {}) });
  }
  return out;
}
