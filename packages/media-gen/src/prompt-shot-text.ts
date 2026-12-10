// One shot written as prose: the framing, the one move with its speed,
// who does what, where, in what light, and what is said. The camera
// words arrive already checked (see prompt-film-check.ts).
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

const lines = (s: Shot): string => (s.lines ?? [])
  .map((l) => ` {${l.speaker}: "${l.text}"}`).join("");

/** The shot block; `n` of `total` is one-based. */
export function shotText(s: Shot, c: Canon, n: number, total: number):
string {
  const multi = total > 1;
  const head = multi ? `Shot ${n}. ${n > 1 ? "Cut to " : ""}` : "";
  const frame = [`${c.size} shot`, c.angle].filter((x) =>
    x !== undefined).join(", ");
  const framing = multi && n > 1 ? low(frame) : cap(frame);
  const place = s.place === undefined ? "" : ` Setting: ${s.place}.`;
  const light = c.light === undefined ? "" : ` Light: ${c.light}.`;
  return `${head}${framing}. Camera: ${cameraPhrase(c, s.degrees)}. `
    + `${cap(s.subject)} ${s.action}.${place}${light}${lines(s)}`;
}

/** The lock line closing a shot in a multi-shot clip: what must stay
 * as it is across the cut, because the model keeps nothing across it
 * that the prompt does not repeat. */
export function lockLine(s: Shot, c: Canon): string {
  const light = c.light ?? "the same light";
  return `Hold: ${light}; ${s.subject}, unchanged.`;
}
