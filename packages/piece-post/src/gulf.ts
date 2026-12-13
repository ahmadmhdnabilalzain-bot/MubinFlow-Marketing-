const HOUR = 3_600_000;

/** The instant of a Gulf date and time (UTC+4), or undefined. */
export function gulfInstant(date: string, time: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
    return undefined;
  }
  const d = new Date(`${date}T${time}:00+04:00`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

/** A Gulf date and time as the log writes it, from an instant. */
export const gulfText = (at: Date) =>
  new Date(at.getTime() + 4 * HOUR).toISOString().slice(0, 16)
    .replace("T", " ");
