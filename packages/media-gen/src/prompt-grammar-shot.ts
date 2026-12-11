// The grammar of one shot, the same for every film family. Order:
// framing and lens, the one camera move with where it starts and
// ends, who does what and why, the setting, the light, what is said,
// and the state the shot ends on. The camera words arrive already
// checked (prompt-film-check.ts); the dialect gives only the head.
import type { FilmDialect } from "./prompt-dialect-types";
import type { Canon } from "./prompt-film-check";
import type { Shot } from "./prompt-types";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** "slow push-in", "locked-off", "90-degree orbit". */
export function cameraPhrase(c: Canon, degrees?: number): string {
  if (c.move === "locked-off") return "locked-off, the frame does not move";
  const sp = c.speed === undefined ? "" : `${c.speed} `;
  const deg = c.move === "orbit" && degrees !== undefined
    ? `${degrees}-degree ` : "";
  return `${sp}${deg}${c.move}`;
}

const stop = (t: string) => /[.!?]$/.test(t.trim()) ? t.trim()
  : `${t.trim()}.`;

/** Spoken lines. Veo's guide writes `the man says: Where is it?`;
 * every other family keeps the braced form. */
const lines = (s: Shot, family: string): string => (s.lines ?? [])
  .map((l) => family === "veo"
    ? ` ${cap(l.speaker)} says: ${stop(l.text)}`
    : ` {${l.speaker}: "${l.text}"}`).join("");

/** The move, with where it starts and where it ends when known. */
function moveText(s: Shot, c: Canon): string {
  const base = cameraPhrase(c, s.degrees);
  if (c.move === "locked-off") return base;
  const a = s.from === undefined ? "" : ` from ${s.from}`;
  const b = s.to === undefined ? "" : ` to ${s.to}`;
  return `${base}${a}${b}`;
}

/** Who does what, and the cause when the spec gives one. */
export function actionText(s: Shot): string {
  const why = s.cause === undefined ? "" : `, because ${s.cause}`;
  return `${cap(s.subject)} ${s.action}${why}.`;
}

/** The shot block; `n` of `total` is one-based. */
export function shotText(s: Shot, c: Canon, n: number, total: number,
  d: FilmDialect, win: [number, number]): string {
  const multi = total > 1;
  const cut = multi && n > 1 && d.cutTo ? "Cut to " : "";
  const head = multi ? `${d.head(n, total, win)}${cut}` : "";
  const lens = s.lens === undefined ? undefined : `${s.lens} lens`;
  const frame = [`${c.size} shot`, c.angle, lens]
    .filter((x) => x !== undefined).join(", ");
  const framing = cut !== "" ? low(frame) : cap(frame);
  const place = s.place === undefined ? "" : ` Setting: ${s.place}.`;
  const light = c.light === undefined || !d.lightInText ? ""
    : ` Light: ${c.light}.`;
  const end = s.endState === undefined ? ""
    : ` Ends on: ${s.endState}.`;
  return `${head}${framing}. Camera: ${moveText(s, c)}. `
    + `${actionText(s)}${place}${light}${lines(s, d.family)}${end}`;
}

/** What must stay as it is: across the cut of a multi-shot clip, the
 * model keeps nothing the prompt does not repeat; in a single shot,
 * only what the spec says holds true. */
export function holdLine(s: Shot, c: Canon, multi: boolean): string {
  const extra = (s.holds ?? []).join("; ");
  if (!multi) return extra === "" ? "" : `Holds true: ${extra}.`;
  const light = c.light ?? "the same light";
  const more = extra === "" ? "" : `; ${extra}`;
  return `Hold: ${light}; ${s.subject}, unchanged${more}.`;
}

/** Brand, text, culture and rights limits, said once per shot. */
export function constraintLine(s: Shot): string {
  const c = s.constraints ?? [];
  return c.length === 0 ? "" : `Constraints: ${c.join("; ")}.`;
}
