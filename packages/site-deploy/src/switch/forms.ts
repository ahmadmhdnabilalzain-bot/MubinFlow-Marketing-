// The four ways an address is asked for (http and https, with and
// without www) behave after the switch as they did before, with our
// pages at the end. Their redirect rules are never copied: a form that
// redirects today is left to them, since our block steps aside from it.
import type { SiteFile } from "../adapter";
import type { Http } from "../http";
import { sameDomain } from "../launch/domain";
import { following } from "../launch/follow";
import { fetched } from "./folder";
import { shaOf } from "./hash";

/** What one form answered: its status, and where it sent on to when
 * that is another form or another place. 0: no answer. */
export type Form = { status: number; to?: string };
export type Forms = Record<string, Form>;

export const fourOf = (domain: string) => {
  const bare = domain.replace(/^www\./, "");
  return ["http", "https"].flatMap((s) => [bare, `www.${bare}`]
    .map((h) => `${s}://${h}`));
};

async function ask(http: Http, url: string) {
  try {
    return await http({ method: "GET", url, headers: {}, manual: true });
  } catch { return undefined; }
}

export async function formsOf(http: Http, domain: string): Promise<Forms> {
  const out: Forms = {};
  for (const form of fourOf(domain)) {
    const r = await ask(http, `${form}/`);
    const at = r && r.status >= 300 && r.status < 400 && r.headers["location"];
    const to = at ? new URL(at, `${form}/`) : undefined;
    out[form] = { status: r?.status ?? 0,
      ...(to && to.origin !== form ? { to: to.href } : {}) };
  }
  return out;
}

export const redirecting = (forms: Forms) =>
  Object.keys(forms).filter((f) => forms[f]!.to !== undefined);

/** Why the forms cannot be told apart, or null: asked in our own folder,
 * the server must name the scheme and the host each was asked by. */
export async function tellFaults(http: Http, forms: Forms, name: string):
  Promise<string | null> {
  if (!redirecting(forms).length) return null;
  if (redirecting(forms).length === Object.keys(forms).length) {
    return "every form of your address sends visitors elsewhere";
  }
  for (const [form, was] of Object.entries(forms)) {
    if (!was.status) continue;
    const r = await ask(http, `${form}/${name}/mf-tell`);
    const at = r?.headers["location"];
    const to = at ? new URL(at, `${form}/`) : undefined;
    const s = to?.searchParams.get("s"), h = to?.searchParams.get("h");
    const asked = new URL(form);
    // sent on before any rule of a folder: our block never sees it
    if (s === undefined && was.to !== undefined && to
      && to.origin !== form) continue;
    if (s !== asked.protocol.slice(0, -1) || h !== asked.hostname) {
      return "your host cannot tell http from https, or one name of your "
        + "site from the other, behind its proxy";
    }
  }
  return null;
}

/** Each form must still answer as it did; one that showed a page shows
 * ours. */
export async function formFaults(http: Http, forms: Forms, domain: string,
  files: SiteFile[], fresh: () => string): Promise<string[]> {
  const now = await formsOf(http, domain);
  const pages = files.filter((f) => f.path.endsWith("index.html"))
    .map((f) => shaOf(f.bytes));
  const bad: string[] = [];
  for (const [form, was] of Object.entries(forms)) {
    const is = now[form]!;
    if (was.to !== undefined) {
      if (is.to !== was.to || is.status !== was.status) {
        bad.push(`${form} no longer sends visitors where it did`);
      }
      continue;
    }
    if (!was.status) continue;
    const got = await fetched(following(http, domain),
      `${form}/?mf=${fresh()}`);
    const shown = got?.status === 200 && sameDomain(new URL(form).hostname,
      domain) && pages.includes(shaOf(got.body));
    if (is.to !== undefined || !shown) {
      bad.push(`${form} does not show the new page`);
    }
  }
  return bad;
}
