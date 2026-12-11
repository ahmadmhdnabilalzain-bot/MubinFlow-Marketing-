// The shot list as a table people can read and sort: markdown for a
// page, CSV for a sheet.
import type { Shot } from "./storyboard-shots";

const COLS = ["id", "scene", "size", "angle", "move", "seconds", "cast",
  "action", "line", "caption"] as const;

const cells = (s: Shot): string[] => [s.id, s.scene, s.size, s.angle,
  s.move, String(s.seconds), s.cast.join(" + "), s.action,
  s.line ? `${s.line.who}: ${s.line.text}` : "", s.caption ?? ""];

/** A markdown table of the shot list. */
export function shotTable(shots: Shot[]): string {
  const esc = (v: string) => v.replace(/\|/g, "\\|");
  return [`| ${COLS.join(" | ")} |`, `|${COLS.map(() => "---").join("|")}|`,
    ...shots.map((s) => `| ${cells(s).map(esc).join(" | ")} |`)].join("\n");
}

/** A CSV of the shot list. */
export function shotCsv(shots: Shot[]): string {
  const q = (v: string) => `"${v.replace(/"/g, '""')}"`;
  return [COLS.join(","), ...shots.map((s) => cells(s).map(q).join(","))]
    .join("\n");
}

/** Total running time in seconds. */
export const runTime = (shots: Shot[]) =>
  shots.reduce((a, s) => a + s.seconds, 0);
