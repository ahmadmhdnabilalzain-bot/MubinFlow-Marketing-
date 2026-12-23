// The day it is in the UAE, four hours ahead of UTC all year.
const AHEAD = 4 * 3_600_000;

export const uaeDayAt = (at: Date = new Date()): string =>
  new Date(at.getTime() + AHEAD).toISOString().slice(0, 10);
