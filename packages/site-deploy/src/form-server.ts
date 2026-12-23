// The proof that a site's server part is there: a test request to each
// form address of the build, answered by our own handler. It reads only;
// nothing is sent and nothing is stored (adapters/cloudflare-form.ts).
import type { SiteFile } from "./adapter";
import { type Http, json } from "./http";

/** What our handler calls itself, so a host that answers any address
 * with a page is not taken for it. */
export const FORM_SERVER = "mf-form-server";

/** An anonymous caller is told `handler` and `ready` only. */
export type Readiness = { handler: typeof FORM_SERVER; ready: boolean;
  missing: string[];
  /** Held requests past the warning day. */
  overdue?: number };

/** Our own path, or the receiver a site hosted elsewhere posts to. */
const PATH = "\\/api\\/forms\\/[A-Za-z0-9_-]+";
const WHOLE = 'https:\\/\\/[^"\\s]+\\/forms\\/[a-z0-9-]+\\/[A-Za-z0-9_-]+';
const ACTION = new RegExp(
  `<form\\b[^>]*\\saction="(${PATH}|${WHOLE})"`, "g");

/** The form addresses the built pages post to. */
export function formActions(files: SiteFile[]): string[] {
  const found = files.filter((f) => f.path.endsWith(".html"))
    .flatMap((f) => [...new TextDecoder().decode(f.bytes)
      .matchAll(ACTION)].map((m) => m[1]!));
  return [...new Set(found)];
}

async function faultOf(http: Http, url: string, key?: string):
  Promise<string | null> {
  try {
    const r = await http({ method: "GET", url,
      headers: key ? { "x-mf-launch-test": key } : {} });
    if (r.status !== 200) return `${url} answered ${r.status}`;
    const a = json(r) as Partial<Readiness> | undefined;
    if (a?.handler !== FORM_SERVER) return `${url} is not our form handler`;
    const why = (a.missing ?? []).join(", ");
    return a.ready ? null : `${url} is not ready${why ? `: ${why}` : ""}`;
  } catch { return `${url} did not answer`; }
}

export async function formServerFaults(http: Http, base: string,
  actions: string[], key?: string): Promise<string[]> {
  const found = await Promise.all(actions.map((a) =>
    faultOf(http, a.startsWith("/") ? base.replace(/\/$/, "") + a : a,
      key)));
  return found.filter((f): f is string => f !== null);
}
