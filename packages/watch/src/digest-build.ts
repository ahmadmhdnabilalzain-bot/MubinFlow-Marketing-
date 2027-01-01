// The daily digest as one alert-shaped record: counts and task ids by

/** The instant on the UAE's clock (Asia/Dubai, four hours ahead of
 * UTC all year), for its day and hour. */
export const inDubai = (nowIso: string) =>
  new Date(Date.parse(nowIso) + 4 * 3_600_000);
export const digestDay = (nowIso: string) =>
  inDubai(nowIso).toISOString().slice(0, 10);
