// LEDGER 4pt (am-1, am-2): what the agent says about the files of a
// turn must match the record, and a deliverable list must not promise
// placeholders the client never asked for. The code holds the facts
// (the record's list of this turn's files with what was read); the
// agent's reply is checked against them after the call.
import type {
  MarketingIntakeChatState, MarketingIntakeUpload,
} from "@payroll/contract";

/** One file of this turn, as the record holds it. */
export type MarketingTurnFile = { name: string; read: boolean };

/** The distinct files of a record of sends (am-6): the same file may be
 * sent again, so a file is listed once, by name, and is read when ANY
 * send of it was read. Order of first send. */
export function marketingDistinctFiles<T extends { name: string;
  read: boolean }>(sends: readonly T[]): T[] {
  const seen = new Map<string, T>();
  for (const u of sends) {
    const was = seen.get(u.name);
    if (!was || (!was.read && u.read)) seen.set(u.name, { ...u, read:
      u.read || was?.read === true });
  }
  return [...seen.values()];
}

/** The files the client handed over in its last turn: each read when any
 * send of it (this turn or before) was read (am-6). Empty when the last
 * turn carried no upload. */
export function marketingTurnFiles(st: MarketingIntakeChatState):
MarketingTurnFile[] {
  const last = st.turns.at(-1);
  if (last?.from !== "client" || !last.text.includes("[the client "
    + "uploaded ")) return [];
  const here = st.uploads.filter((u: MarketingIntakeUpload) =>
    u.at === last.at).map((u) => u.name);
  return marketingDistinctFiles(st.uploads).filter((f) =>
    here.includes(f.name)).map((f) => ({ name: f.name, read: f.read }));
}

/** The facts, in words, for the agent's notice. */
export function marketingFactsText(files: MarketingTurnFile[]): string {
  const ok = files.filter((f) => f.read).map((f) => f.name);
  const bad = files.filter((f) => !f.read).map((f) => f.name);
  return `this turn the client sent exactly ${files.length} file(s); `
    + `${ok.length} read (${ok.join(", ") || "none"}); `
    + `${bad.length} could not be read (${bad.join(", ") || "none"})`;
}

const WORDS: Record<string, number> = { one: 1, two: 2, three: 3,
  four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
  sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20 };
const NOUN = "files?|screenshots?|screens?|images?|photos?|pictures?"
  + "|uploads?|sends?|submissions?|documents?|pdfs?|pngs?|jpe?gs?"
  + "|attachments?";
const COUNT = new RegExp("\\b(all\\s+(?:the\\s+)?)?(\\d+|"
  + `${Object.keys(WORDS).join("|")})\\s+(?:[a-z]+\\s+)?(${NOUN})\\b`,
"gi");
const SENDS = /^(?:uploads?|sends?|submissions?)$/i;
const SAY_NO = new RegExp("(?:can(?:no|')?t|could(?:n't| not)|cannot"
  + "|doesn't|does not|didn't|did not|won't|unable to)\\s+(?:be\\s+)?"
  + "(?:read|open|opened|load|loaded|view|see|display)|unreadable"
  + "|not (?:been )?(?:read|readable|opened)|failed to (?:read|open)"
  + "|doesn't read", "i");
const SAY_YES = new RegExp("\\b(?:read|reads|reviewed|opened|opens"
  + "|looked at|can see|saw|seen|viewed|went through)\\b", "i");

const tokens = (name: string) => name.toLowerCase()
  .replace(/\.[a-z0-9]{1,8}$/, "").split(/[^a-z]+/).filter((t) =>
    t.length >= 4);

/** Whether a clause names this file: its name, its name without the
 * extension, or a word that only this file's name carries. */
function names(clause: string, f: MarketingTurnFile,
  all: MarketingTurnFile[]): boolean {
  const n = f.name.toLowerCase();
  const stem = n.replace(/\.[a-z0-9]{1,8}$/, "");
  if (clause.includes(n)) return true;
  if (stem.length >= 3 && clause.includes(stem)) {
    // files that share a stem (favicon.png, favicon.svg) are told apart
    // by their extension word: "the png favicon" names only the png
    const ext = /\.([a-z0-9]{1,8})$/.exec(n)?.[1];
    const twin = all.some((o) => o !== f
      && o.name.toLowerCase().replace(/\.[a-z0-9]{1,8}$/, "") === stem);
    return !twin || !ext || new RegExp(`\\b${ext}\\b`).test(clause);
  }
  const others = new Set(all.filter((o) => o !== f)
    .flatMap((o) => tokens(o.name)));
  return tokens(f.name).some((t) => !others.has(t)
    && new RegExp(`\\b${t}`).test(clause));
}

/** The sentence of `at` in `say`: from the last stop before it. */
function sentenceAt(say: string, at: number): string {
  const from = Math.max(...[".", "!", "?", "\n"].map((c) =>
    say.lastIndexOf(c, at - 1)));
  const next = say.slice(at).search(/[.!?\n]/);
  return say.slice(from + 1, next < 0 ? undefined : at + next);
}

/** What the agent's reply gets wrong about this turn's files, against
 * the record. Empty when the reply is in step with it. `cue`: a
 * document, not a reply: a count is judged only in a sentence that
 * says the files were sent (so "3 hero images" is not one), and a
 * record with no files still judges a stated count (LEDGER 4pt, am-4).
 * `total`: the sends in all (a file sent twice is two sends); with
 * `distinct` (the count of distinct files), a count of files, screens or
 * screenshots is judged against the distinct record and only a count of
 * uploads or sends against `total` (am-6). `groups` (am-25): the sizes
 * of the groups of files (one extension, one folder); a count of files,
 * screens, screenshots or images may be the size of any group, a count
 * of uploads or sends may not. */
export function marketingUploadFaults(say: string,
  files: MarketingTurnFile[], total: number, cue?: RegExp,
  distinct?: number, groups: readonly number[] = []): string[] {
  if (files.length === 0 && !cue) return [];
  const faults: string[] = [];
  const okN = files.filter((f) => f.read).length;
  const kinds = [files.length, okN, files.length - okN];
  const base = distinct === undefined ? [...kinds, total]
    : [...kinds, distinct];
  const ofFiles = new Set([...base, ...groups]);
  const ofSends = new Set([...base, total]);
  for (const m of say.matchAll(COUNT)) {
    if (cue && !cue.test(sentenceAt(say, m.index ?? 0))) continue;
    const raw = (m[2] ?? "").toLowerCase();
    const n = WORDS[raw] ?? Number(raw);
    const allowed = SENDS.test(m[3] ?? "") ? ofSends : ofFiles;
    const ok = m[1] ? n === files.length : allowed.has(n);
    if (!ok) faults.push(`you wrote "${m[0].trim()}" but the record `
      + `has ${files.length} file(s)${cue ? "" : " this turn"}`);
  }
  for (const c of say.toLowerCase().split(/[!?;\n,]|\.(?=\s|$)|\bbut\b/)) {
    for (const f of files) {
      if (!names(c, f, files)) continue;
      if (f.read && SAY_NO.test(c)) faults.push(`you said ${f.name} did `
        + "not read, but the record has it read");
      if (!f.read && !SAY_NO.test(c) && SAY_YES.test(c)) faults.push(
        `you said ${f.name} was read, but the record has it unread`);
    }
  }
  return [...new Set(faults)];
}

const PROMISE = new RegExp("\\bplace-?holders?\\b|\\bdummy\\b|\\blorem\\b"
  + "|\\btemporary\\s+(?:copy|text|photos?|images?|pictures?)\\b"
  + "|تجريبي|مؤقت", "i");

/** Lines of a deliverable list that promise placeholders, unless the
 * client's own words in the chat ask for them (an upload note, which
 * holds a file's text, is not the client's word). */
export function marketingPlaceholderFaults(list: readonly string[],
  st: MarketingIntakeChatState): string[] {
  const said = st.turns.filter((t) => t.from === "client")
    .map((t) => t.text.replace(/\[the client uploaded[^\]]*\]/g, ""))
    .join("\n");
  if (PROMISE.test(said)) return [];
  return list.filter((l) => PROMISE.test(l)).map((l) => `deliverables: `
    + `"${l.slice(0, 80)}" promises placeholders; the client has not `
    + "asked for them. A client who lacks copy or photos is a gap to "
    + "settle (who writes or shoots them), not a placeholder");
}
