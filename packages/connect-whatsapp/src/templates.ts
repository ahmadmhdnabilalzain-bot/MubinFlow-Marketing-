// Templates: create, and read back their approval state and quality.
// Only marketing and utility are offered. Pages read 2026-12-07:
// templates/overview, template-management, template-quality.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { call, isId, type Ans, type Ctx, type Json } from "./api";
import type { WaAccount } from "./types";

export type TemplateState = {
  id: string; name: string; language: string;
  category: string; status: string; quality: string;
  components: Json[];
  /** True only when Meta says `APPROVED`. */
  approved: boolean;
};

const NAME = /^[a-z0-9_]{1,512}$/;
const FIELDS = "id,name,language,category,status,quality_score,"
  + "components";

export function shapeTemplate(t: Json): TemplateState | undefined {
  if (!isId(String(t.id)) || typeof t.name !== "string") return undefined;
  return { id: String(t.id), name: t.name,
    language: String(t.language ?? ""), category: String(t.category ?? ""),
    status: String(t.status ?? ""),
    quality: String(t.quality_score?.score ?? "UNKNOWN"),
    components: Array.isArray(t.components) ? t.components : [],
    approved: t.status === "APPROVED" };
}

/** Reads templates by name (every language), or all. */
export async function readTemplates(ctx: Ctx, client: string,
  a: WaAccount, name?: string): Ans<{ templates: TemplateState[] }> {
  if (name !== undefined && !NAME.test(name)) {
    return marketingRefuse("invalid-input", "a template name is "
      + "lowercase letters, digits and underscores");
  }
  const data: Json[] = [];
  let after: string | undefined;
  do {
    const r = await call(ctx, client, a, { method: "GET",
      path: `${a.businessAccountId}/message_templates`,
      query: { fields: FIELDS, limit: 100, ...(name ? { name } : {}),
        ...(after ? { after } : {}) } });
    if (!r.ok) return r;
    if (Array.isArray(r.json.data)) data.push(...r.json.data);
    const next = r.json.paging?.next
      ? String(r.json.paging.cursors?.after ?? "") : "";
    after = next && next !== after ? next : undefined;
  } while (after);
  return marketingOk({ templates: data.map(shapeTemplate)
    .filter((t): t is TemplateState => t !== undefined) });
}

export type CreateInput = {
  idempotencyKey: string; name: string; language: string;
  category: "MARKETING" | "UTILITY"; components: Json[];
  parameterFormat?: "positional" | "named";
};

/** Creates a template; Meta reviews it, so it is `PENDING` or so at
 * first and is read back, never assumed approved. */
export async function createTemplate(ctx: Ctx, client: string,
  a: WaAccount, i: CreateInput): Ans<{ id: string; status: string;
    category: string }> {
  if (!NAME.test(i.name) || !/^[a-z]{2}(_[A-Z]{2})?$/.test(i.language)
    || !["MARKETING", "UTILITY"].includes(i.category)
    || !Array.isArray(i.components) || i.components.length === 0) {
    return marketingRefuse("invalid-input", "a template needs a name "
      + "(lowercase, digits, underscores), a language code, the "
      + "category MARKETING or UTILITY, and components");
  }
  const r = await call(ctx, client, a, { method: "POST",
    path: `${a.businessAccountId}/message_templates`, body: {
      name: i.name, language: i.language, category: i.category,
      parameter_format: i.parameterFormat ?? "positional",
      components: i.components } });
  if (!r.ok) return r;
  return marketingOk({ id: String(r.json.id ?? ""),
    status: String(r.json.status ?? "PENDING"),
    category: String(r.json.category ?? i.category) });
}
