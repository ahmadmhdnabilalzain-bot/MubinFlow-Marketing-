// Telr talks in major units as text ("9.50"); the product in fils.
/** 1050 fils -> "10.50". Whole, positive fils only. */
export function majorOf(fils: number): string {
  const n = Math.round(fils);
  return `${Math.floor(n / 100)}.${String(n % 100).padStart(2, "0")}`;
}

/** "10.5" or "10.50" -> 1050; anything else is null. */
export function filsOf(text: string): number | null {
  const m = /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!m) return null;
  return Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0") || 0);
}
