// The path the app is served under (www.mubinflow.ae/marketing).
// `MARKETING_BASE_PATH` sets it; an empty value serves at the root.
// Next.js adds it to Link and redirect(); plain links, images, cookie
// paths and addresses built by hand use `withBase`.

/** "/marketing" for "marketing", "/marketing/" or undefined; "" for "". */
export function normaliseBase(raw: string | undefined): string {
  const v = (raw ?? "/marketing").trim().replace(/^\/+|\/+$/g, "");
  return v === "" ? "" : `/${v}`;
}

export const BASE_PATH = normaliseBase(
  process.env.NEXT_PUBLIC_BASE_PATH ?? process.env.MARKETING_BASE_PATH);

/** A site path ("/api/x") under the base path. */
export function withBase(path: string, base = BASE_PATH): string {
  return `${base}${path}`;
}

/** A cookie path under the base path ("/" at the root). */
export function cookiePath(path = "/", base = BASE_PATH): string {
  return path === "/" ? base || "/" : `${base}${path}`;
}

/** The path as the app knows it: the base path taken off. */
export function withoutBase(path: string, base = BASE_PATH): string {
  if (base && (path === base || path.startsWith(`${base}/`)
    || path.startsWith(`${base}?`))) return path.slice(base.length) || "/";
  return path;
}
