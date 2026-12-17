// The editor's export: the settings go to the existing exporters
// (read only use). An effect is `marketingExportEffect`; a section is
// the demo hero page with the edited words, layout and colours.
import { MARKETING_DEMOS, marketingDemoPage, marketingExportEffect,
  type MarketingDemoSpec,
  type MarketingExportOptions } from "@payroll/marketing-site-shaders";
import { marketingEditorNormalise, type MarketingEditorSchema,
  type MarketingEditorSettings } from "./schema";

export type MarketingEditorExported = { html: string; bytes: number;
  kind: "snippet" | "page" };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The colours the settings choose, in slot order. */
export function marketingEditorHexes(schema: MarketingEditorSchema,
  v: MarketingEditorSettings): string[] {
  return schema.controls.filter((c) => c.kind === "colour")
    .map((c) => String(v[c.key]));
}

function options(schema: MarketingEditorSchema,
  v: MarketingEditorSettings): MarketingExportOptions {
  const o: MarketingExportOptions = { budget: v["budget"] === true };
  if (typeof v["scrollRate"] === "number") o.scrollRate = v["scrollRate"];
  if (typeof v["maxDpr"] === "number") o.maxDpr = v["maxDpr"];
  if (schema.atlas && v["atlas"] === true) o.atlas = schema.atlas;
  return o;
}

function sectionSpec(schema: MarketingEditorSchema,
  v: MarketingEditorSettings): MarketingDemoSpec {
  const base = MARKETING_DEMOS.find((d) => d.name === schema.name);
  if (!base) throw new Error(`no section for ${schema.name}`);
  const { env: _env, atlas: _atlas, ...rest } = base;
  const keep = v["atlas"] === true;
  return { ...rest, hexes: marketingEditorHexes(schema, v),
    dark: v["dark"] === true,
    layout: v["layout"] as MarketingDemoSpec["layout"],
    title: esc(String(v["title"])), lead: esc(String(v["lead"])),
    ...(keep && base.env ? { env: base.env } : {}),
    ...(keep && base.atlas ? { atlas: true } : {}) };
}

/** The page for a section's live preview and export. */
export function marketingEditorSectionPage(
  schema: MarketingEditorSchema, raw: unknown): string {
  const v = marketingEditorNormalise(schema, raw);
  return marketingDemoPage(sectionSpec(schema, v), "",
    { budget: v["budget"] === true });
}

/** What the export button gives: the snippet or the section page. */
export function marketingEditorExport(schema: MarketingEditorSchema,
  raw: unknown): MarketingEditorExported {
  const v = marketingEditorNormalise(schema, raw);
  if (schema.kind === "section") {
    const html = marketingEditorSectionPage(schema, v);
    return { html, bytes: new TextEncoder().encode(html).length,
      kind: "page" };
  }
  const out = marketingExportEffect(schema.name,
    marketingEditorHexes(schema, v), options(schema, v));
  return { html: out.html, bytes: out.bytes, kind: "snippet" };
}
