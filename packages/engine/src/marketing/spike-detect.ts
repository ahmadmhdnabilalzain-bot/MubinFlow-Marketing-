// Spike and crisis detection on comments. Thresholds from
// skills/social-listening/crisis-thresholds.md and
// skills/community-manager/playbooks/run-a-comment-crisis.md, read
// 2026-12-10, all marked [judgment] there: alert when any one signal
// trips, escalate on two. Volume: an hour above 3 times the baseline
// hourly mean, or above its 95th percentile for 3 hours in a row.
// Negativity: share above baseline by 15 points over 3 hours with at
// least 30 negative posts. Voice: a media, regulator, government, public
// figure or large-reach account, at any volume. A named trigger word is
// a fourth prompt. Levels: 0 watch, 1 alert (a cause is known), 2
// crisis (two signals, a safety, finance or legal word, or a media or
// regulator voice), 3 major (volume sustained 6 hours, or press).
// Within the rules we hold; it does not say the claim is true.
import { communityPercentile } from "./community-metrics";
import {
  SPIKE_DIRECT_TOPICS, SPIKE_LEVEL2_TOPICS, spikeWordHits,
  type SpikeTopic,
} from "./spike-words";

export type SpikeVoice = "media" | "regulator" | "government"
  | "public-figure" | "large-reach";

export interface SpikeComment {
  readonly id: string;
  readonly platform: string;
  /** The post, page or claim the comment sits on: the cause key. */
  readonly subject: string;
  readonly at: string;
  readonly text: string;
  /** Set only where the sentiment test passed; else leave out. */
  readonly negative?: boolean;
  /** Praise: its words never raise a boycott, religious or government
   * trigger. Safety, money and legal words always count. */
  readonly praise?: boolean;
  readonly voice?: SpikeVoice;
  /** Who wrote it. A comment with none counts as its own person: an
   * unnamed writer never makes the quorum harder to reach. */
  readonly author?: string;
}

export interface SpikeBaseline {
  readonly hourlyMean: number;
  readonly hourlyP95: number;
  /** Usual negative share, 0 to 1, or null when not tested. */
  readonly negativeShare: number | null;
}

/** A baseline from 8 weeks of hourly counts with known events removed. */
export function spikeBaseline(hourlyCounts: readonly number[],
  negativeShare: number | null = null): SpikeBaseline {
  if (hourlyCounts.length === 0) throw new Error(
    "a baseline needs hourly counts: pull 8 weeks before judging a spike");
  const mean = hourlyCounts.reduce((a, b) => a + b, 0) / hourlyCounts.length;
  return { hourlyMean: mean,
    hourlyP95: communityPercentile(hourlyCounts, 0.95)!, negativeShare };
}

export type SpikeSignal = "volume" | "negativity" | "voice" | "trigger-word";

export interface SpikeFinding {
  readonly subject: string;
  readonly level: 0 | 1 | 2 | 3;
  readonly signals: readonly SpikeSignal[];
  readonly topics: readonly SpikeTopic[];
  readonly voices: readonly SpikeVoice[];
  readonly routeToAccountManager: boolean;
  readonly evidence: string;
  /** Enough seen to call it a rise: a measured signal, a voice, or
   * trigger words from several writers. Level 1 needs it. */
  readonly rise?: boolean;
}

export interface SpikeOptions {
  readonly now: string;
  readonly baseline: SpikeBaseline;
  /** Subjects with a known cause (a post, an outage, a claim). */
  readonly causeKnown?: ReadonlySet<string>;
  readonly pressCoverage?: ReadonlySet<string>;
}

const HOUR = 3_600_000;
export const SPIKE_VOLUME_FACTOR = 3;
export const SPIKE_NEGATIVE_POINTS = 0.15;
export const SPIKE_NEGATIVE_MIN = 30;
export const SPIKE_QUORUM = { comments: 5, people: 3,
  why: "one or two people writing again and again, or a handful of "
    + "comments on a quiet page, are not yet a spike" } as const;
/** A comment on one of these raises the alarm alone. */
const ALONE: readonly SpikeTopic[] = ["safety-health", "legal"];

/** Counts for the last `n` whole hours ending at `now`, oldest first. */
function hourly(cs: readonly SpikeComment[], now: number, n: number,
  pick: (c: SpikeComment) => boolean = () => true): number[] {
  const out = new Array<number>(n).fill(0);
  for (const c of cs) {
    const ago = Math.floor((now - Date.parse(c.at)) / HOUR);
    if (ago >= 0 && ago < n && pick(c)) out[n - 1 - ago]!++;
  }
  return out;
}

/** Whether the comments of the last `hours` are enough to be a spike. */
function quorum(cs: readonly SpikeComment[], now: number, hours: number):
  boolean {
  const near = cs.filter((c) => {
    const ago = Math.floor((now - Date.parse(c.at)) / HOUR);
    return ago >= 0 && ago < hours;
  });
  const people = new Set(near.map((c) => c.author ?? `id:${c.id}`));
  return near.length >= SPIKE_QUORUM.comments
    && people.size >= SPIKE_QUORUM.people;
}

const tail = (a: readonly number[], n: number) => a.slice(a.length - n);

function volumeLevel(counts: readonly number[], b: SpikeBaseline):
  { lastHour: boolean; threeHours: boolean; sustained: boolean } {
  const over3 = (n: number) => n > b.hourlyMean * SPIKE_VOLUME_FACTOR;
  const p95 = (n: number) => n > b.hourlyP95;
  const last = counts[counts.length - 1]!;
  return { lastHour: over3(last), threeHours: tail(counts, 3).every(p95),
    sustained: counts.length >= 6
    && tail(counts, 6).every((n) => over3(n) || p95(n)) };
}

function negativity(cs: readonly SpikeComment[], now: number,
  b: SpikeBaseline): boolean {
  if (b.negativeShare === null) return false;
  const all = tail(hourly(cs, now, 3), 3).reduce((a, c) => a + c, 0);
  const neg = hourly(cs, now, 3, (c) => c.negative === true)
    .reduce((a, c) => a + c, 0);
  return neg >= SPIKE_NEGATIVE_MIN && all > 0
    && neg / all >= b.negativeShare + SPIKE_NEGATIVE_POINTS;
}

function judgeSubject(subject: string, cs: readonly SpikeComment[],
  o: SpikeOptions): SpikeFinding | null {
  const now = Date.parse(o.now);
  const vol = volumeLevel(hourly(cs, now, 6), o.baseline);
  const hitsOf = (c: SpikeComment) => spikeWordHits(c.text).filter((h) =>
    !c.praise || SPIKE_LEVEL2_TOPICS.includes(h.topic));
  const said = cs.filter((c) => Date.parse(c.at) <= now
    && hitsOf(c).length > 0);
  const hits = said.flatMap(hitsOf);
  const topics = [...new Set(hits.map((h) => h.topic))];
  const voices = [...new Set(cs.flatMap((c) => c.voice ?? []))];
  const signals: SpikeSignal[] = [];
  // the last hour or the three hours, each with its own quorum
  if ((vol.lastHour && quorum(cs, now, 1))
    || (vol.threeHours && quorum(cs, now, 3))) signals.push("volume");
  if (negativity(cs, now, o.baseline) && quorum(cs, now, 3)) {
    signals.push("negativity");
  }
  if (voices.length > 0) signals.push("voice");
  if (topics.length > 0) signals.push("trigger-word");
  if (signals.length === 0) return null;
  const press = o.pressCoverage?.has(subject) === true;
  // below the quorum only a voice, the press or a safety or legal word
  // raises an alarm; anything else is watched
  const alarm = quorum(cs, now, 6) || press || voices.length > 0
    || topics.some((t) => ALONE.includes(t));
  const rise = signals.some((x) => x !== "trigger-word")
    || new Set(said.map((c) => c.author ?? `id:${c.id}`)).size
      >= SPIKE_QUORUM.people;
  const level = !alarm ? 0 : rate({ signals, topics, voices, press, rise,
    sustained: vol.sustained && quorum(cs, now, 6),
    cause: o.causeKnown?.has(subject) === true });
  return { subject, level, signals, topics, voices, rise,
    routeToAccountManager: topics.some((t) =>
      SPIKE_DIRECT_TOPICS.includes(t)),
    evidence: `${cs.length} comments; signals ${signals.join(", ")}; `
      + `topics ${topics.join(", ") || "none"}` };
}

function rate(x: { signals: SpikeSignal[]; topics: SpikeTopic[];
  voices: SpikeVoice[]; press: boolean; sustained: boolean;
  cause: boolean; rise: boolean }): 0 | 1 | 2 | 3 {
  if (x.press || x.sustained) return 3;
  const strong = x.signals.length >= 2
    || x.topics.some((t) => SPIKE_LEVEL2_TOPICS.includes(t))
    || x.voices.some((v) => v === "media" || v === "regulator");
  if (strong) return 2;
  return x.cause && x.rise ? 1 : 0;
}

/** Findings by subject, worst first. One finding per subject. */
export function detectSpikes(comments: readonly SpikeComment[],
  o: SpikeOptions): SpikeFinding[] {
  const by = new Map<string, SpikeComment[]>();
  for (const c of comments) by.set(c.subject,
    [...(by.get(c.subject) ?? []), c]);
  return [...by].flatMap(([s, cs]) => judgeSubject(s, cs, o) ?? [])
    .sort((a, b) => b.level - a.level || (a.subject < b.subject ? -1 : 1));
}
