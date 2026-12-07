// What the client asked to have put right: the records of "no, with a
// comment", for the operator's console.
import type { Seat } from "../seat";
import { no, seatFor, yes, type Result } from "./common";

export type ChangeRow = { id: string; at: string; by: string;
  about: string; words: string; state: string };

/** The changes a client asked for, newest first (operator only). */
export async function changesOf(seat: Seat, client: string):
  Promise<Result<ChangeRow[]>> {
  if (seat.reader !== "operator") {
    return no("wrong-role", "Only the operator reads this view.");
  }
  const s = await seatFor(seat, client, ["operator"]);
  if (!s.ok) return s;
  const { store } = s.value.ports;
  const l = await store.list(client, "client-change");
  if (!l.ok) return no(l.code, l.message);
  const rows: ChangeRow[] = [];
  for (const { record: c } of l.records) {
    const post = c.about.type === "piece"
      ? await store.get(client, "post", c.about.post) : null;
    rows.push({ id: c.id, at: c.at, by: c.by.name, words: c.wordsData,
      about: c.about.type === "piece" ? `piece ${c.about.post}`
        : `${c.about.artifact} v${c.about.version}`,
      state: post?.ok ? post.record.state : "" });
  }
  return yes(rows.sort((a, b) => b.at.localeCompare(a.at)));
}
