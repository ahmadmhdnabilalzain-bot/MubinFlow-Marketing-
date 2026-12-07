// What is learned: the week's note, built from the 72-hour judgements
// and held to its evidence; and the rule that the next calendar cites
// a signed note or says why it does not.
import type { MarketingLearningNote } from "@payroll/contract";

/** A judged post as the note reads it. `ratio` is its figure over the
 * median it was judged against; absent where it was not judged. */
export type NotePost = {
  id: string; hook: string; kind: string; length: string; hour: string;
  ratio: number | null;
};

type Finding = MarketingLearningNote["findings"][number];
const ABOUT = [["hook", "hook"], ["kind", "kind"], ["length", "length"],
  ["hour", "hour"]] as const;

/** A group is better above this ratio, worse below its mirror. */
export const MARKETING_NOTE_BAND = 0.2;
/** Posts a finding needs; fewer than two is not stated at all. */
export const MARKETING_NOTE_MIN = 5;

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

/** The findings the posts support: each group by hook, kind, length
 * and hour that did better or worse, with its posts and figures. A
 * group of fewer than five is an early sign; one post says nothing. */
export function marketingNoteFindings(posts: readonly NotePost[]):
  Finding[] {
  const judged = posts.filter((p) => p.ratio !== null);
  const out: Finding[] = [];
  for (const [about, field] of ABOUT) {
    const groups = new Map<string, NotePost[]>();
    for (const p of judged) {
      groups.set(p[field], [...(groups.get(p[field]) ?? []), p]);
    }
    for (const [label, g] of [...groups].sort()) {
      const r = mean(g.map((p) => p.ratio as number));
      if (g.length < 2 || Math.abs(r - 1) < MARKETING_NOTE_BAND) continue;
      const direction = r > 1 ? "better" : "worse";
      const strength = g.length >= MARKETING_NOTE_MIN ? "finding"
        : "early-sign";
      out.push({ about, label, direction, strength,
        posts: g.map((p) => p.id).slice(0, 100),
        figures: `${g.length} posts, on average ${Math.round(r * 100)}% `
          + "of the median they were judged against",
        says: `${about} "${label}" did ${direction} than the account's `
          + `usual${strength === "early-sign" ? " (an early sign: fewer "
            + `than ${MARKETING_NOTE_MIN} posts)` : ""}` });
    }
  }
  return out;
}

/** What is wrong with a note against the judgements it rests on:
 * a post it names that was not judged, or a finding stated as sure
 * from too few posts. Empty where it holds. */
export function marketingNoteProblems(note: MarketingLearningNote,
  judged: readonly string[]): string[] {
  const known = new Set(judged);
  const out: string[] = [];
  note.findings.forEach((f, i) => {
    const miss = f.posts.filter((p) => !known.has(p));
    if (miss.length > 0) {
      out.push(`finding ${i + 1} names ${miss.length} post(s) with no `
        + "72-hour judgement");
    }
    if (f.strength === "finding" && new Set(f.posts).size < 5) {
      out.push(`finding ${i + 1} is stated from fewer than five posts`);
    }
  });
  return out;
}

const MARK = (week: string) => `learning-note/${week}`;
const lines = (changes: unknown): string[] => {
  if (Array.isArray(changes)) return changes.map(String);
  const n = (changes as { notApplicable?: unknown } | undefined)
    ?.notApplicable;
  return typeof n === "string" ? [n] : [];
};

/** Whether a calendar cites a signed note (`learning-note/<week>`)
 * with what it did about it, or says why not: a line that names the
 * note and gives at least 20 characters of words. */
export function marketingCalendarCitesNote(
  calendar: { calendarHeader?: unknown; reservePosts?: unknown },
  week: string): boolean {
  const r = calendar.reservePosts as { changesSinceLastVersion?: unknown }
    | undefined;
  return lines(r?.changesSinceLastVersion).some((l) => {
    const at = l.indexOf(MARK(week));
    return at >= 0 && l.slice(at + MARK(week).length).trim().length >= 20;
  });
}
