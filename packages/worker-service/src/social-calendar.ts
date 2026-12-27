// The social month's calendar (LEDGER 4wm, 4sa, 4xb): the client picks
// the first publishing day, never earlier than 5 UAE working days
// after payment (Monday to Friday, no UAE public holiday); the
// whole month is spread from that day by the package's per-week mix, at
// times chosen per platform from the pack's best-time knowledge
// (skills/social-media-manager/frameworks/best-time-to-post.md: two
// main windows per platform, a third rotated on a test basis, the UAE
// overlays). Every piece is also shared as a story. All times are Gulf
// times (UTC+4, no daylight saving).
import { addWorkingDays } from "./social-work-days";

export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;
/** Working days between payment and the earliest first day (4xb). */
export const FIRST_DAY_WORKING_DAYS = 5;
export const GULF = "Asia/Dubai";
const GULF_MS = 4 * HOUR;
export const WEEKS = 4;
export const STORY_AFTER_MINUTES = 120;

export type Form = "static" | "carousel" | "motion" | "cinematic";
export type Mix = Record<Form, number>;
export const FORMS: Form[] = ["static", "carousel", "motion", "cinematic"];

/** Two main windows per platform, then one rotated on a test basis. */
export const WINDOWS: Record<string, readonly string[]> = {
  instagram: ["12:30", "19:30", "21:00"],
  facebook: ["12:30", "20:00", "18:00"],
  tiktok: ["19:30", "21:30", "13:00"],
  linkedin: ["08:30", "12:15", "17:30"],
  x: ["12:30", "18:30", "21:00"],
  youtube: ["18:00", "20:00", "13:00"],
  snapchat: ["20:00", "21:30", "13:00"],
  pinterest: ["20:30", "21:30", "12:30"],
  threads: ["12:30", "19:30", "21:00"],
};
export const LAST_WINDOW = "21:30";

/** The account's own best hours per platform (its insights, 4wm). */
export type Best = Record<string, string[]>;

export type Slot = { day: string; time: string; publishAt: string;
  storyAt: string; timeSource: "account-insights" | "default" };

const pad = (n: number) => String(n).padStart(2, "0");
const clock = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const minutes = (t: string) => Number(t.slice(0, 2)) * 60
  + Number(t.slice(3, 5));

/** The Gulf date (YYYY-MM-DD) of an instant. */
export const gulfDay = (iso: string | number): string =>
  new Date(new Date(iso).getTime() + GULF_MS).toISOString().slice(0, 10);

/** The instant of a Gulf day and clock time. */
export const gulfInstant = (day: string, time: string): string =>
  new Date(Date.parse(`${day}T${time}:00Z`) - GULF_MS).toISOString();

export const addDays = (day: string, n: number): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString()
    .slice(0, 10);

/** The first moment a month may begin: the start of the Gulf day that
 * is 5 UAE working days after payment, or after the month is ready
 * when that is later (`readyAt`, 4wm, 4xb). */
export function floorOf(paidAt: string, readyAt?: string): string {
  const from = Math.max(Date.parse(paidAt),
    readyAt ? Date.parse(readyAt) : 0);
  return gulfInstant(addWorkingDays(gulfDay(from),
    FIRST_DAY_WORKING_DAYS), "00:00");
}

/** The earliest first day to offer: the Gulf date of the floor. */
export const earliestFirstDay = (floor: string): string => gulfDay(floor);

/** Why a chosen first day is refused, in words, or null. */
export function firstDayFault(day: string, floor: string,
  paid: boolean): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)
    || Number.isNaN(Date.parse(`${day}T00:00:00Z`))
    || addDays(day, 0) !== day) {
    return "Choose the first publishing day from the calendar.";
  }
  const first = earliestFirstDay(floor);
  if (day >= first) return null;
  return paid
    ? `Your first publishing day cannot be before ${first}: it must be `
      + "at least 5 working days after your payment "
      + "(weekends and UAE public holidays do not count)."
    : "Your first publishing day must be at least 5 working days after "
      + "you pay (weekends and UAE public holidays do not count). If you "
      + `pay now the earliest day is ${first}.`;
}

/** What the intake shows beside the date picker before payment. */
export const BEFORE_PAYMENT = "5 working days after you pay";

/** The clock time for a piece on a platform and day: the two main
 * windows alternate, the third is rotated every fifth piece; around
 * Friday prayer (12:30 to 14:00) nothing is posted, so it moves. */
export function timeFor(platform: string, day: string, i: number,
  best?: Best): string {
  const w = best?.[platform] && best[platform]!.length >= 2
    ? [best[platform]![0]!, best[platform]![1]!,
      (WINDOWS[platform] ?? WINDOWS["instagram"]!)[2]!]
    : WINDOWS[platform] ?? WINDOWS["instagram"]!;
  let t = i % 5 === 4 ? w[2]! : w[i % 2]!;
  const friday = new Date(`${day}T00:00:00Z`).getUTCDay() === 5;
  const quiet = (x: string) => minutes(x) >= 750 && minutes(x) < 840;
  if (friday && quiet(t)) t = [w[1]!, w[2]!, w[0]!, LAST_WINDOW]
    .find((x) => !quiet(x))!;
  return t;
}

/** The form of a made piece, for the package's per-week mix. */
export function formOf(p: { kind: string; form?: Form; film?: unknown;
  motion?: unknown }): Form {
  if (p.form) return p.form;
  if (p.kind === "carousel") return "carousel";
  if (p.kind === "post") return "static";
  return p.film ? "cinematic" : "motion";
}

/** The mix of a package month (org/packages.json `perPeriod`, 4wn):
 * its counts or, when only a count is known, an even share. */
export function mixOf(count: number, perPeriod?: Partial<Mix>): Mix {
  if (perPeriod) return { static: perPeriod.static ?? 0,
    carousel: perPeriod.carousel ?? 0, motion: perPeriod.motion ?? 0,
    cinematic: perPeriod.cinematic ?? 0 };
  const q = Math.floor(count / 4);
  return { static: q, carousel: q, motion: q,
    cinematic: count - 3 * q };
}

const weekOf = (form: Form, k: number): number =>
  (k + FORMS.indexOf(form)) % WEEKS;

/** Which week each piece falls in: each form is dealt round the four
 * weeks, so every week holds the package's mix. */
export function weeksOf(forms: Form[]): number[] {
  const seen: Record<string, number> = {};
  return forms.map((f) => weekOf(f, seen[f] = (seen[f] ?? -1) + 1));
}

/** A day offset inside a week for item `i` of `m`: spread, one a day. */
const spread = (i: number, m: number): number => Math.floor(i * 7 / m);

function slotAt(day: string, time: string, floor: string,
  from: Slot["timeSource"]): Slot {
  let at = Date.parse(gulfInstant(day, time));
  if (at < Date.parse(floor)) {
    // the first piece never goes before the floor: the next quarter hour
    at = Math.ceil(Date.parse(floor) / (15 * 60_000)) * 15 * 60_000;
  }
  const g = new Date(at + GULF_MS).toISOString();
  const t = g.slice(11, 16);
  const story = new Date(at + STORY_AFTER_MINUTES * 60_000).toISOString();
  return { day: g.slice(0, 10), time: t, publishAt: new Date(at)
    .toISOString(), storyAt: story, timeSource: from };
}

/** The slot of a day a piece already has: the month's own times. */
export function slotOn(p: { day: string; platform: string }, i: number,
  best?: Best): Slot {
  return slotAt(p.day, timeFor(p.platform, p.day, i, best),
    "1970-01-01T00:00:00Z", best?.[p.platform]
    && best[p.platform]!.length >= 2 ? "account-insights" : "default");
}

/** The next free slot for a piece after `now`: a window of its
 * platform on a day when that platform has no other post. */
export function nextFreeSlot(p: { id: string; platform: string },
  all: readonly { id: string; platform: string; day: string }[],
  now: string, best?: Best) {
  const b = best?.[p.platform];
  const w = b && b.length >= 2 ? b : WINDOWS[p.platform]
    ?? WINDOWS["instagram"]!;
  const used = (d: string) => all.some((x) => x.id !== p.id
    && x.platform === p.platform && x.day === d);
  for (let n = 0; n < 60; n++) {
    const day = addDays(gulfDay(now), n);
    const t = w.find((x) => Date.parse(gulfInstant(day, x))
      > Date.parse(now) + HOUR);
    if (!t || used(day)) continue;
    const publishAt = gulfInstant(day, t);
    return { day, time: t, publishAt, storyAt: new Date(Date.parse(
      publishAt) + STORY_AFTER_MINUTES * 60_000).toISOString() };
  }
  throw new Error("no free slot in 60 days");
}

const FORM_WORDS: Record<Form, string> = { static: "a post (kind post)",
  carousel: "a carousel (kind carousel)",
  motion: "a reel with `motion` (kind reel)",
  cinematic: "a reel with a generated `film` (kind reel)" };
export const formWords = (f: Form): string => FORM_WORDS[f];

/** The month's forms from the mix, interleaved: no form twice
 * running while another is left. */
function monthForms(mix: Mix): Form[] {
  const left = { ...mix };
  const out: Form[] = [];
  while (FORMS.some((f) => left[f] > 0)) {
    for (const f of FORMS) if (left[f] > 0) { out.push(f); left[f]--; }
  }
  return out;
}

/** The month before it is written: a day and a form for each piece,
 * the mix dealt round the four weeks, from the first day. */
export function slotsOf(firstDay: string, mix: Mix, n: number):
  { day: string; form: Form }[] {
  const all = monthForms(mix);
  const forms = all.length === n ? all
    : Array.from({ length: n }, (_x, i) => FORMS[i % FORMS.length]!);
  const weeks = weeksOf(forms);
  const out: { day: string; form: Form }[] = [];
  for (let w = 0; w < WEEKS; w++) {
    const idx = forms.map((_f, i) => i).filter((i) => weeks[i] === w);
    idx.forEach((i, k) => out.push({ day: addDays(firstDay,
      w * 7 + spread(k, idx.length)), form: forms[i]! }));
  }
  return out;
}

export type Planned = { platform: string; kind: string; form?: Form;
  film?: unknown; motion?: unknown };

const isVideo = (p: Planned): boolean => ["motion", "cinematic"]
  .includes(formOf(p));

/** No video before `from` (4xa: its script deadline, its making and one
 * working day of review). A video that falls earlier swaps days with
 * the first static or carousel that falls on or after `from`, so the
 * statics and carousels fill the first days; with none to swap, it is
 * moved to `from`. */
function videosLate(pieces: Planned[], out: Slot[], from: string,
  floor: string, best?: Best) {
  const src = (p: string): Slot["timeSource"] =>
    best?.[p] && best[p]!.length >= 2 ? "account-insights" : "default";
  const put = (i: number, day: string) => {
    const p = pieces[i]!.platform;
    out[i] = slotAt(day, timeFor(p, day, i, best), floor, src(p));
  };
  const free = pieces.map((_p, i) => i).filter((i) => !isVideo(pieces[i]!)
    && out[i]!.day >= from).sort((a, b) => out[a]!.day < out[b]!.day
    ? -1 : 1);
  pieces.forEach((p, i) => {
    if (!isVideo(p) || out[i]!.day >= from) return;
    const j = free.shift();
    if (j === undefined) return put(i, from);
    const [di, dj] = [out[i]!.day, out[j]!.day];
    put(i, dj); put(j, di);
  });
}

/** A slot for every piece of the month: from `firstDay` (never before
 * `floor`), by the package's mix, at the platform's own window; no
 * video before `videoFrom` when it is given (4xa). */
export function planMonth(pieces: Planned[], firstDay: string,
  floor: string, best?: Best, videoFrom?: string): Slot[] {
  const forms = pieces.map(formOf);
  const weeks = weeksOf(forms);
  const out: Slot[] = new Array(pieces.length);
  for (let w = 0; w < WEEKS; w++) {
    const idx = pieces.map((_p, i) => i).filter((i) => weeks[i] === w);
    idx.forEach((i, n) => {
      const day = addDays(firstDay, w * 7 + spread(n, idx.length));
      const p = pieces[i]!.platform;
      out[i] = slotAt(day, timeFor(p, day, i, best), floor,
        best?.[p] && best[p]!.length >= 2 ? "account-insights" : "default");
    });
  }
  if (videoFrom) videosLate(pieces, out, videoFrom, floor, best);
  return out;
}

export const timeLabel = (t: string): string => clock(minutes(t));
