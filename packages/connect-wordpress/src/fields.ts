// What a change touches: a field of one record, read and written the
// same way each time. Reads use `context=edit` so `raw` text comes
// back (the rendered text is not what we would write).
import type { Json } from "./call";

export type Target = { type: "page" | "post" | "media"; id: number };

export const routeOf = (t: Target) => `/wp/v2/${t.type === "media"
  ? "media" : `${t.type}s`}/${t.id}`;

/** The current value of a field, or undefined when the site does not
 * show it (a meta key that is not exposed). */
export function valueOf(rec: Json, field: string): string | undefined {
  const v = field === "title" ? rec.title?.raw
    : field === "content" ? rec.content?.raw
    : field === "alt_text" ? rec.alt_text
    : field.startsWith("meta:") && rec.meta
      && !Array.isArray(rec.meta)
      && Object.hasOwn(rec.meta, field.slice(5))
      ? rec.meta[field.slice(5)] : undefined;
  return typeof v === "string" ? v : undefined;
}

/** The body that writes one field. */
export function bodyOf(field: string, value: string): Json {
  return field.startsWith("meta:")
    ? { meta: { [field.slice(5)]: value } } : { [field]: value };
}
