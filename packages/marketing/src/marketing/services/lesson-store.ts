// The lesson store: lessons kept by client and id, one rule for
// writing (parsed, never overwritten by another client's record), what
// each task was shown, and the repeats counted for each role. Agency
// lessons are read across clients only through `agency`, approved ones
// only; every other read names its client.
import { MarketingLesson } from "@payroll/contract";

/** What one open proposal is per client: the roles, the artifacts and
 * the ground. A later return adds to it; it does not open another. */
export const marketingLessonKey = (l: { roles: readonly string[];
  artifacts: readonly string[]; ground: string }) =>
  [[...l.roles].sort().join(","),
  [...l.artifacts].sort().join(","), l.ground].join("|");

export type MarketingLessonAnswer<T extends object> =
  ({ ok: true } & T) | { ok: false; code: string; message: string };

const no = (code: string, message: string) =>
  ({ ok: false as const, code, message });

/** Where a lesson was shown: the task's client, role and artifact. */
export type MarketingLessonShown = {
  client: string; role: string; artifact: string; task: string;
};

export type MarketingLessonStore = {
  /** Keeps a new lesson; refused if its id is taken. */
  put(raw: unknown): MarketingLessonAnswer<{ lesson: MarketingLesson }>;
  /** Replaces a lesson of the same client and id. */
  replace(raw: unknown): MarketingLessonAnswer<{ lesson: MarketingLesson }>;
  get(client: string, id: string): MarketingLesson | null;
  /** A lesson by id alone, for one that was shown to a task. */
  find(id: string): MarketingLesson | null;
  list(client: string): MarketingLesson[];
  /** Approved agency lessons of every client, for matching only. */
  agency(): MarketingLesson[];
  /** Counts a showing: hits plus one and the time, for each lesson;
   * and notes where it was shown. */
  show(lessons: readonly MarketingLesson[], at: string,
    to: MarketingLessonShown): void;
  /** Whether the lesson was shown to a task of this role on this
   * artifact for this client. */
  wasShown(client: string, role: string, artifact: string,
    id: string): boolean;
  /** The ids of lessons shown to tasks of this role on this artifact. */
  shownIds(client: string, role: string, artifact: string): string[];
  /** The open proposal of a client under one key, if any. */
  open(client: string, key: string): MarketingLesson | null;
  /** Counts one held lesson, once for each tag. */
  hold(id: string, tag: string): boolean;
  /** Counts a repeat by a role; says how many that role has made. */
  repeat(id: string, role: string): number;
};

/** An in-memory store; the host binds the same shape to the Store. */
export function marketingMemoryLessonStore(): MarketingLessonStore {
  const rows = new Map<string, MarketingLesson>();
  const key = (c: string, id: string) => `${c}\u0000${id}`;
  const shown = new Set<string>();
  const reach = new Map<string, Set<string>>();
  const held = new Set<string>();
  const roleRepeats = new Map<string, number>();
  const get = (c: string, id: string) => rows.get(key(c, id)) ?? null;
  const parse = (raw: unknown) => MarketingLesson.safeParse(raw);
  const badAt = (e: { issues: { path: PropertyKey[]; message: string }[] }) =>
    "the lesson is not valid: " + e.issues.slice(0, 4).map((i) =>
      `${i.path.map(String).join(".")} ${i.message}`).join("; ");
  return {
    get,
    find: (id) => [...rows.values()].find((r) => r.id === id) ?? null,
    list: (client) => [...rows.values()].filter((r) => r.client === client)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt)
        || a.id.localeCompare(b.id)),
    agency: () => [...rows.values()].filter((r) => r.scope === "agency"
      && r.status === "approved"),
    put(raw) {
      const p = parse(raw);
      if (!p.success) return no("bad-lesson", badAt(p.error));
      if ([...rows.values()].some((r) => r.id === p.data.id)) {
        return no("exists", "that lesson id is taken");
      }
      rows.set(key(p.data.client, p.data.id), p.data);
      return { ok: true, lesson: p.data };
    },
    replace(raw) {
      const p = parse(raw);
      if (!p.success) return no("bad-lesson", badAt(p.error));
      if (!get(p.data.client, p.data.id)) {
        return no("no-lesson", "no lesson under that id");
      }
      rows.set(key(p.data.client, p.data.id), p.data);
      return { ok: true, lesson: p.data };
    },
    show(lessons, at, to) {
      for (const l of lessons) {
        const k = key(l.client, l.id);
        const now = rows.get(k);
        if (!now) continue;
        const who = reach.get(l.id) ?? new Set<string>();
        who.add(to.client);
        reach.set(l.id, who);
        rows.set(k, { ...now, hits: now.hits + 1, lastHitAt: at,
          reach: who.size });
        shown.add([to.client, to.role, to.artifact, l.id].join("\u0000"));
      }
    },
    wasShown: (client, role, artifact, id) =>
      shown.has([client, role, artifact, id].join("\u0000")),
    shownIds: (client, role, artifact) => [...shown].map((s) =>
      s.split("\u0000")).filter((s) => s[0] === client && s[1] === role
      && s[2] === artifact).map((s) => s[3] as string),
    open: (client, key) => [...rows.values()].find((r) =>
      r.client === client && r.status === "proposed"
      && marketingLessonKey(r) === key) ?? null,
    hold(id, tag) {
      const l = [...rows.values()].find((r) => r.id === id);
      const k = `${id}\u0000${tag}`;
      if (!l || held.has(k)) return false;
      held.add(k);
      rows.set(key(l.client, l.id), { ...l, held: l.held + 1 });
      return true;
    },
    repeat(id, role) {
      const l = [...rows.values()].find((r) => r.id === id);
      if (!l) return 0;
      rows.set(key(l.client, l.id), { ...l, repeats: l.repeats + 1 });
      const k = `${id}\u0000${role}`;
      const n = (roleRepeats.get(k) ?? 0) + 1;
      roleRepeats.set(k, n);
      return n;
    },
  };
}
