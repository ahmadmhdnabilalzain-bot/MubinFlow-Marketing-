// The knowledge search as a part of the host's report: `not-connected`,
// with the reason, when this machine searches with less than the models
// and the index, so the health answer says degraded (W-RECALL).
import type { ReaderStats } from "../../../tools/lib/search-reader.mjs";
import type { PartBook } from "./parts";

export type SearchState = { ok: boolean; note: string };

export function searchPart(parts: PartBook, state?: SearchState) {
  if (!state) return;
  if (state.ok) parts.on("knowledge-search", state.note);
  else parts.notConnected("knowledge-search", state.note);
}

/** The paid reading step and what it did since the process started:
 * every fallback keeps the free order and is counted here. */
export function readerPart(parts: PartBook, on: boolean, n: ReaderStats) {
  if (!on) {
    parts.set("knowledge-reader", "off", "switched off (SEARCH_READER)");
    return;
  }
  const note = `${n.used} read, ${n.fallbacks} kept the free order, `
    + `${n.noWords} without other wordings`
    + (n.lastWhy ? `; last: ${n.lastWhy}` : "");
  parts.set("knowledge-reader", n.calls > 0 && n.used === 0
    ? "not-connected" : "on", note.slice(0, 300));
}
