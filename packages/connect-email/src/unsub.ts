// The way out of every message. Gmail asks marketing mail for one-click
// unsubscribe (both headers below, RFC 8058) plus a visible link; Yahoo
// asks the same and for unsubscribes honoured within 2 days (pages
// read 2026-12-07). The address is the caller's own, per recipient, so
// that a withdrawal works without the agency; it must be HTTPS and must
// not redirect (RFC 8058).
import { z } from "zod";

export const Unsub = z.strictObject({
  /** `https://...{id}...`: `{id}` becomes the recipient's id. */
  urlTemplate: z.string().max(300),
  /** An optional mail-to way out, as a second address in the header. */
  mailto: z.string().max(254).regex(/^[^\s@<>",;]+@[^\s@<>",;]+$/)
    .optional(),
}).refine((u) => urlFor(u.urlTemplate, "sample-id") !== undefined,
{ message: "an https address with one {id}, no credentials" });
export type Unsub = z.infer<typeof Unsub>;

/** The recipient's address, or nothing if the template is not safe. */
export function urlFor(template: string, id: string): string | undefined {
  if (template.split("{id}").length !== 2) return undefined;
  try {
    const u = new URL(template.replace("{id}", id));
    return u.protocol === "https:" && !u.username && !u.password
      && !/[<>\s]/.test(u.toString()) ? u.toString() : undefined;
  } catch { return undefined; }
}

/** The two headers, as Mailgun takes custom headers (`h:Name`). */
export function unsubFields(u: Unsub, id: string): [string, string][] {
  const url = urlFor(u.urlTemplate, id) ?? "";
  const list = `<${url}>${u.mailto ? `, <mailto:${u.mailto}>` : ""}`;
  return [["h:List-Unsubscribe", list],
    ["h:List-Unsubscribe-Post", "List-Unsubscribe=One-Click"]];
}

/** The visible link: `{unsubscribe}` in a body becomes the address.
 * A body without it is refused by the caller of this. */
export const withLink = (body: string, url: string): string =>
  body.split("{unsubscribe}").join(url);
export const hasLink = (body: string): boolean =>
  body.includes("{unsubscribe}");
