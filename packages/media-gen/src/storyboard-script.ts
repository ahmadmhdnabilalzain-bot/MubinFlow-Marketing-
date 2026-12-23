// Script reading: plain script text to scenes, people, action and
// speech. Lines: `Title:`, `Outline:`, `Character: Name (age): bio`,
// a scene heading (`INT. SHOP - DAY`), `Cast: A, B`, `> action` (or
// `△ action`), `NAME: (note) line`, `[caption]`; other lines are action.

import { refuseYoungPerson } from "./adults";

export type Beat =
  | { kind: "action"; text: string }
  | { kind: "line"; who: string; text: string; note?: string }
  | { kind: "caption"; text: string };

export type Time = "day" | "night" | "dawn" | "dusk";

export type SceneDoc = {
  id: string; heading: string; place: string; time: Time;
  inside: boolean | null; cast: string[]; beats: Beat[];
};

export type Person = { name: string; bio: string };
export type ScriptDoc = { title: string; outline: string;
  people: Person[]; scenes: SceneDoc[] };

export type ScriptOut = { ok: true; doc: ScriptDoc }
  | { ok: false; message: string };

const HEAD = new RegExp("^(?:scene\\s*\\d+\\s*[-:.]\\s*)?"
  + "(int\\/ext|int|ext)\\.?\\s+(.+?)\\s*[-–—]\\s*"
  + "(day|night|dawn|dusk|morning|evening)\\s*$", "i");
const SAID = new RegExp("^([\\p{L}][\\p{L}\\p{N} '-]{0,30}):\\s*"
  + "(?:[(（]([^)）]*)[)）]\\s*)?(.*)$", "u");
const TIMES: Record<string, Time> = { day: "day", morning: "day",
  night: "night", dawn: "dawn", dusk: "dusk", evening: "dusk" };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "").slice(0, 40);

/** The id a name or place gets in the continuity sheet. */
export const idOf = (s: string) => slug(s) || "x";

function heading(m: RegExpMatchArray, n: number, raw: string): SceneDoc {
  const kind = m[1]!.toLowerCase();
  return { id: `s${n}`, heading: raw, place: m[2]!.trim(),
    time: TIMES[m[3]!.toLowerCase()]!,
    inside: kind === "ext" ? false : kind === "int" ? true : null,
    cast: [], beats: [] };
}

function addCast(s: SceneDoc, names: string[]) {
  for (const n of names) {
    const k = n.trim();
    if (k && !s.cast.some((c) => c.toLowerCase() === k.toLowerCase())) {
      s.cast.push(k);
    }
  }
}

/** Reads a script. A line before the first scene is refused. */
export function readScript(text: string): ScriptOut {
  const doc: ScriptDoc = { title: "", outline: "", people: [], scenes: [] };
  const lines = text.replace(/：/g, ":").replace(/△/g, "> ").split(/\r?\n/);
  let cur: SceneDoc | undefined;
  for (const [i, raw] of lines.entries()) {
    const l = raw.trim();
    if (!l) continue;
    const at = `line ${i + 1}`;
    const meta = /^(title|outline|character|cast):\s*(.*)$/i.exec(l);
    const h = HEAD.exec(l);
    if (h) { cur = heading(h, doc.scenes.length + 1, l);
      doc.scenes.push(cur); continue; }
    if (meta) {
      const k = meta[1]!.toLowerCase(), v = meta[2]!.trim();
      if (k === "title") doc.title = v;
      else if (k === "outline") doc.outline = v;
      else if (k === "character") {
        const p = /^([^:(]+?)\s*(?:\(([^)]*)\))?\s*(?::\s*(.*))?$/.exec(v);
        const bio = [p?.[2], p?.[3]].filter(Boolean).join(", ");
        const name = (p?.[1] ?? v).trim();
        const young = refuseYoungPerson(name, p?.[2], bio);
        if (young) return { ok: false, message: young.message };
        doc.people.push({ name, bio });
      } else {
        if (!cur) return { ok: false, message: `${at} is before a scene` };
        addCast(cur, v.split(/[,،]/));
      }
      continue;
    }
    if (!cur) return { ok: false, message: `${at} is before the first scene` };
    const cap = /^\[(.+)\]$/.exec(l);
    const say = SAID.exec(l);
    if (cap) cur.beats.push({ kind: "caption", text: cap[1]!.trim() });
    else if (l.startsWith(">")) cur.beats.push({ kind: "action",
      text: l.slice(1).trim() });
    else if (say && say[3]) { cur.beats.push({ kind: "line",
      who: say[1]!.trim(), text: say[3].trim(),
      ...(say[2] ? { note: say[2].trim() } : {}) });
      addCast(cur, [say[1]!]); }
    else cur.beats.push({ kind: "action", text: l });
  }
  if (doc.scenes.length === 0) return { ok: false,
    message: "the script has no scene heading" };
  for (const s of doc.scenes) {
    if (s.beats.length === 0) return { ok: false,
      message: `scene ${s.id} (${s.place}) has nothing in it` };
  }
  return { ok: true, doc: named(doc) };
}

/** Adds scene cast found by name in the action, and any speaker who
 * has no `Character:` line gets an empty entry. */
function named(doc: ScriptDoc): ScriptDoc {
  for (const s of doc.scenes) for (const n of s.cast) {
    if (!doc.people.some((p) => p.name.toLowerCase() === n.toLowerCase())) {
      doc.people.push({ name: n, bio: "" });
    }
  }
  for (const s of doc.scenes) {
    const text = s.beats.map((b) => b.kind === "action" ? b.text : "")
      .join(" ").toLowerCase();
    for (const p of doc.people) {
      if (text.includes(p.name.toLowerCase())) addCast(s, [p.name]);
    }
  }
  return doc;
}
