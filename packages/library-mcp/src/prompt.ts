// Copy Prompt: the current setup of one item written in plain words,
// with its code, ready to paste into an outside AI tool.
import type { MarketingCatalogue } from "./catalogue";
import { marketingExport, marketingReadEntry, type MarketingExportArgs }
  from "./handlers";
import { marketingFault, type MarketingResult } from "./types";

export type MarketingPromptArgs = Partial<MarketingExportArgs> & {
  id: string; task?: string };

const fence = (lang: string, text: string) => `\`\`\`${lang}\n${
  text.trimEnd()}\n\`\`\``;

function effectPrompt(c: MarketingCatalogue, a: MarketingPromptArgs):
  MarketingResult<{ id: string; prompt: string; bytes: number }> {
  if (!a.colours) return marketingFault("colours_needed",
    "an effect needs two to six #rrggbb colours", "pass colours");
  const e = marketingExport(c, { ...a, colours: a.colours } as
    MarketingExportArgs);
  if (!e.ok) return e;
  const it = c.byId.get(a.id)!;
  const lines = [`Add the "${it.title}" to my page.`, "",
    `What it is: ${it.summary}`, `Weight: ${it.weight}`
    + (it.needsPictures ? "; it shows pictures, so give it a picture atlas"
      : "; it needs no pictures"), "Current setup:",
  `- Colours, in order: ${a.colours.join(", ")}`,
  `- Format: ${e.format}`, ...(a.scrollRate !== undefined ? [`- Scroll `
    + `rate: ${a.scrollRate} cards per screen height`] : []),
  ...(a.maxDpr !== undefined ? [`- Widest pixel ratio: ${a.maxDpr}`]
    : []), ...(a.elementId ? [`- Element id: ${
    a.elementId}`] : []), ...(a.atlas ? [`- Picture atlas: ${a.atlas}`]
    : []), ...(a.poster ? [`- Poster: ${a.poster}`] : []), "",
  a.task ?? "Put it where it fits, keep the colours as given, and keep "
    + "the page readable with the effect switched off.", "",
  fence(e.format === "html" ? "html" : e.format, e.text)];
  const prompt = lines.join("\n");
  return { ok: true, id: a.id, prompt, bytes: Buffer.byteLength(prompt) };
}

/** The prompt for one item: an effect with code, an entry with text. */
export function marketingCopyPrompt(c: MarketingCatalogue,
  a: MarketingPromptArgs):
  MarketingResult<{ id: string; prompt: string; bytes: number }> {
  const it = c.byId.get(a.id);
  if (it?.kind === "effect") return effectPrompt(c, a);
  const r = marketingReadEntry(c, a.id);
  if (!r.ok) return r;
  const prompt = [`Apply this guidance: ${r.title}.`, "",
    a.task ?? "Follow it where it fits my project and say what you "
      + "changed.", "", fence("markdown", r.text)].join("\n");
  return { ok: true, id: a.id, prompt, bytes: Buffer.byteLength(prompt) };
}
