// What is read on a launched address: every page, both languages, the
// form's refusal and its one marked request, the sitemap, the canonical
// and the security headers. Faults come back as sentences.
import type { SiteFile } from "../adapter";
import { type Http, json, type HttpResponse, text } from "../http";

export type Form = { action: string; id: string; product?: string };

/** The addresses of the built pages. */
export const pagesOf = (files: { path: string }[]) => files
  .filter((f) => f.path.endsWith(".html") && !/(^|\/)404\.html$/
    .test(f.path))
  .map((f) => `/${f.path.replace(/(^|\/)index\.html$/, "$1")}`).sort();

/** The form of the build's server configuration, or null. */
export function formOf(config: string | null): Form | null {
  if (!config) return null;
  const c = JSON.parse(config) as { form: { id: string };
    values?: { product?: string[] } };
  const product = c.values?.product?.[0];
  return { id: c.form.id, action: `/api/forms/${c.form.id}`,
    ...(product ? { product } : {}) };
}

const CANONICAL = /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i;
export const canonicalOf = (html: string) => CANONICAL.exec(html)?.[1];

/** The host name the build was made for, from its canonicals. */
export function builtFor(files: SiteFile[]): string | undefined {
  for (const f of files) {
    const at = f.path.endsWith(".html")
      && canonicalOf(new TextDecoder().decode(f.bytes));
    if (at && URL.canParse(at)) return new URL(at).host;
  }
  return undefined;
}

export type Read = { base: string; files: SiteFile[];
  /** The review login of a private address. */
  login?: string | undefined };

const get = (http: Http, r: Read, path: string) => http({ method: "GET",
  url: r.base + path,
  headers: r.login ? { authorization: r.login } : {} });

const NEEDED = ["strict-transport-security", "x-content-type-options",
  "referrer-policy", "permissions-policy", "x-frame-options",
  "content-security-policy"];

function pageFaults(r: Read, path: string, res: HttpResponse): string[] {
  if (res.status !== 200) return [`${path} answered ${res.status}`];
  const out = NEEDED.filter((h) => !res.headers[h])
    .map((h) => `${path} lacks the header ${h}`);
  if (r.login) {
    if (!/noindex/.test(res.headers["x-robots-tag"] ?? "")) {
      out.push(`${path} may be indexed`);
    }
  } else if (path !== "/") {
    const want = r.base + path;
    const got = canonicalOf(text(res));
    if (got !== want) out.push(`${path} names ${got ?? "no"} canonical`);
  }
  return out;
}

export async function pageChecks(http: Http, r: Read): Promise<string[]> {
  const pages = pagesOf(r.files);
  const out = ["en", "ar"].filter((l) => !pages.some((p) =>
    p.startsWith(`/${l}/`))).map((l) => `the build has no ${l} pages`);
  for (const p of pages) out.push(...pageFaults(r, p,
    await get(http, r, p)));
  if (r.login) return out;
  const map = await get(http, r, "/sitemap.xml");
  if (map.status !== 200) return [...out, "there is no sitemap"];
  return [...out, ...pages.filter((p) => p !== "/"
    && !text(map).includes(`${r.base}${p}<`))
    .map((p) => `the sitemap lacks ${p}`)];
}

const post = (http: Http, r: Read, f: Form, body: Record<string, string>,
  mark?: string) => http({ method: "POST", url: r.base + f.action,
  headers: { "content-type": "application/x-www-form-urlencoded",
    origin: r.base, ...(r.login ? { authorization: r.login } : {}),
    ...(mark ? { "x-mf-launch-test": mark } : {}) },
  body: new URLSearchParams(body).toString() });

const testEnquiry = (f: Form, id: string) => ({ formId: f.id, lang: "en",
  submissionId: `launch-test-${id}`, name: "TEST launch check",
  email: "test@example.invalid", message: "TEST, not a real enquiry",
  website: "", consent: "on", filledMs: "60000",
  ...(f.product ? { product: f.product } : {}) });

/** Bad input is refused; the one test request is accepted. `mark` is
 * what makes a live Worker remove it and mail nothing. */
export async function formChecks(http: Http, r: Read, f: Form, id: string,
  mark?: string): Promise<string[]> {
  const bad = await post(http, r, f, { formId: f.id, lang: "en" }, mark);
  const out = bad.status === 422 ? []
    : [`the form answered ${bad.status} to bad input, not 422`];
  const good = await post(http, r, f, testEnquiry(f, id), mark);
  const said = json(good) as { ok?: boolean } | undefined;
  if (good.status !== 200 || said?.ok !== true) {
    out.push(`the form did not accept the test request (${good.status})`);
  }
  return out;
}
