// The walk: in the services no read of a talk, a task or a document may
// turn a failure into an empty answer, unless it is named here with the
// reason it is safe.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const DIR = new URL("../../../src/marketing/services/", import.meta.url);
const EMPTY = "(undefined|null|\\[\\]|\\{\\})";
const READ = new RegExp("const (\\w+)(?: = |\\s*=\\s*\\n\\s*)"
  + "(?:[\\w.?]+\\s*\\?\\s*undefined\\s*:\\s*)?await [\\w.]*?\\."
  + "(?:get|list)\\(\\s*[^;]*?\"(consult|task|document|client-change)\"", "g");

/** Each `name ok ? x : empty`, and `if (!name.ok) return empty`. */
export function emptied(source: string): string[] {
  const out: string[] = [];
  for (const m of source.matchAll(READ)) {
    const name = m[1]!;
    // up to the next binding of the same name
    const after = source.slice(m.index! + m[0].length)
      .split(new RegExp(`const ${name}\\b`))[0]!;
    const shapes = [
      `\\b${name}\\??\\.ok \\?[^;?]*?:\\s*${EMPTY}`,
      `if \\(!${name}\\??\\.ok\\)\\s*(return\\s*${EMPTY}?;|continue;)`,
    ];
    if (shapes.some((s) => new RegExp(s).test(after))) {
      out.push(`${name}:${m[2]}`);
    }
  }
  return out;
}

/** file and read, and why an empty answer there is safe. */
const STRICTER = "read as none, the check that follows refuses more";
const SHOWN = "shown to a reader only; nothing is let through by it";
const NAMED: Record<string, string> = {
  "asked-person.ts had:task":
    "null is 'not saved': the agent is told nobody was asked",
  "must-rulings.ts row:task":
    "only not-found reaches it: a failed read throws first",
  "intake-logo-colours.ts row:task":
    "only not-found reaches it: a failed read throws first",
  "effort.ts c:consult": "the job a cost is booked to; nothing waits on it",
  "matter-order.ts got:task":
    "only not-found reaches it: a failed read throws first",
  "talk-ruler-view.ts task:task":
    "only not-found reaches it: a failed read throws first",
  "talks-take-up.ts other:task":
    "only not-found reaches it: a failed read places nothing",
  "support-row.ts tasks:task": "null is its own answer: not counted yet",
  "talks-held.ts got:task": "unread, the row is filed: one more word",
  "talk-dial.ts got:consult":
    "unread, the call stays open on file and the seat is called again",
  "talks-alarm.ts docs:document": "with no job the talk holds every order",
  "toolhost-calendar.ts l:document": SHOWN,
  "toolhost-moves.ts l:document": STRICTER,
  "toolhost-shown.ts b:document": STRICTER,
  "toolhost-review.ts docs:document": SHOWN,
  "toolhost-site-rivals.ts l:document": STRICTER,
  "toolhost-talk-view.ts l:consult": SHOWN,
  "toolhost-web-allow.ts l:document": STRICTER,
  "which-order.ts got:task":
    "only not-found reaches it: a failed read returns first, the row stays",
};

const found = () => [...new Set(readdirSync(DIR)
  .filter((f) => f.endsWith(".ts"))
  .flatMap((f) => emptied(readFileSync(new URL(f, DIR), "utf8"))
    .map((x) => `${f} ${x}`)))].sort();

describe("a failed read of a talk, task or document", () => {
  it.each([
    'const r = await s.get(c, "consult", id);\n'
      + " return r.ok ? r.record : undefined;",
    'const l = await ops.list(c, "document", f);\n'
      + " return l.ok ? l.records.map((x) => x) : [];",
    'const t = await ops.get(c, "task", id);\n if (!t.ok) return;',
  ])("is seen by the walk: %s", (source) => {
    expect(emptied(source)).toHaveLength(1);
  });
  it("is emptied only where named, with its reason", () => {
    expect(found()).toEqual(Object.keys(NAMED).sort());
  });
  it("names a reason for each", () => {
    for (const why of Object.values(NAMED)) {
      expect(why.length).toBeGreaterThan(20);
    }
  });
});
