// What our team must have of a talk is read from the talk itself as each
// turn starts, so a restart loses nothing.
import type { DeskDeps } from "./chat-desk";
import { DESK, talkKey, type Talk } from "./chat-desk-state";

/** The record's client turns, and the messages it does not hold yet. A
 * read that fails is logged; the turn goes on. */
export async function stopsOwed(d: DeskDeps, client: string,
  service: string): Promise<void> {
  if (!d.stops) return;
  try {
    const key = talkKey(client, service);
    const turns = await d.engine.turns(client, service);
    const talk = await d.records.get<Talk>(DESK, key);
    // a turn of the record names its messages `<talk>/<id>`
    const held = turns.flatMap((t) => {
      const ids = (t.from === "client" ? t.ids ?? [] : [])
        .map((x) => x.startsWith(`${key}/`) ? x.slice(key.length + 1) : x);
      return ids[0] ? [{ id: ids[0], ids, text: t.text }] : [];
    });
    await d.stops(client, [...held, ...talk?.said ?? []]);
  } catch (e) {
    d.log?.(`stop requests of ${client}/${service}: ${String(e)}`);
  }
}
