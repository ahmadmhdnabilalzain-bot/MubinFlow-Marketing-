/** The day a record must be read again: three months on. */
export function readAgainBy(readOn: string): string {
  const d = new Date(`${readOn}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) throw new Error(`bad date: ${readOn}`);
  const day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + 3);
  if (d.getUTCDate() !== day) d.setUTCDate(0);
  return d.toISOString().slice(0, 10);
}

export function isDue(by: string, today: string): boolean {
  return by <= today;
}
