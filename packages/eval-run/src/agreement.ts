// Two-judge agreement: the same rubric line and answer go to two
// judge calls; the report gives how often they agree and the lines
// where they split.
import type { ModelSession, RunLimits } from "@payroll/marketing-runner";
import { gradeOnce, type GradeItem, type Graded } from "./graded";

export type Split = { id: string; one: number | null;
  two: number | null; gap: number };
export type Agreement = { items: number; both: number; exact: number;
  within1: number; rate: number; splits: Split[] };

const score = (g: Graded) => g.ok && g.grade ? g.grade.score : null;

/** Compares two judges' grades, item by item. Only items both graded
 * count towards the rate; a failed grading is listed as a split. */
export function agreement(items: GradeItem[], one: Graded[],
  two: Graded[]): Agreement {
  const splits: Split[] = [];
  let both = 0;
  let exact = 0;
  let within1 = 0;
  items.forEach((it, i) => {
    const [x, y] = [score(one[i]!), score(two[i]!)];
    if (x === null || y === null) {
      splits.push({ id: it.id, one: x, two: y, gap: NaN });
      return;
    }
    both += 1;
    const gap = Math.abs(x - y);
    if (gap === 0) exact += 1;
    else splits.push({ id: it.id, one: x, two: y, gap });
    if (gap <= 1) within1 += 1;
  });
  return { items: items.length, both, exact, within1,
    rate: both === 0 ? 0 : Math.round(exact * 1000 / both) / 1000,
    splits };
}

/** Grades every item with each session, then reports agreement. */
export async function gradeTwice(items: GradeItem[],
  sessions: [ModelSession, ModelSession], model: string,
  limits: RunLimits): Promise<{ one: Graded[]; two: Graded[];
  report: Agreement }> {
  const run = (s: ModelSession) => Promise.all(items.map((it) =>
    gradeOnce(s, model, limits, it)));
  const [one, two] = await Promise.all([run(sessions[0]),
    run(sessions[1])]);
  return { one, two, report: agreement(items, one, two) };
}

/** A short markdown account of the agreement. */
export function agreementMd(r: Agreement): string {
  const out = [`Judges agreed on ${r.exact} of ${r.both} graded `
    + `(${Math.round(r.rate * 100)}%); within one point on `
    + `${r.within1}.`];
  for (const s of r.splits) {
    out.push(`- ${s.id}: judge one ${s.one ?? "failed"}, judge two `
      + `${s.two ?? "failed"}`);
  }
  return out.join("\n");
}
