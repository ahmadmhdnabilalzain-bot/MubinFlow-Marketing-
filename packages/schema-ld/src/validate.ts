import { EMIRATES } from "./place.ts";
import { ruleFor } from "./rules.ts";

export type Level = "required" | "recommended" | "format";
export type Finding = {
  id: string; level: Level; type: string; property: string;
  path: string; message: string;
};

type Node = Record<string, unknown>;
const isNode = (v: unknown): v is Node =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const has = (n: Node, k: string) => {
  const v = n[k];
  return v !== undefined && v !== null && v !== "" &&
    !(Array.isArray(v) && v.length === 0);
};
const typesOf = (n: Node): string[] => {
  const t = n["@type"];
  return typeof t === "string" ? [t] : Array.isArray(t) ? t.map(String) : [];
};

function checkRule(n: Node, type: string, path: string, out: Finding[]) {
  const rule = ruleFor(type);
  if (!rule) return;
  const add = (level: Level, property: string, message: string) =>
    out.push({ id: `${level}.${type}.${property}`, level, type, property,
      path, message });
  for (const p of rule.required) {
    if (!has(n, p)) add("required", p, `${type} needs "${p}".`);
  }
  if (rule.oneOf && !rule.oneOf.some((p) => has(n, p))) {
    add("required", rule.oneOf.join("|"),
      `${type} needs one of: ${rule.oneOf.join(", ")}.`);
  }
  for (const p of rule.recommended) {
    if (!has(n, p)) add("recommended", p, `${type} should have "${p}".`);
  }
}

const ISO_DATE =
  /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

function fmt(n: Node, type: string, path: string, out: Finding[]) {
  const bad = (property: string, message: string) =>
    out.push({ id: `format.${type}.${property}`, level: "format", type,
      property, path, message });
  for (const k of ["startDate", "endDate", "datePublished", "dateModified",
    "priceValidUntil"]) {
    const v = n[k];
    if (typeof v === "string" && (!ISO_DATE.test(v) ||
      Number.isNaN(Date.parse(v)))) bad(k, `"${k}" must be an ISO 8601 date.`);
  }
  for (const k of ["opens", "closes"]) {
    const v = n[k];
    if (typeof v === "string" && !TIME.test(v)) {
      bad(k, `"${k}" must be a 24-hour time such as 09:00.`);
    }
  }
  fmtValues(n, type, bad);
}

function fmtValues(
  n: Node, type: string, bad: (p: string, m: string) => void,
) {
  const cur = n["priceCurrency"];
  if (typeof cur === "string" && !/^[A-Z]{3}$/.test(cur)) {
    bad("priceCurrency", "Use a three-letter ISO 4217 code such as AED.");
  }
  const price = n["price"];
  if (price !== undefined && !(Number.isFinite(Number(price)) &&
    String(price).trim() !== "")) bad("price", "Price must be a number.");
  for (const k of ["url", "logo"]) {
    const v = n[k];
    if (typeof v === "string" && !/^https?:\/\//.test(v)) {
      bad(k, `"${k}" must be an absolute address.`);
    }
  }
  const tel = n["telephone"];
  if (typeof tel === "string" && !/^\+\d[\d\s-]{6,}$/.test(tel)) {
    bad("telephone", "Write the number with its country code, +971.");
  }
  if (type === "PostalAddress") {
    const c = n["addressCountry"];
    if (typeof c === "string" && c !== "AE" && c !== "United Arab Emirates") {
      bad("addressCountry", "A UAE address should use AE.");
    }
    const r = n["addressRegion"];
    if (typeof r === "string" && !(EMIRATES as readonly string[]).includes(r)) {
      bad("addressRegion", `"${r}" is not one of the seven emirates.`);
    }
  }
}

function walk(v: unknown, path: string, out: Finding[]) {
  if (Array.isArray(v)) {
    v.forEach((x, i) => walk(x, `${path}[${i}]`, out));
    return;
  }
  if (!isNode(v)) return;
  for (const t of typesOf(v)) {
    checkRule(v, t, path, out);
    fmt(v, t, path, out);
  }
  if (typesOf(v).includes("BreadcrumbList")) crumbs(v, path, out);
  for (const [k, x] of Object.entries(v)) {
    if (!k.startsWith("@")) walk(x, `${path}.${k}`, out);
  }
  if (Array.isArray(v["@graph"])) walk(v["@graph"], `${path}.@graph`, out);
}

function crumbs(n: Node, path: string, out: Finding[]) {
  const items = n["itemListElement"];
  if (!Array.isArray(items)) return;
  const f = (property: string, message: string, p = path) =>
    out.push({ id: `required.BreadcrumbList.${property}`, level: "required",
      type: "BreadcrumbList", property, path: p, message });
  if (items.length < 2) f("itemListElement", "Use at least two crumbs.");
  items.forEach((it, i) => {
    if (isNode(it) && i < items.length - 1 && !has(it, "item")) {
      f("item", "Every crumb but the last needs an address.",
        `${path}.itemListElement[${i}]`);
    }
  });
}

export type Report = { ok: boolean; findings: Finding[] };

// ok is true when no required or format finding is open.
export function validate(data: unknown): Report {
  const findings: Finding[] = [];
  walk(data, "$", findings);
  const ok = !findings.some((f) => f.level !== "recommended");
  return { ok, findings };
}
