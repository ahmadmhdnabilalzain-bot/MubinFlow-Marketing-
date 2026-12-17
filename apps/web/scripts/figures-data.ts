// Adds to a demo run folder thirty days of a made-up client's figures,
// as the worker service leaves them: chosen targets, a reading each
// day with two failed, twelve posts read at their marks, judgements, a
// week's note, alarms (one open, one answered, one sent up) and the
// standings. Dates are relative to today (Gulf time), so the screens
// always have a month to show. Usage: tsx scripts/add-figures.ts <folder>
import { CLIENT } from "../../../packages/pilot/tests/kit";

export const RIVAL = "rivalbakes";
export const MODEL_SENTENCE = "Claude chose that hook.";
const GULF = 4 * 3_600_000;
const DAY = 86_400_000;
const plus = (d: string, n: number) =>
  new Date(Date.parse(`${d}T00:00:00Z`) + n * DAY).toISOString()
    .slice(0, 10);
export const today = () =>
  new Date(Date.now() + GULF).toISOString().slice(0, 10);
const id = (n: number) =>
  `00000000-0000-4000-8000-${(0xc00000 + n).toString(16).padStart(12, "0")}`;
const steps = (a: number, b: number, c: number) =>
  ({ d30: a, d60: b, d90: c });

function row(measure: string, base: number, lo: number, hi: number) {
  return { measure, platform: "instagram", unit: "count",
    baseline: { value: base, spanDays: 28, reading: "28 days read" },
    low: steps(lo, lo * 1.12, lo * 1.25),
    high: steps(hi, hi * 1.15, hi * 1.3),
    basis: "Your own last 28 days, and what accounts like yours reach.",
    readBy: "the daily reading of the account" };
}

/** The two days that failed: five and seventeen days ago. */
export const FAILED = [5, 17];

export function dayRecords(t: string) {
  const out = [];
  for (let i = 29; i >= 1; i--) {
    const day = plus(t, -i);
    const base = { client: CLIENT, platform: "instagram", day,
      readAt: `${plus(day, 1)}T03:00:00.000Z`,
      source: { platform: "instagram", via: "scripted connector" } };
    if (FAILED.includes(i)) {
      out.push({ ...base, state: "failed", failure: { code: "unavailable",
        reason: "the platform did not answer", attempts: 3 } });
      continue;
    }
    const k = 29 - i;
    const given = (n: number) => Math.round(n);
    out.push({ ...base, state: "read", figures: {
      reach: given(168 + k * 0.4 + (k % 3) * 4), views: given(240 + k),
      profileVisits: given(13 + (k % 4)), followers: 1200 + k * 3,
      likes: 40, comments: 6, shares: 4, saves: 9, interactions: 59,
      linkTaps: { notGiven: "this platform gives no link taps" } } });
  }
  return out;
}

const KINDS = ["short-video", "carousel", "image"] as const;
const figs = (n: number, notGiven = false) => ({ reach: n, views: n * 2,
  likes: Math.round(n / 20), comments: 3, shares: 2, saves: 5,
  interactions: Math.round(n / 14),
  linkTaps: notGiven ? { notGiven: "not given" } : 4 });

export function postRecords(t: string) {
  const out: Record<string, unknown>[] = [];
  const marks = [["1h", 1], ["24h", 24], ["72h", 72], ["7d", 168]] as const;
  for (let p = 1; p <= 12; p++) {
    const postedAt = new Date(Date.parse(`${plus(t, -2 * p)}T09:00:00Z`))
      .toISOString();
    for (const [mark, h] of marks) {
      const due = new Date(Date.parse(postedAt) + h * 3_600_000);
      if (due.getTime() > Date.now()) continue;
      out.push({ client: CLIENT, post: id(p), platform: "instagram",
        kind: KINDS[p % 3], postedAt, mark, dueAt: due.toISOString(),
        state: "read", figures: figs(300 + p * 25 + h, p === 3),
        readAt: due.toISOString(),
        source: { platform: "instagram", via: "scripted connector" } });
    }
  }
  return out;
}

const VERDICTS = ["ahead", "as-expected", "behind", "too-few-to-judge"];
export function judgements() {
  // A judgement is made on the 72 hour reading, so only a post whose
  // 72 hours have passed (posted two days apart, from the second back)
  // has one.
  return Array.from({ length: 11 }, (_, i) => i + 2).map((p) => {
    const verdict = VERDICTS[p % 4] as string;
    const few = verdict === "too-few-to-judge";
    return { client: CLIENT, post: id(p), platform: "instagram",
      kind: KINDS[p % 3], judgedAt: new Date().toISOString(), verdict,
      measure: "reach", actual: 300 + p * 25 + 72,
      median: few ? null : 420, peers: few ? [] : [id(1), id(2), id(3),
        id(4), id(5)],
      reason: verdict === "behind"
        ? `Reach was under the usual for its kind. ${MODEL_SENTENCE}`
        : "Reach against the median of the client's own posts." };
  });
}

export const chosenRows = () => [row("reach", 4000, 4300, 5200),
  row("profile visits", 440, 520, 640)];

const ago = (h: number) => new Date(Date.now() - h * 3_600_000)
  .toISOString();

export function alarms() {
  const base = { client: CLIENT, owner: "account-manager" };
  return [
    { ...base, kind: "week-behind", subject: "instagram/profile visits",
      raisedAt: ago(52), answerBy: ago(-4),
      figures: "profile visits 420 against the low line of 520",
      clientWords: "This week ran under the path to your target "
        + "(profile visits). Your account manager is reviewing the plan." },
    { ...base, kind: "post-behind", subject: id(3), raisedAt: ago(120),
      answerBy: ago(96), figures: "reach 375 against a median of 420",
      clientWords: "A post did less than your own posts of its kind "
        + "usually do (reach). Your account manager is looking at why.",
      answer: { by: "account-manager", at: ago(100), kind: "action",
        words: `We moved the next reel to the evening. ${MODEL_SENTENCE}`
          + ` Do not copy @${RIVAL}.` } },
    { ...base, kind: "days-not-read", subject: "instagram/day",
      raisedAt: ago(200), answerBy: ago(170), escalatedAt: ago(170),
      escalatedTo: "operations-manager",
      figures: "no reading of instagram for three days running",
      clientWords: "We could not read your figures for three days "
        + "running. We are retrying and checking the link." }];
}

export function note(t: string) {
  const d = new Date(`${t}T00:00:00Z`);
  const week = `${d.getUTCFullYear()}-W${String(Math.ceil(
    ((+d - Date.UTC(d.getUTCFullYear(), 0, 1)) / DAY + 1) / 7))
    .padStart(2, "0")}`;
  return { client: CLIENT, week, signedBy: "marketing-analyst",
    signedAt: ago(10), findings: [
      { about: "kind", label: "short videos", direction: "better",
        strength: "finding", posts: [1, 2, 3, 4, 5, 6].map(id),
        figures: "reach 520 against 400 on six posts",
        says: "Short videos reached more people than your other posts." },
      { about: "hour", label: "evening", direction: "worse",
        strength: "early-sign", posts: [7, 8].map(id),
        figures: "reach 310 against 400 on two posts",
        says: `Evening posts did less, as ${RIVAL} found. `
          + "Two posts is only an early sign." }] };
}

export const rival = () => ({ platform: "instagram", handle: RIVAL,
  address: `https://example.com/${RIVAL}`, followers: 9000,
  following: 100, postCount: 400, verified: false,
  readAt: ago(30), source: { kind: "instagram-business-discovery" },
  notRead: [] });
