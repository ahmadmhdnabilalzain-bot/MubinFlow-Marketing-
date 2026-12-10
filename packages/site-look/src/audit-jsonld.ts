// Structured data checked as data: each JSON-LD block must parse, say
// where its words come from (@context), name its type, and carry the
// properties Google lists as required for that type's rich result.
// Sources, read 2026-12-10, Google Search Central structured-data
// pages: local business (address, name), product snippets (name, and
// one of review, aggregateRating or offers), breadcrumb
// (itemListElement, each item with position and name), event (name,
// startDate, location). Organization, WebSite and Article have no
// required property on Google's pages, so only the shape is checked.
// FAQPage's mainEntity rule is from schema.org, not a Google page.
export type Issue = { code: string; type: string; text: string };
export type Block = { types: string[]; issues: Issue[] };

const LOCAL = ["LocalBusiness", "Restaurant", "CafeOrCoffeeShop",
  "Store", "Hotel", "BeautySalon", "HealthAndBeautyBusiness",
  "AutoRepair", "Dentist", "MedicalBusiness", "FoodEstablishment",
  "ProfessionalService", "RealEstateAgent", "TravelAgency"];

type Obj = Record<string, unknown>;
const has = (o: Obj, k: string) => {
  const v = o[k];
  return v !== undefined && v !== null && v !== ""
    && !(Array.isArray(v) && v.length === 0);
};
const asList = (v: unknown): unknown[] => Array.isArray(v) ? v : [v];

/** The required-property rules by type: names that must be present,
 * and groups of which at least one must be. */
const REQUIRED: [(t: string) => boolean, string[], string[]][] = [
  [(t) => LOCAL.includes(t), ["name", "address"], []],
  [(t) => t === "Product", ["name"], ["review", "aggregateRating",
    "offers"]],
  [(t) => t === "BreadcrumbList", ["itemListElement"], []],
  [(t) => t === "Event", ["name", "startDate", "location"], []],
  [(t) => t === "FAQPage", ["mainEntity"], []],
  [(t) => t === "Article" || t === "NewsArticle"
    || t === "BlogPosting", ["headline"], []],
];

function checkType(o: Obj, t: string): Issue[] {
  const out: Issue[] = [];
  for (const [when, must, one] of REQUIRED) {
    if (!when(t)) continue;
    for (const k of must) if (!has(o, k)) out.push({ code:
      "jsonld-missing", type: t, text: `${t} has no "${k}"` });
    if (one.length > 0 && !one.some((k) => has(o, k))) out.push({
      code: "jsonld-missing", type: t, text: `${t} has none of `
      + one.map((k) => `"${k}"`).join(", ") });
  }
  if (t === "BreadcrumbList") out.push(...crumbs(o));
  return out;
}

function crumbs(o: Obj): Issue[] {
  const out: Issue[] = [];
  asList(o["itemListElement"] ?? []).forEach((it, i) => {
    const x = (it ?? {}) as Obj;
    if (!has(x, "position") || !has(x, "name") && !has(x, "item")) {
      out.push({ code: "jsonld-missing", type: "BreadcrumbList",
        text: `breadcrumb ${i + 1} needs a position and a name` });
    }
  });
  return out;
}

function typesOf(o: Obj): string[] {
  return asList(o["@type"] ?? []).filter((t): t is string =>
    typeof t === "string");
}

function checkNode(o: Obj): Block {
  const types = typesOf(o);
  const issues: Issue[] = [];
  if (types.length === 0) issues.push({ code: "jsonld-no-type",
    type: "", text: "a block has no @type" });
  for (const t of types) issues.push(...checkType(o, t));
  return { types, issues };
}

const flat = (v: unknown): Obj[] => {
  if (Array.isArray(v)) return v.flatMap(flat);
  if (v === null || typeof v !== "object") return [];
  const o = v as Obj;
  return Array.isArray(o["@graph"]) ? flat(o["@graph"]) : [o];
};

/** Checks the JSON-LD texts of one page. */
export function checkJsonLd(texts: readonly string[]): Block[] {
  return texts.map((text): Block => {
    let data: unknown;
    try { data = JSON.parse(text); } catch (e) {
      return { types: [], issues: [{ code: "jsonld-parse", type: "",
        text: `the block is not valid JSON: ${String(
          (e as Error).message).slice(0, 80)}` }] };
    }
    const root = (Array.isArray(data) ? data[0] : data) as Obj | undefined;
    const ctx = String(root?.["@context"] ?? "");
    const nodes = flat(data).map(checkNode);
    const issues = nodes.flatMap((n) => n.issues);
    if (!/schema\.org/.test(ctx)) issues.unshift({ code:
      "jsonld-context", type: "", text: "@context is not schema.org" });
    return { types: nodes.flatMap((n) => n.types), issues };
  });
}
