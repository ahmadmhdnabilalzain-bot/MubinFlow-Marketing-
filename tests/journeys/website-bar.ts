// The sector comparison's stand-ins (LEDGER 5af, 4sm): the recordings of
// the references and of our site, and the senior seat's answers, are
// recorded; the comparison itself, its verdict and its filing are the
// production ones. No recording is made and no paid call.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { aspectsAsked } from "../../tools/lib/cd-judge.mjs";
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

/** The page review's scores, for the points its task asks. */
const site = (n: number, points: string[]) => ({ originality: n,
  points: Object.fromEntries(points.map((p) => [p, { score: n, page: "home",
    seen: "the first screen as it was walked" }])) });

function rubric() {
  const asked = aspectsAsked("page", []) as string[];
  const each = <T>(v: T) => Object.fromEntries(asked.map((a) => [a, v]));
  return JSON.stringify({ scores: each(9), critique: each({
    visual: "the screens", copy: "the heading", critique: "clear" }),
  template: { yes: false, reason: "its own layout" },
  notes: { concept: "keep", copy: "keep", art: "keep" } });
}

/** Ours ranks above every reference and every point is answered yes. */
const answer = (order: () => string) => async (q: { step: string;
  task?: string; files: { name: string; bytes: Buffer }[] }) => {
  const base = { model: "claude-opus-5-6", costUsd: 0 };
  if (q.step === "review") {
    const bar = barFor(JSON.parse(fs.readFileSync(order(), "utf8"))) as {
      points: { id: string }[] };
    return { ...base, text: "", barAnswers: Object.fromEntries(bar.points
      .map((p) => [p.id, { yes: true,
        saw: "seen plainly on the sheets" }])) };
  }
  // the contact check: the specialist finds nothing, the director signs;
  // code still reads every built page for a way to contact or buy
  if (q.step === "contact-check") {
    return { ...base, text: JSON.stringify({
      summary: "Every page leads to contact or buy.", findings: [] }) };
  }
  if (q.step === "contact-sign") {
    return { ...base, text: JSON.stringify({ sign: true, why: "" }) };
  }
  if (q.step === "rubric") return { ...base, text: rubric() };
  // the reviewer is shown every page of the build before the client is
  if (q.step === "pages") {
    if (!q.files.length) throw new Error("asked of no page");
    return { ...base, text: JSON.stringify({ met: true,
      words: "Every page shown is whole and can be read." }) };
  }
  // a seat's turn on a build talk carries no files: it confirms, and
  // says what it confirms
  if (q.step === "talk") {
    return { ...base, text: JSON.stringify({ settled: true,
      words: "Seen on the built pages: the layout holds on the phone and "
        + "the desktop, and nothing the comparison faulted is left." }) };
  }
  const labelOf = (name: string) => name.split("-")[1]!;
  const ours = labelOf(q.files.find((f) => f.bytes.toString()
    .startsWith("ours"))!.name);
  if (q.step === "score") {
    const letters = /websites, ([A-Z, ]+), each/.exec(q.task!)![1]!
      .split(", ");
    const points = /each point: (.+?), and originality/.exec(q.task!)![1]!
      .split(", ");
    return { ...base, text: JSON.stringify({ sites: Object.fromEntries(
      letters.map((l) => [l, site(l === ours ? 9 : 6, points)])) }) };
  }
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
