// The knowledge search as a part of the host's report: `not-connected`,
// with the reason, when this machine searches with less than the models
// and the index, so the health answer says degraded (W-RECALL).
import type { PartBook } from "./parts";

export type SearchState = { ok: boolean; note: string };

export function searchPart(parts: PartBook, state?: SearchState) {
  if (!state) return;
  if (state.ok) parts.on("knowledge-search", state.note);
  else parts.notConnected("knowledge-search", state.note);
}
