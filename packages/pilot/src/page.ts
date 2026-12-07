// The run page: one static HTML file and a folder of pictures, built
// from the run folder alone.
import {
  copyFileSync, existsSync, mkdirSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import { besideSection } from "./page-beside";
import { accountSection } from "./page-account2";
import { competitorStudy, pieces, whoDidWhat } from "./page-account";
import { intakeSection, questionsSection, readsSection }
  from "./page-intake";
import { clientView, phaseOneSection } from "./page-phase1";
import { documentsSection } from "./page-docs";
import { gather } from "./page-data";
import { esc, STYLE } from "./page-html";
import { recommendationSection } from "./page-recommend";
import { rendersSection, stopsSection, totalsSection } from "./page-more";
import { runsSection } from "./page-runs";

/** Builds `<folder>/page/index.html`; answers where it is. */
export async function buildPage(folder: string):
  Promise<{ ok: true; file: string } | { ok: false; message: string }> {
  const g = await gather(folder);
  if (!g.ok) return g;
  const d = g.data;
  const out = path.join(folder, "page");
  const dir = path.join(out, "pictures");
  mkdirSync(dir, { recursive: true });
  const used: string[] = [];
  const frames = new Map<string, string>();
  let n = 0;
  for (const [ref, bytes] of d.files) {
    n += 1;
    const name = `frame-${n}${path.extname(ref) || ".bin"}`;
    writeFileSync(path.join(dir, name), bytes);
    frames.set(ref, `pictures/${name}`);
  }
  const runs = runsSection(d, used);
  for (const p of used) {
    if (existsSync(p)) copyFileSync(p, path.join(dir, path.basename(p)));
  }
  const account = accountSection(d, { who: whoDidWhat(d),
    study: competitorStudy(d), pieces: pieces(d) });
  const html = `<!doctype html><html lang="en-GB"><head><meta charset=`
    + `"utf-8"><meta name="viewport" content="width=device-width,`
    + `initial-scale=1"><title>Run page</title><style>${STYLE}</style>`
    + `</head><body><main><h1>Run page for ${esc(d.client)}</h1>`
    + `<p class=intro>Built from the run folder. Nothing here is `
    + `rewritten or tidied: what an agent wrote is shown as it wrote `
    + `it. Technical detail is folded away under each step.</p>`
    + `<nav><a href="#account">In plain words</a>`
    + `<a href="#phase1">Phase 1</a><a href="#intake">Intake</a>`
    + `<a href="#recommendation">Recommendation</a>`
    + `<a href="#stops">Stops</a><a href="#documents">Documents</a>`
    + `<a href="#runs">Agent runs</a><a href="#beside">Side by side</a>`
    + `<a href="#renders">Renders</a>`
    + `<a href="#totals">Totals</a></nav>${account}${phaseOneSection(d)}`
    + `${intakeSection(d)}`
    + `${questionsSection(d)}`
    + `${readsSection(d)}`
    + `${recommendationSection(d)}`
    + `${stopsSection(d)}`
    + `${documentsSection(d)}${runs}${besideSection(d)}`
    + `${rendersSection(d, frames)}`
    + `${totalsSection(d)}</main></body></html>`;
  const file = path.join(out, "index.html");
  writeFileSync(file, html);
  writeFileSync(path.join(out, "client.html"), clientView(d, STYLE));
  return { ok: true, file };
}
