// Multi-shot clips: consecutive shots of one scene merged into one
// call for a model that takes several shots at once, within the
// model's limits (length, pictures, prompt size). A shot that cannot
// fit a clip alone is refused, never cut.
import type { PlannedShot } from "./film-plan";

export type GroupLimits = { seconds: number; pictures: number;
  promptChars: number };

/** Seedance-style defaults: 15 s, 9 pictures, 5000 characters. */
export const GROUP_DEFAULTS: GroupLimits = { seconds: 15, pictures: 9,
  promptChars: 5000 };

export type Group = { id: string; shots: string[]; seconds: number;
  files: string[]; prompt: string };

export type GroupOut = { ok: true; groups: Group[] }
  | { ok: false; message: string };

const sceneOf = (id: string) => id.split("-")[0]!;

function text(items: { id: string; s: number; p: string }[]) {
  let at = 0;
  return items.map((x, i) => {
    const line = `Shot ${i + 1} (${at}-${at + x.s}s): ${x.p}`;
    at += x.s;
    return line;
  }).join("\n");
}

/** Groups planned shots into clips. */
export function groupShots(shots: PlannedShot[],
  limits: GroupLimits = GROUP_DEFAULTS): GroupOut {
  const groups: Group[] = []; let cur: PlannedShot[] = [];
  const files = (l: PlannedShot[]) => [...new Set(
    l.flatMap((s) => s.references.map((r) => r.file)))];
  const body = (l: PlannedShot[]) => text(l.map((s) => ({ id: s.id,
    s: s.seconds, p: s.prompt })));
  const fits = (l: PlannedShot[]) =>
    l.reduce((a, s) => a + s.seconds, 0) <= limits.seconds
    && files(l).length <= limits.pictures
    && body(l).length <= limits.promptChars;
  const close = () => {
    if (!cur.length) return;
    groups.push({ id: `g${groups.length + 1}`, shots: cur.map((s) => s.id),
      seconds: cur.reduce((a, s) => a + s.seconds, 0), files: files(cur),
      prompt: body(cur) });
    cur = [];
  };
  for (const s of shots) {
    if (!fits([s])) return { ok: false,
      message: `shot "${s.id}" is too big for one clip` };
    const same = cur.length === 0 || sceneOf(cur[0]!.id) === sceneOf(s.id);
    if (!same || !fits([...cur, s])) close();
    cur.push(s);
  }
  close();
  return { ok: true, groups };
}
