// The editor server: the page, the schema and shader for a preset, the
// export, a section's page and the read-only brand files. Inputs from
// the URL are checked here, at the edge, and a bad one is a 400 with
// the reason, never a blank page.
import { createServer, type IncomingMessage, type Server,
  type ServerResponse } from "node:http";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPreset, marketingDrawnReason, VERTEX, type PresetName }
  from "@payroll/marketing-site-shaders";
import { marketingEditorExport, marketingEditorSectionPage }
  from "./export";
import { MARKETING_EDITOR_LANGS, type MarketingEditorLang } from "./i18n";
import { marketingEditorPage } from "./page";
import { MARKETING_EDITOR_PRESETS, marketingEditorSchema }
  from "./schema";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const BRAND = path.join(ROOT, "docs/briefs/site-v3-client");
const DEMO = path.resolve(HERE, "../../site-shaders/demo");
const ATLAS = /^(atlas|env)[a-z-]*\.jpg$/;

class BadRequest extends Error {}

function preset(u: URL): PresetName {
  const n = u.searchParams.get("preset") ?? "beams";
  const drawn = marketingDrawnReason(n);
  if (drawn) throw new BadRequest(drawn);
  if (!(MARKETING_EDITOR_PRESETS as readonly string[]).includes(n))
    throw new BadRequest(`unknown preset: ${n}`);
  return n as PresetName;
}

function lang(u: URL): MarketingEditorLang {
  const l = u.searchParams.get("lang") ?? "en";
  if (!(MARKETING_EDITOR_LANGS as readonly string[]).includes(l))
    throw new BadRequest(`unknown language: ${l}`);
  return l as MarketingEditorLang;
}

function settings(u: URL): unknown {
  const raw = u.searchParams.get("settings");
  if (raw === null) return {};
  try { return JSON.parse(raw); }
  catch { throw new BadRequest("settings are not JSON"); }
}

function send(res: ServerResponse, type: string, body: string | Buffer,
  status = 200): void {
  res.writeHead(status, { "content-type": type,
    "cache-control": "no-store" });
  res.end(body);
}
const json = (res: ServerResponse, v: unknown) =>
  send(res, "application/json", JSON.stringify(v));

function route(u: URL, res: ServerResponse): void {
  const section = u.searchParams.get("section") === "1";
  switch (u.pathname) {
    case "/": return send(res, "text/html; charset=utf-8",
      marketingEditorPage({ preset: preset(u), lang: lang(u), section }));
    case "/palette.css": return send(res, "text/css",
      readFileSync(path.join(BRAND, "palette.css")));
    case "/brand/wordmark.svg": return send(res, "image/svg+xml",
      readFileSync(path.join(BRAND, "brand/mubinflow-wordmark-ink.svg")));
    case "/api/schema": return json(res,
      marketingEditorSchema(preset(u), section));
    case "/api/preset": return json(res, { vertex: VERTEX,
      fragment: buildPreset(preset(u), ["#000000", "#ffffff"]).fragment });
    case "/api/export": return json(res, marketingEditorExport(
      marketingEditorSchema(preset(u), section), settings(u)));
    case "/api/section": return send(res, "text/html; charset=utf-8",
      marketingEditorSectionPage(marketingEditorSchema(preset(u), true),
        settings(u)));
  }
  const m = /^\/atlas\/([^/]+)$/.exec(u.pathname);
  if (m && ATLAS.test(m[1] as string))
    return send(res, "image/jpeg",
      readFileSync(path.join(DEMO, m[1] as string)));
  throw new BadRequest(`not found: ${u.pathname}`);
}

function handle(req: IncomingMessage, res: ServerResponse): void {
  try {
    route(new URL(req.url ?? "/", "http://editor.local"), res);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const bad = e instanceof BadRequest || msg.startsWith("no ")
      || msg.startsWith("bad ") || msg.startsWith("unknown ")
      || msg.startsWith("settings ");
    console.error(`editor: ${req.url} -> ${bad ? 400 : 500}: ${msg}`);
    send(res, "text/plain; charset=utf-8", msg, bad ? 400 : 500);
  }
}

/** Starts the editor on `port` (0 picks a free one). */
export function marketingEditorServe(port = 4173): Promise<Server> {
  return new Promise((resolve) => {
    const s = createServer(handle);
    s.listen(port, "127.0.0.1", () => resolve(s));
  });
}
