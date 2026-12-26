// One reply for one set of client messages, in every chat store: an
// agent's turn says which messages it answers, and a second reply to
// the same ones is passed over.

type Turn = { from: "client" | "agent"; text: string;
  answers?: string[] | undefined };

const key = (ids: readonly string[] | undefined) =>
  ids?.length ? [...ids].sort().join("+") : undefined;

/** Client turns marked with the messages they hold, where named. */
export const marketingHolding = <T>(turns: T[],
  ids: string[] | undefined): T[] => (ids?.length
  ? turns.map((t) => ({ ...t, ids })) : turns);

/** The reply already stored for these messages, if there is one. */
export function marketingRepliedWith(turns: readonly Turn[],
  ids: readonly string[] | undefined) {
  const want = key(ids);
  const had = want ? turns.filter((t) => key(t.answers) === want) : [];
  return had.length ? had.map((t) => t.text).join(" ") : undefined;
}

/** `turns` with the agent's new ones, after the client's last words,
 * marked with the messages they answer. */
export function marketingAnsweringTurns<T extends Turn>(turns: T[],
  ids: string[] | undefined): T[] {
  if (!ids?.length) return turns;
  const from = turns.map((t) => t.from).lastIndexOf("client");
  return turns.map((t, i) => (i > from && !t.answers
    ? { ...t, answers: ids } : t));
}

/** The record as it is stored over `base`: a new reply to messages it
 * has already answered is left out, whichever road it came by. */
export function marketingStoredOnce<S extends { turns: Turn[] }>(st: S,
  base: S | null): S {
  const had = new Set((base?.turns ?? []).map((t) => key(t.answers)));
  const from = base?.turns.length ?? 0;
  return { ...st, turns: st.turns.filter((t, i) =>
    i < from || !t.answers || !had.has(key(t.answers))) };
}

type Filed = { answers?: string[] | undefined };

/** The record already filed for these words, by each message's own id:
 * all of them filed it, or one did and asks the same thing again. */
export function marketingFiledFor<R extends Filed>(records: readonly R[],
  ids: readonly string[] | undefined, same: (r: R) => boolean) {
  const hit = records.filter((r) => r.answers?.some((a) =>
    ids?.includes(a)));
  const all = ids?.every((id) => hit.some((r) => r.answers!.includes(id)));
  return all && hit.length > 0 ? hit.at(-1) : hit.find(same);
}

/** The messages among `ids` that have filed nothing yet. */
export const marketingUnfiled = (records: readonly Filed[],
  ids: string[] | undefined) => ids?.filter((id) =>
  !records.some((r) => r.answers?.includes(id)));
