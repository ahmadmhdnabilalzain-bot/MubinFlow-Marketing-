// Where each file the client sent shows in the thread: by its name from
// the kept file record, in the bubble of the words it came with, or in
// one of its own. Our note of it is never shown, in old chats too.
export type SentFile = { name: string; at: string };
type Turn = { from: "agent" | "client"; text: string; at: string;
  event?: true | undefined };
/** One bubble to draw; `key` names it for as long as the record. */
export type Row = { key: string; from: Turn["from"]; at: string;
  text: string; files: string[]; last: boolean };

const noted = (t: Turn) => t.from === "client"
  && t.text.startsWith("[the client sent:");

/** An order chat's turn without the names we noted in it: they show as
 * files, as the first chat's do. */
export function sentApart<T extends { from: string; text: string }>(
  t: T): T & { files?: string[] } {
  const m = t.from === "client"
    ? /(?:^|\n)\[files sent: ([^\n]*)\]\s*$/.exec(t.text) : null;
  return m ? { ...t, text: t.text.slice(0, m.index),
    files: m[1]!.split(", ") } : t;
}

export function rowsOf(turns: Turn[], uploads: SentFile[] = []): Row[] {
  const names = new Map<string, string[]>();
  for (const u of uploads) {
    names.set(u.at, [...names.get(u.at) ?? [], u.name]);
  }
  const held = new Map<number, string[]>();
  const loose: { after: number; at: string; files: string[] }[] = [];
  for (const [at, files] of names) {
    const note = turns.findIndex((t) => t.at === at && noted(t));
    if (note < 0) {
      const after = turns.reduce((n, t, i) => t.at <= at ? i : n, -1);
      loose.push({ after, at, files });
      continue;
    }
    const w = turns[note - 1];
    const words = w?.from === "client" && w.at === at && !w.event
      && !noted(w);
    held.set(words ? note - 1 : note, files);
  }
  const extra = (i: number): Row[] => loose.filter((l) => l.after === i)
    .map((l) => ({ key: `file:${l.at}`, from: "client", at: l.at,
      text: "", files: l.files, last: false }));
  return [...extra(-1), ...turns.map(sentApart).flatMap((t, i) => {
    const ours = t.event === true || noted(t) && names.has(t.at);
    const files = held.get(i) ?? t.files ?? [];
    const row: Row = { key: String(i), from: t.from, at: t.at, files,
      text: ours ? "" : t.text, last: i === turns.length - 1 };
    return [...ours && !files.length ? [] : [row], ...extra(i)];
  })];
}
