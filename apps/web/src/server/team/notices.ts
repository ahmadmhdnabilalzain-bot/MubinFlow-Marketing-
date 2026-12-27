// What the team has been told and not yet read, each with the way to the
// row it speaks of. Team screens only.
import { kit } from "../host";

export type Notice = { id: string; client: string; at: string;
  /** The row it speaks of; null for another matter of the queue. */
  row: string | null; about: string };

/** Our own matters are filed under this client. */
const OWN = "us";

/** Newest first; an inbox that cannot be read adds none. */
export async function teamNotices(): Promise<Notice[]> {
  try {
    const { ports } = await kit();
    const all = await ports.store.operatorViewClientIds();
    if (!all.ok) return [];
    const out: Notice[] = [];
    for (const client of new Set([...all.clients, OWN])) {
      const r = await ports.notify.list(client, { kind: "operator" });
      if (!r.ok) continue;
      for (const i of r.items) {
        const [to, what, subject] = i.refersTo;
        if (to !== "team-queue" || i.read) continue;
        const row = what === "row" && subject ? subject : null;
        out.push({ id: i.id, client, at: i.at, row,
          about: row ?? what ?? "" });
      }
    }
    return out.sort((a, b) => b.at.localeCompare(a.at));
  } catch { return []; }
}
