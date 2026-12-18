import { MarketingCountdown, MarketingProgressBars, MarketingStatsCounter }
  from "../components/numbers";
import { KB_NONE, MOTION_STILL } from "./common";
import type { MarketingSpec } from "../spec";

export const NUMBER_SPECS: MarketingSpec[] = [
  { id: "stats-counter", name: "MarketingStatsCounter", family: "numbers",
    summary: "Big numbers that count up when first seen.",
    props: ["title*|string|Section heading.",
      "items*|MarketingStat[]|value, suffix, label, icon."],
    parts: ["List|dl|description list|<dl",
      "Label|dt|term|<dt", "Number|dd|value; the final number is "
      + "also in text for readers|<dd"],
    keyboard: [KB_NONE],
    screenReader: ["The counting digits are hidden; the final number "
      + "is always in the page text."],
    motion: "Counts up over 1.2s once in view; with reduced motion "
      + "or no script the final number shows at once.",
    sample: (s) => <MarketingStatsCounter title={s.titles.stats}
      items={s.stats} /> },
  { id: "progress-bars", name: "MarketingProgressBars", family: "numbers",
    summary: "Labelled bars from 0 to 100.",
    props: ["title*|string|Section heading.",
      "items*|MarketingMeter[]|label, value (0 to 100)."],
    parts: ["Bar|div|meter with min, max and value|role=\"meter\"",
      "Label|p|names the meter|aria-labelledby="],
    keyboard: [KB_NONE],
    screenReader: ["Each bar is a meter with its value; the percent "
      + "is also written as text."],
    motion: "Bars grow over 900ms on load; with reduced motion they "
      + "are full length at once.",
    sample: (s) => <MarketingProgressBars title={s.titles.meters}
      items={s.meters} /> },
  { id: "countdown", name: "MarketingCountdown", family: "numbers",
    summary: "Time left to an offer: days, hours, minutes, seconds.",
    props: ["title*|string|Name of the region.",
      "endsAt*|number|Epoch milliseconds when the offer ends.",
      "now|number|Freeze the clock (previews and tests)."],
    parts: ["Region|section|region named by title|aria-label=",
      "Timer|ul|timer, not announced every second|role=\"timer\""],
    keyboard: [KB_NONE],
    screenReader: ["A timer role: it is not read aloud each second."],
    motion: "The numbers change each second; there is no animation.",
    sample: (s) => <MarketingCountdown title={s.titles.countdown}
      endsAt={Date.UTC(2026, 11, 31, 20)} now={Date.UTC(2026, 11, 28, 8,
        30, 15)} /> },
];
