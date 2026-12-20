// The proof file, written from the run's own numbers.
interface Frame { name: string; sha: string; displacement: number;
  still: boolean; running: boolean }
interface Row { id: string; text: string; note: string; particles: number;
  buildMs: number; shaped: { script: string; glyphs: number;
    contextual: number; fontId: string };
  box: { x0: number; y0: number; x1: number; y1: number };
  litExtent: { x0: number; y0: number; x1: number; y1: number };
  frames: Frame[]; returnedIdenticalToFormed: boolean;
  reduced: { first: Frame; after: Frame; unchanged: boolean;
    sameAsFormedFrame: boolean } }

const f = (n: number) => n.toFixed(1);
const ext = (b: Row["box"]) =>
  `x ${f(b.x0)}..${f(b.x1)}, y ${f(b.y0)}..${f(b.y1)}`;

function word(r: Row): string[] {
  const out = [`## ${r.id}: ${r.text} (${r.note})`,
    `particles ${r.particles}, built in ${r.buildMs} ms; font `
    + `${r.shaped.fontId}, ${r.shaped.glyphs} glyphs shaped as one run, `
    + `${r.shaped.contextual} in a joined form`,
    `outline box   ${ext(r.box)}`,
    `lit on canvas ${ext(r.litExtent)}  (dot radius 1.5 px + edge)`,
    "frame                          mean px from home  loop  sha256"];
  for (const x of r.frames) {
    out.push(`${x.name.padEnd(31)}${f(x.displacement).padStart(10)}`
      + `${String(x.running).padStart(13)}  ${x.sha.slice(0, 12)}`);
  }
  out.push(`returned frame byte-identical to formed frame: `
    + `${r.returnedIdenticalToFormed}`,
    `reduced motion: still ${r.reduced.first.still}, loop `
    + `${r.reduced.first.running}, mean ${r.reduced.first.displacement} `
    + `px from home, frame equals the formed frame: `
    + `${r.reduced.sameAsFormedFrame}, unchanged after the pointer `
    + `moved over it: ${r.reduced.unchanged}`, "");
  return out;
}

export function proofText(stamp: string, rows: Row[]): string {
  return ["cap-particle-form: live proof (T31)", `run ${stamp}`,
    "Tool: packages/particle-form (formFromWord, mountParticleForm), "
    + "headless Chromium 800x320, a real mouse.",
    "Spend: USD 0 (no model, picture or voice call).",
    "Frames and run.json: lab/cap-map/web-a/cap-particle-form/", "",
    ...rows.flatMap(word)].join("\n");
}
