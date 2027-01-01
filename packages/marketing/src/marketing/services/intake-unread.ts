// A stored file's reading, added to the chat: noted for the agent, and
// where the file could not be read the client is told once and one row
// holds the file for our team, so nobody is locked out.
import { marketingClientLine, type MarketingIntakeChatState,
  type MarketingIntakeUpload } from "@payroll/contract";
import { marketingKeyedId } from "./common";
import { marketingPackNotes } from "./chat-words";
import { marketingChatTongue, marketingUnreadNote,
  MARKETING_READ_LIMIT_MS } from "./intake-chat-file";
import type { MarketingIntakeChatDeps } from "./intake-chat-types";
import { marketingMustRow, marketingOrderJob }
  from "./legal-must-rows";
import type { MarketingStore } from "../ports";

type State = MarketingIntakeChatState;
/** One file's reading: what to keep of it, and how it went. */
export type MarketingReading = { upload: MarketingIntakeUpload;
  refused?: string; failed?: true; fault?: unknown };

/** The turn that sent this file, where the client has spoken since: its
 * reading is as old as that message, never as the moment we read it. */
function sentBefore(st: State, name: string) {
  const sent = st.turns.map((t) => t.event === true
    && t.text.startsWith("[the client sent: ")
    && t.text.slice(18, -1).split(", ").includes(name)).lastIndexOf(true);
  return sent >= 0 && st.turns.slice(sent + 1)
    .some((t) => t.from === "client" && !t.event) ? sent : undefined;
}

const OLDER = ", sent before their later words, which stand: where it says "
  + "otherwise, ask them once which is right";

/** The chat with each reading laid on it; a file taken off meanwhile
 * stays off. */
export function marketingReadingsLaid(st: State,
  readings: readonly MarketingReading[], at: string): State {
  let now = st;
  for (const got of readings) {
    const u: MarketingIntakeUpload = got.upload;
    // the same bytes sent again share a ref: only the one being read
    const pending = (x: MarketingIntakeUpload) => x.ref === u.ref
      && x.reading !== undefined && x.field === u.field;
    if (!now.uploads.some(pending)) continue;
    const of = sentBefore(now, u.name);
    const note = `[the client uploaded ${u.name}: ${u.read ? u.summary
      : u.summary || marketingUnreadNote(u)}${of === undefined ? "" : OLDER}]`;
    const told = got.failed
      ? marketingClientLine("app-client-chat.file-unread",
        { name: u.name })[marketingChatTongue(st)] : undefined;
    now = { ...now,
      uploads: now.uploads.map((x) => pending(x) ? u : x),
      turns: [...now.turns, ...marketingPackNotes([note]).map((text) =>
        ({ from: "client" as const, text, at, event: true as const,
          ...(of === undefined ? {} : { of }) })),
      ...(told && !now.turns.some((t) => t.text === told)
        ? [{ from: "agent" as const, text: told, at }] : [])] };
  }
  return now;
}

/** One row for each file that could not be read. */
export async function marketingUnreadRows(store: MarketingStore,
  st: State, readings: readonly MarketingReading[], at: string) {
  for (const got of readings) {
    if (!(got.failed)) continue;
    const id = marketingKeyedId("unread-file", st.client, got.upload.ref);
    await store.transaction(st.client, async (tx) => {
      const was = await tx.get(st.client, "task", id);
      return was.ok || was.code !== "not-found" ? was
        : tx.create(st.client, "task", marketingMustRow(st.client, id, at,
          `A file the client sent (order ${st.order}): `
          + `${got.upload.name} could not be read. Open it and say what `
          + "it holds. Nothing waits on this row.",
          await marketingOrderJob(tx, st.client, st.order)));
    });
  }
}

/** The files a run left unread past their time: filed as not read. */
export function marketingStale(d: MarketingIntakeChatDeps, st: State,
  at: string): MarketingReading[] {
  const limit = d.readLimitMs ?? MARKETING_READ_LIMIT_MS;
  return st.uploads.filter((u) => u.reading
    && Date.parse(at) - Date.parse(u.reading) > limit)
    .map(({ reading: _r, ...u }) => ({ upload: u,
      failed: true as const }));
}
