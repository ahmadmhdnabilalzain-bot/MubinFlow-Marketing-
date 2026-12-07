// The judge's page and the key file of a bench run. The page shows
// each job's files side by side in a shuffled order under letters
// only; no model, price or file name that shows a model is on it.
import type { BenchMade } from "./hf-bench";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${
  c.charCodeAt(0)};`);

/** Fisher-Yates with a given source of randomness. */
export function shuffle<T>(xs: T[], rand: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const k = Math.floor(rand() * (i + 1));
    [a[i], a[k]] = [a[k]!, a[i]!];
  }
  return a;
}

const cell = (m: BenchMade, letter: string) => `<figure><figcaption>${
  letter}</figcaption>${m.kind === "video"
  ? `<video src="blind/${m.token}.${m.ext}" controls loop muted></video>`
  : `<img src="blind/${m.token}.${m.ext}" alt="${letter}">`}
<label>Score 1-5 <select data-t="${m.token}"><option></option>${
  [1, 2, 3, 4, 5].map((n) => `<option>${n}</option>`).join("")
}</select></label></figure>`;

/** The page: one row for each job, a column for each file. */
export function judgePage(made: BenchMade[], jobs: { id: string;
  prompt: string }[], rand: () => number): string {
  const rows = jobs.map((j) => {
    const mine = shuffle(made.filter((m) => m.job === j.id), rand);
    return `<section><h2>${esc(j.id)}</h2><p>${esc(j.prompt)}</p><div>${
      mine.map((m, i) => cell(m, String.fromCharCode(65 + i))).join("")
    }</div></section>`;
  });
  return `<!doctype html><meta charset="utf-8"><title>Blind test</title>
<style>div{display:flex;gap:12px;flex-wrap:wrap}figure{margin:0;width:30%}
img,video{width:100%}</style><h1>Blind test</h1>${rows.join("\n")}`;
}

/** The key: which file is which model. Kept apart from the page. */
export const keyFile = (made: BenchMade[], spent: number) =>
  JSON.stringify({ spentMicros: spent, files: made.map((m) => ({
    file: `blind/${m.token}.${m.ext}`, job: m.job, model: m.model,
    micros: m.micros, requestId: m.requestId })) }, null, 2);
