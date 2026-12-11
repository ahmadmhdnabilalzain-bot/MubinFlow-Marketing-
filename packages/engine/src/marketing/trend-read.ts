// The blind reader's step for a trend that the word screen stopped.
// The reader answers the seven questions of the sensitivity screen
// (skills/trend-analyst/frameworks/sensitivity-screen.md) over the
// stopped texts, in the language each is in. A text clears only when
// the reader says so; a stop never clears from a miss, an unsure or a
// failed answer. No person is asked.
import type { TrendScreenResult, TrendText } from "./trend-screen";

export type TrendReading = { source: string; clear: boolean; why: string };
export type TrendReader = (t: TrendText, gates: string[]) =>
  Promise<{ clear: boolean; why: string }>;
export type TrendCleared = {
  /** True only when the screen did not stop, or every stopped text was
   * cleared by the reader. */
  go: boolean; readings: TrendReading[]; say: string;
};

/** Reads each text the screen stopped on; a text with no stop is not
 * read. Ask for the texts that carry a hit or are not known. */
export async function trendRead(screen: TrendScreenResult,
  texts: TrendText[], reader: TrendReader): Promise<TrendCleared> {
  if (!screen.stop) return { go: true, readings: [],
    say: "no stop to clear" };
  const sources = new Set([...screen.hits.map((h) => h.source),
    ...screen.notKnown.map((n) => n.source)]);
  const readings: TrendReading[] = [];
  for (const t of texts.filter((x) => sources.has(x.source))) {
    const gates = screen.hits.filter((h) => h.source === t.source)
      .map((h) => h.gate);
    const r = await reader(t, gates).catch((e: unknown) => ({
      clear: false, why: e instanceof Error ? e.message : "no answer" }));
    readings.push({ source: t.source, clear: r.clear, why: r.why });
  }
  const go = readings.length > 0 && readings.every((r) => r.clear);
  return { go, readings, say: go ? "the blind reader cleared every "
    + "stopped text" : "still a stop: " + (readings.filter((r) => !r.clear)
    .map((r) => `${r.source}: ${r.why}`).join("; ") || "nothing read") };
}
