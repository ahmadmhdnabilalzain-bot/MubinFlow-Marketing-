// The client's answers to its questions, kept in the intake: the one
// function the questions page's action and the API both call.
import { kit } from "../host";
import type { Seat } from "../seat";
import { services } from "../services";
import { composeNotes, parseNotes } from "./mine-notes";

export type Said = { ok: boolean; code?: string; message?: string };
const FIELD = /^[a-zA-Z0-9_.-]{1,120}$/;

/** Puts the given answers beside those already kept: a field sent
 * empty is taken away, one not sent stays as it was. */
export async function saveAnswersOf(seat: Seat, client: string,
  changes: Record<string, string>): Promise<Said> {
  const g = await (await kit()).ports.store.get(client, "intake", client);
  const held = parseNotes(g.ok ? g.record.notesData : "");
  const answers = { ...held.answers };
  for (const [field, v] of Object.entries(changes)) {
    if (!FIELD.test(field)) continue;
    if (v.trim() === "") delete answers[field]; else answers[field] = v;
  }
  return (await services()).intake.saveDetails({ session: seat.session,
    client, notesData: composeNotes({ ...held, answers }) });
}
