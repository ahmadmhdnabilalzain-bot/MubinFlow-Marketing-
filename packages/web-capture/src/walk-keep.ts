// Keeping a clean picture of what a walk shows: readable, not empty,
// and free of people's names, contact details and figures, or with
// those covered when the client has said yes.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  cover, findPersonal, smallText, unbadge, type Box, type Found,
} from "./walk-page";
import type { Walk } from "./walk";
import type { KeepAnswer } from "./walk-types";

export type KeepAsk = {
  name: string; shows: string; why: string;
  /** The client has said yes to covering what is found. */
  coverOk?: boolean;
  /** People's names the caller sees: boxes in the pixels of the view
   * it was shown (page pixels, not the kept picture's). */
  names?: Box[];
};

const NAME = /^[a-z0-9][a-z0-9-]{0,60}$/;

async function quality(w: Walk): Promise<string | null> {
  const t = await w.page.evaluate(smallText);
  const things = await w.page.evaluate(() => document
    .querySelectorAll("img, svg, canvas, video").length);
  if (t.all < 20 && things === 0) return "nothing to show on this screen";
  return t.all > 0 && t.small / t.all > 0.4
    ? "most text is too small to read at the size shown" : null;
}

function refusal(found: Found[], ask: KeepAsk): KeepAnswer | null {
  const kinds = found.map((f) => f.kind);
  if (ask.names?.length) kinds.push("people's names");
  if (kinds.length === 0 || ask.coverOk === true) return null;
  return { ok: false, found: kinds, why: `the screen shows ${
    kinds.join(", ")}: ask the client for a clean screen (test names, `
    + "no figures), or for a yes to cover them" };
}

/** Writes `keep-<name>.png` at twice the page size, or says why not. */
export async function keep(w: Walk, ask: KeepAsk): Promise<KeepAnswer> {
  if (!NAME.test(ask.name)) {
    return { ok: false, found: [], why: "a name is lower-case words "
      + "joined by hyphens" };
  }
  await w.page.evaluate(unbadge);
  const poor = await quality(w);
  if (poor) return { ok: false, found: [], why: poor };
  const found = await w.page.evaluate(findPersonal);
  const no = refusal(found, ask);
  if (no) return no;
  const boxes = [...found.flatMap((f) => f.boxes), ...(ask.names ?? [])];
  if (boxes.length) await w.page.evaluate(cover, boxes);
  const file = join(w.o.out, `keep-${ask.name}.png`);
  try {
    writeFileSync(file, await w.page.screenshot({ type: "png" }));
  } finally { await w.page.evaluate(unbadge); }
  const view = w.page.viewportSize() ?? { width: 0, height: 0 };
  const kept = { file, name: ask.name, shows: ask.shows.slice(0, 200),
    url: w.url, at: new Date().toISOString(), size: w.o.size ?? "desktop",
    lang: w.o.lang ?? "en", width: view.width * 2, height: view.height * 2,
    covered: [...found.map((f) => f.kind),
      ...(ask.names?.length ? ["people's names"] : [])] };
  await w.noteKeep(ask.name, ask.why, file);
  return { ok: true, kept };
}
