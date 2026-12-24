// The sector comparison's stand-ins (LEDGER 5af, 4sm): the recordings of
// the references and of our site, and the senior seat's answers, are
// recorded; the comparison itself, its verdict and its filing are the
// production ones. No recording is made and no paid call.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { barFor } from "../../tools/lib/sector-bar.mjs";

const KINDS = ["main", "menu", "phone"];

/** Sheets of one site: a file of each kind that says whose it is. */
function sheets(dir: string, who: string) {
  return Object.fromEntries(KINDS.map((k) => {
    const f = path.join(dir, `${who}-${k}-001.jpg`);
    fs.writeFileSync(f, `${who} ${k}`);
    return [k, [f]];
  }));
}

/** Ours ranks above every reference and every point is answered yes. */
const answer = (order: () => string) => async (q: { step: string;
  files: { name: string; bytes: Buffer }[] }) => {
  const base = { model: "claude-opus-5-6", costUsd: 0 };
  if (q.step === "review") {
    const bar = barFor(JSON.parse(fs.readFileSync(order(), "utf8"))) as {
      points: { id: string }[] };
    return { ...base, text: "", barAnswers: Object.fromEntries(bar.points
      .map((p) => [p.id, { yes: true,
        saw: "seen plainly on the sheets" }])) };
  }
  const labelOf = (name: string) => name.split("-")[1]!;
  const ours = labelOf(q.files.find((f) => f.bytes.toString()
    .startsWith("ours"))!.name);
  const others = [...new Set(q.files.map((f) => labelOf(f.name)))]
    .filter((l) => l !== ours);
  return { ...base, text: JSON.stringify({ weakestFirst: [...others, ours],
    why: Object.fromEntries(others.map((l) => [l, [{ aspect: "design",
      why: "the type is small and flat on phones" }]])) }) };
};

export function barCompareSeams(order: () => string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wl-bar-"));
  return { barAsk: answer(order),
    walk: async () => sheets(dir, "ours"),
    frames: () => ["r1", "r2", "r3"].map((name) => ({ name,
      sheets: sheets(dir, name) })) };
}
