// The answers, cut down to what a site needs, in plain objects. What
// the site says is data: text is bounded, nothing is executed.
import { tidy, type Json } from "./call";
import { seoOf } from "./seo";

const strip = (h: string) => h.replace(/<[^>]*>/g, "")
  .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/\s+/g, " ").trim();

/** The headings in order, to check the outline without the page. */
export function headingsOf(html: unknown) {
  const out: { level: number; text: string }[] = [];
  const re = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  for (const m of String(html ?? "").matchAll(re)) {
    out.push({ level: Number(m[1]), text: tidy(strip(m[2] ?? ""), 200) });
  }
  return out.slice(0, 200);
}

export const entry = (r: Json, withContent: boolean) => ({
  id: Number(r.id), slug: tidy(r.slug, 200), link: tidy(r.link, 500),
  status: tidy(r.status, 20), modified: tidy(r.modified_gmt, 40),
  title: tidy(r.title?.raw ?? r.title?.rendered, 300),
  headings: headingsOf(r.content?.raw ?? r.content?.rendered),
  seo: seoOf(r),
  ...(withContent && typeof r.content?.raw === "string"
    ? { content: r.content.raw.slice(0, 50_000) } : {}) });

export const media = (r: Json) => ({ id: Number(r.id),
  url: tidy(r.source_url, 500), mime: tidy(r.mime_type, 80),
  title: tidy(r.title?.raw ?? r.title?.rendered, 200),
  alt: tidy(r.alt_text, 300),
  width: r.media_details?.width ?? null,
  height: r.media_details?.height ?? null });

export const menuItem = (r: Json) => ({ id: Number(r.id),
  title: tidy(r.title?.raw ?? r.title?.rendered, 200),
  url: tidy(r.url, 500), parent: Number(r.parent ?? 0),
  order: Number(r.menu_order ?? 0) });
