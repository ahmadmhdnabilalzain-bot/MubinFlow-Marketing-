// A make for a client is refused without that client's own yes to the
// brief. For an order given as a file the yes is its `briefYes`: who,
// when and which brief version. Agents' documents name no job here, so
// the store's own rule does not see them: this one does.

/** The order's yes, or undefined. A part of one is refused in words. */
export function briefYesOf(order) {
  const y = order.briefYes;
  if (y === undefined) return undefined;
  if (typeof y?.by !== 'string' || y.by.trim() === ''
    || Number.isNaN(Date.parse(y?.at))
    || !Number.isInteger(y?.version) || y.version < 1) {
    throw new Error('the order\'s briefYes needs who (by), when (at) and '
      + 'the brief version (version) the client said yes to');
  }
  return y;
}

const briefs = (record) => (record?.envelope?.builtFrom ?? [])
  .filter((r) => r.artifact === 'client-brief').map((r) => r.version);

/** Why the write is refused, or null. */
function refusal(order, record, before) {
  const had = briefs(before);
  const cited = briefs(record).filter((v) => !had.includes(v));
  if (cited.length === 0) return null;
  const yes = briefYesOf(order);
  const late = cited.find((v) => !yes || v > yes.version);
  if (late === undefined) return null;
  return `the document builds on client-brief v${late}, and ${yes
    ? `the client said yes to v${yes.version}, not to v${late}`
    : 'no yes to its brief is on file'}: ask the client to confirm the `
    + 'brief; never leave a source out to get the write through';
}

const no = (message) => ({ ok: false, code: 'invalid-record', message });

/** The store, refusing a document built on a brief with no yes. */
export function underBriefYes(store, order) {
  const write = (t, key) => async (client, name, record, ...rest) => {
    if (name === 'document') {
      const k = record.period ?? record.key;
      const before = key === 'replace' ? (await t.list(client, name, (d) =>
        d.envelope.artifact === record.envelope.artifact
        && d.envelope.version === record.envelope.version
        && (d.period ?? d.key) === k)).records?.[0]?.record : undefined;
      const why = refusal(order, record, before);
      if (why) return no(why);
    }
    return t[key](client, name, record, ...rest);
  };
  return new Proxy(store, { get(t, key) {
    if (key === 'create' || key === 'replace') return write(t, key);
    if (key === 'transaction') {
      return (client, fn) => t.transaction(client, (tx) =>
        fn(underBriefYes(tx, order)));
    }
    const v = Reflect.get(t, key);
    return typeof v === 'function' ? v.bind(t) : v;
  } });
}
