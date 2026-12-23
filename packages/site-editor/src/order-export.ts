// The tuner for one client's order: the live editor bound to the hero
// shader their build holds, the colours kept to their brand tokens,
// reduced motion and the pixel-density cap kept, and an export that is
// that client's own piece, never a pack (LEDGER 4tj). Who may open it is
// the caller's check (the web route asks the seat); this file only reads
// the order's record from the folder of that client and job.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPreset, VERTEX, type PresetName }
  from "@payroll/marketing-site-shaders";
import { marketingEditorExport, marketingEditorSectionPage }
  from "./export";
import { MARKETING_EDITOR_LANGS, type MarketingEditorLang } from "./i18n";
import { marketingEditorPage } from "./page";
import { MARKETING_EDITOR_PRESETS, marketingEditorNormalise,
  marketingEditorSchema, type MarketingEditorControl,
  type MarketingEditorSchema, type MarketingEditorSettings }
  from "./schema";

/** The order's tuner record: the hero shader the build holds and the
 * client's brand colours, `#rrggbb`, two to eight. */
export type MarketingOrderTune = { client: string; job: string;
  preset: PresetName; tokens: string[] };

/** What an order's export is: the client's own piece. `pack` is always
 * false: it is never offered, listed or kept as a pack. */
export type MarketingOrderExported = { html: string; bytes: number;
  kind: "snippet" | "page"; pack: false; file: string;
  own: { client: string; job: string; preset: string } };

/** The highest pixel density an order's export may ask for. */
export const MARKETING_ORDER_MAX_DPR = 1.5;

const CLIENT = /^[a-z0-9][a-z0-9-]{1,62}$/;
const JOB = /^[A-Za-z0-9-]{1,40}$/;
const HEX6 = /^#[0-9a-f]{6}$/i;
const ATLAS = /^(atlas|env)[a-z-]*\.jpg$/;
const HERE = path.dirname(fileURLToPath(import.meta.url));
const BRAND = path.resolve(HERE, "../../../docs/briefs/site-v3-client");
const DEMO = path.resolve(HERE, "../../site-shaders/demo");
const NOTE = "<!-- the client's own piece, made for their site; "
  + "not for resale or reuse by anyone else -->";

class Bad extends Error {}

/** The order's record, or null when there is none or it does not hold:
 * the folder is `<folder>/<client>/<job>/tune.json`, one per client. */
export async function marketingOrderTuneRead(folder: string,
  client: string, job: string): Promise<MarketingOrderTune | null> {
  if (!CLIENT.test(client) || !JOB.test(job)) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(
      path.join(folder, client, job, "tune.json"), "utf8"));
  } catch { return null; }
  const r = raw as Partial<MarketingOrderTune> | null;
  if (!r || typeof r !== "object" || !Array.isArray(r.tokens)) return null;
  const ok = (MARKETING_EDITOR_PRESETS as readonly string[])
    .includes(String(r.preset));
  const hexes = r.tokens.every((t) => typeof t === "string"
    && HEX6.test(t)) && r.tokens.length >= 2 && r.tokens.length <= 8;
  if (!ok || !hexes) return null;
  return { client, job, preset: r.preset as PresetName,
    tokens: r.tokens.map((t) => t.toLowerCase()) };
}

/** The editor's schema for the order: colour slots start from the
 * brand tokens and the density control stops at the cap. */
export function marketingOrderSchema(o: MarketingOrderTune,
  section = false): MarketingEditorSchema {
  const base = marketingEditorSchema(o.preset, section);
  let i = 0;
  const controls = base.controls.map((c): MarketingEditorControl => {
    if (c.kind === "colour")
      return { ...c, default: o.tokens[i++ % o.tokens.length] as string };
    if (c.kind === "range" && c.key === "maxDpr")
      return { ...c, max: Math.min(c.max, MARKETING_ORDER_MAX_DPR),
        default: Math.min(c.default, MARKETING_ORDER_MAX_DPR) };
    return c;
  });
  return { ...base, controls };
}

/** Settings checked for the order: the editor's own checks, every
 * colour one of the brand tokens, the slow-device guard (which holds
 * reduced motion and the frame budget) always on. */
export function marketingOrderNormalise(o: MarketingOrderTune,
  schema: MarketingEditorSchema, raw: unknown): MarketingEditorSettings {
  const v = marketingEditorNormalise(schema, raw);
  const brand = new Set(o.tokens);
  for (const c of schema.controls)
    if (c.kind === "colour" && !brand.has(String(v[c.key])))
      throw new Bad(`bad value for ${c.key}: not one of the brand colours`);
  v["budget"] = true;
  return v;
}

/** The export for the order: the client's own piece. */
export function marketingOrderExport(o: MarketingOrderTune, raw: unknown,
  section = false): MarketingOrderExported {
  const schema = marketingOrderSchema(o, section);
  const v = marketingOrderNormalise(o, schema, raw);
  const out = marketingEditorExport(schema, v);
  const html = `${out.html}\n${NOTE}\n`;
  return { html, bytes: new TextEncoder().encode(html).length,
    kind: out.kind, pack: false,
    file: `${o.client}-${o.job}-${o.preset}.html`,
    own: { client: o.client, job: o.job, preset: o.preset } };
}

/** The tuner page, its addresses moved under `base` (the route of the
 * order), its preset fixed to the order's hero shader. */
export function marketingOrderPage(o: MarketingOrderTune,
  lang: MarketingEditorLang, section: boolean, base: string): string {
  const html = marketingEditorPage({ preset: o.preset, lang, section });
  const fixed = `<select id="preset" class="ctl" disabled `
    + `style="grid-column:auto;width:auto"><option selected>`
    + `${o.preset}</option></select>`;
  return html
    .replace(/<select id="preset"[\s\S]*?<\/select>/, fixed)
    .replace('href="/palette.css"', `href="${base}?asset=palette"`)
    .replace('src="/brand/wordmark.svg"', `src="${base}?asset=wordmark"`)
    .replace(/"\/api\/(schema|preset|export|section)\?/g,
      `"${base}?api=$1&`)
    .replace('"/atlas/"', `"${base}?atlas="`);
}

export type MarketingOrderReply = { status: number; type: string;
  body: string | Buffer };

const text = (status: number, body: string): MarketingOrderReply =>
  ({ status, type: "text/plain; charset=utf-8", body });
const html = (body: string): MarketingOrderReply =>
  ({ status: 200, type: "text/html; charset=utf-8", body });
const json = (v: unknown): MarketingOrderReply =>
  ({ status: 200, type: "application/json", body: JSON.stringify(v) });

function settings(q: URLSearchParams): unknown {
  const raw = q.get("settings");
  if (raw === null) return {};
  try { return JSON.parse(raw); }
  catch { throw new Bad("settings are not JSON"); }
}

async function apiReply(o: MarketingOrderTune, api: string,
  q: URLSearchParams): Promise<MarketingOrderReply> {
  const section = q.get("section") === "1";
  switch (api) {
    case "schema": return json(marketingOrderSchema(o, section));
    case "preset": return json({ vertex: VERTEX, fragment: buildPreset(
      o.preset, ["#000000", "#ffffff"]).fragment });
    case "export": return json(
      marketingOrderExport(o, settings(q), section));
    case "section": {
      const s = marketingOrderSchema(o, true);
      return html(marketingEditorSectionPage(s,
        marketingOrderNormalise(o, s, settings(q))));
    }
  }
  throw new Bad(`unknown api: ${api}`);
}

async function fileReply(q: URLSearchParams):
Promise<MarketingOrderReply | null> {
  const asset = q.get("asset"), atlas = q.get("atlas");
  if (asset === "palette") return { status: 200, type: "text/css",
    body: await readFile(path.join(BRAND, "palette.css")) };
  if (asset === "wordmark") return { status: 200, type: "image/svg+xml",
    body: await readFile(path.join(BRAND,
      "brand/mubinflow-wordmark-ink.svg")) };
  if (atlas !== null) {
    if (!ATLAS.test(atlas)) throw new Bad(`not found: ${atlas}`);
    return { status: 200, type: "image/jpeg",
      body: await readFile(path.join(DEMO, atlas)) };
  }
  return null;
}

/** The answer to one request of the order's tuner (`q` is the query of
 * the request to the order's route): the page, or one of its files or
 * interfaces. A bad input is a 400 with the reason, never a blank page. */
export async function marketingOrderServe(o: MarketingOrderTune,
  q: URLSearchParams, base: string): Promise<MarketingOrderReply> {
  try {
    const f = await fileReply(q);
    if (f) return f;
    const api = q.get("api");
    if (api !== null) return await apiReply(o, api, q);
    const lang = q.get("lang") ?? "en";
    if (!(MARKETING_EDITOR_LANGS as readonly string[]).includes(lang))
      throw new Bad(`unknown language: ${lang}`);
    return html(marketingOrderPage(o, lang as MarketingEditorLang,
      q.get("section") === "1", base));
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const bad = e instanceof Bad || msg.startsWith("no ")
      || msg.startsWith("bad ") || msg.startsWith("unknown ")
      || msg.startsWith("settings ");
    // a fault of ours names no folder of the server
    return text(bad ? 400 : 500, bad ? msg : "the tuner could not answer");
  }
}
