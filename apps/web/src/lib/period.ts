// The period the client states for their sums (LEDGER 4nr). Empty means
// the usual thirty days; a number that is not a whole day or more is
// refused, never changed into another.
export function periodOf(f: FormData):
  { start?: string; days?: number } | null {
  if (!f.has("days")) return {};
  const text = (k: string) => String(f.get(k) ?? "").trim();
  const start = text("start"), raw = text("days");
  const days = raw === "" ? 30 : Number(raw);
  if (!Number.isInteger(days) || days < 1) return null;
  return { ...(/^\d{4}-\d{2}-\d{2}$/.test(start) ? { start } : {}), days };
}
