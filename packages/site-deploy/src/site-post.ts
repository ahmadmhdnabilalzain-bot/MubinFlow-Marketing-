// What a visitor's browser may send the site's server part: how much,
// how often, and in what shape. Nothing here is kept or logged.

export type Limit = { limit(o: { key: string }):
  Promise<{ success: boolean }> };

/** Room for the longest message the form takes, written in Arabic
 * (each letter is six bytes once encoded). */
export const MAX_BYTES = 32_000;

/** The body as text; stops reading as soon as it is too large. */
async function text(req: Request): Promise<string> {
  const reader = req.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let out = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return out + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new Error("too large");
    }
    out += decoder.decode(value, { stream: true });
  }
}

export async function readPost(req: Request):
  Promise<Record<string, string>> {
  const body = await text(req);
  if ((req.headers.get("content-type") ?? "").includes("json")) {
    return JSON.parse(body) as Record<string, string>;
  }
  return Object.fromEntries(new URLSearchParams(body));
}

/** An id or a choice: short, one line, letters, digits, - and _. */
export const plain = (v: unknown): v is string => typeof v === "string"
  && /^[A-Za-z0-9_-]{1,100}$/.test(v);

/** The product and the enquiry type travel at the top of the message:
 * the form handler takes its own fields only. Null when either is not a
 * choice a form could offer. */
export function split(post: Record<string, string>):
  { product: string; rest: Record<string, string> } | null {
  const { product = "", kind = "", message = "", ...rest } = post;
  if ([product, kind].some((v) => v !== "" && !plain(v))) return null;
  const head = [product && `product: ${product}`,
    kind && `type: ${kind}`].filter(Boolean).join(", ");
  return { product, rest: { ...rest,
    message: [head, message].filter(Boolean).join("\n") } };
}

/** 200 to go on; 429 over the limit; 503 when a live site has no limit
 * set (the Privacy page says sends are limited). The address is the
 * limit's key and nothing else. */
export async function allowed(req: Request, limit: Limit | undefined,
  preview: boolean): Promise<200 | 429 | 503> {
  if (!limit) return preview ? 200 : 503;
  const key = req.headers.get("cf-connecting-ip") ?? "unknown";
  return (await limit.limit({ key })).success ? 200 : 429;
}
