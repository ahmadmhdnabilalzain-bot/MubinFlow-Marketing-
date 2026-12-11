// Plain or bilingual text. "both" tags each value with its language.
export type Lang = "en" | "ar" | "both";
export type Localised = string | { en?: string; ar?: string };
export type LangValue = { "@language": string; "@value": string };

export function pick(
  v: Localised | undefined,
  lang: Lang,
): string | LangValue[] | undefined {
  if (v === undefined) return undefined;
  if (typeof v === "string") return v;
  if (lang === "both") {
    const out: LangValue[] = [];
    if (v.en) out.push({ "@language": "en", "@value": v.en });
    if (v.ar) out.push({ "@language": "ar", "@value": v.ar });
    return out.length ? out : undefined;
  }
  return v[lang] ?? v[lang === "en" ? "ar" : "en"];
}

export function inLanguage(lang: Lang): string | string[] {
  return lang === "both" ? ["en", "ar"] : lang;
}

// Drop undefined and empty values so the output stays clean.
export function clean<T extends Record<string, unknown>>(o: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined || v === null || v === "") continue;
    if (Array.isArray(v) && v.length === 0) continue;
    out[k] = v;
  }
  return out as T;
}

// JSON for a script tag; "<" is escaped so the text cannot close it.
export function toScript(data: unknown): string {
  const json = JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">\n${json}\n</script>`;
}
