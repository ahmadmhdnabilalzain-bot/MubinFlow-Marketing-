// Take log: every attempt recorded with prompt, settings, cost and
// verdict. It refuses a repeat of the same prompt, settings and model
// for a shot ("never the same prompt again", cookbook part 4, read
// 2026-12-10), and an attempt after a keep. No call is made here.
import { Take, type Refused, type TakeIn } from "./takes-types";

export type TakeLog = {
  record(input: unknown): { ok: true; take: Take } | Refused;
  forShot(shot: string): Take[];
  all(): Take[];
};

const same = (a: Take, b: Take) => a.model === b.model
  && a.prompt === b.prompt
  && JSON.stringify(a.settings, Object.keys(a.settings).sort())
    === JSON.stringify(b.settings, Object.keys(b.settings).sort());

function judge(t: Take, mine: Take[]): string | null {
  const last = mine[mine.length - 1];
  if (t.attempt !== mine.length + 1) {
    return `shot ${t.shot}: the next attempt is ${mine.length + 1}, `
      + `not ${t.attempt}`;
  }
  if (last?.verdict === "keep") {
    return `shot ${t.shot}: attempt ${last.attempt} was kept; no more `
      + "paid takes of it";
  }
  if (t.attempt > 1 && t.change.trim() === "") {
    return `shot ${t.shot}: say the one thing changed since attempt `
      + `${t.attempt - 1}`;
  }
  if (t.attempt === 1 && t.move !== "first") {
    return `shot ${t.shot}: the first attempt has move "first"`;
  }
  if (t.attempt > 1 && t.move === "first") {
    return `shot ${t.shot}: only attempt 1 has move "first"`;
  }
  if (mine.some((m) => same(m, t))) {
    return `shot ${t.shot}: the same prompt, settings and model were `
      + "already tried; change one thing first";
  }
  return null;
}

/** An empty log, or one started from stored takes. */
export function createTakeLog(stored: TakeIn[] = []): TakeLog {
  const takes: Take[] = [];
  const forShot = (s: string) => takes.filter((t) => t.shot === s);
  const record: TakeLog["record"] = (input) => {
    const p = Take.safeParse(input);
    if (!p.success) {
      const at = p.error.issues.map((i) => i.path.join(".") || "(take)");
      return { ok: false, message: "the take does not match its form "
        + `at ${at.slice(0, 4).join(", ")}` };
    }
    const why = judge(p.data, forShot(p.data.shot));
    if (why) return { ok: false, message: why };
    takes.push(p.data);
    return { ok: true, take: p.data };
  };
  for (const s of stored) {
    const r = record(s);
    if (!r.ok) throw new Error(`stored take refused: ${r.message}`);
  }
  return { record, forShot, all: () => takes.slice() };
}
