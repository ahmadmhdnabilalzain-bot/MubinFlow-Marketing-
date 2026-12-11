// A compile-time check: the packages' real types and the host's own
// views of them are assignable both ways, so drift fails `tsc`.
import type {
  ApprovalView, ChainResultView, LogEntryView, PieceView, PostResultView,
  SlotView,
} from "@payroll/marketing/marketing";
import type {
  Approval, LogEntry, Piece, PostResult, Slot,
} from "@payroll/marketing-piece-post";
import type { ChainResult } from "@payroll/marketing-social-chain";

type Same<A, B> = [A] extends [B] ? [B] extends [A] ? true : false : false;
const ok = <T extends true>(): T | undefined => undefined;

ok<Same<Piece, PieceView>>();
ok<Same<Approval, ApprovalView>>();
ok<Same<Slot, SlotView>>();
ok<Same<LogEntry, LogEntryView>>();
// the codes of a refusal are the host's plain strings
ok<Same<PostResult extends infer R ? R extends { ok: true } ? R : never
  : never, Extract<PostResultView, { ok: true }>>>();
// a real result is a result the host can read (one way: the host reads)
export const real = (r: ChainResult): ChainResultView => r;
export const refusal = (r: Extract<PostResult, { ok: false }>):
  Extract<PostResultView, { ok: false }> => r;
