// The files a publish sends: the whole site as it stands, with the
// blog's pages laid over it. A host that takes a full deployment must
// not lose the rest of the site, so the plan always carries it.
import { fingerprintOf, type SiteFile }
  from "@payroll/marketing-site-deploy";
import { type Answer, ok, refuse } from "./answer";
import { renderFeed } from "./feed";
import { isApproved } from "./review";
import { dirOf, langTag, renderIndex, renderPost } from "./render";
import type { Post } from "./post";
import {
  feedPath, folderOf, indexPath, postPath, siteProblems, type BlogSite,
} from "./site";

const enc = (s: string): SiteFile["bytes"] => new TextEncoder().encode(s);
const file = (path: string, s: string): SiteFile =>
  ({ path: path.replace(/^\//, ""), bytes: enc(s) });

export type BlogPlan = {
  files: SiteFile[]; planHash: string; pages: string[];
};

/** The hash the site deploy checks the client's release against. */
export const planHashOf = (files: readonly SiteFile[], form: Form = {}):
  string => fingerprintOf(files, form.config ?? null, form.inbox ?? null);

/** The site's form settings and inbox, released with the files. */
export type Form = { config?: string | null;
  inbox?: string | null | undefined };

function postProblems(site: BlogSite, posts: readonly Post[]): string[] {
  const bad: string[] = [];
  if (!posts.length) bad.push("there is no post to publish");
  const slugs = new Set<string>();
  for (const p of posts) {
    if (p.client !== site.client) bad.push(`post ${p.id} is another client's`);
    if (slugs.has(p.slug)) bad.push(`the address ${p.slug} is used twice`);
    slugs.add(p.slug);
  }
  return bad;
}

/** Nothing is planned for a post the client owner has not approved in
 * its present words. */
export function planBlog(
  site: BlogSite, posts: readonly Post[], siteFiles: readonly SiteFile[],
  form: Form = {},
): Answer<{ plan: BlogPlan }> {
  const bad = [...siteProblems(site), ...postProblems(site, posts)];
  if (bad.length) return refuse("blog-plan-invalid", bad.join("; "), "retry");
  const open = posts.filter((p) => !isApproved(p));
  if (open.length) return refuse("post-not-approved", "no approval of the "
    + `current words for: ${open.map((p) => p.id).join(", ")}; show `
    + "them to the client and ask", "client");
  const own = `${folderOf(site)}/`;
  const kept = siteFiles.filter((f) => !f.path.replace(/^\//, "")
    .startsWith(own));
  const blog = [file(indexPath(site) + "index.html", renderIndex(site, posts)),
    file(feedPath(site), renderFeed(site, posts)),
    ...posts.map((p) => file(`${postPath(site, p.slug)}index.html`,
      renderPost(site, p)))];
  const files = [...kept, ...blog];
  const pages = [indexPath(site), ...posts.map((p) => postPath(site, p.slug)),
    feedPath(site)];
  return ok({ plan: { files, planHash: planHashOf(files, form),
    pages } });
}

/** Where a blog page is wrong in its direction or language; empty when
 * every Arabic page reads right to left and every English one left to
 * right. This is the evidence for the pre-launch `arabic-rtl` check. */
export function rtlProblems(
  site: BlogSite, posts: readonly Post[], files: readonly SiteFile[],
): string[] {
  const text = (path: string) => {
    const f = files.find((x) => x.path === path.replace(/^\//, ""));
    return f ? new TextDecoder().decode(f.bytes) : "";
  };
  const bad: string[] = [];
  const index = text(`${indexPath(site)}index.html`);
  for (const p of posts) {
    const page = text(`${postPath(site, p.slug)}index.html`);
    const d = dirOf(p.lang);
    if (!page.includes(`<html lang="${langTag(p.lang)}" dir="${d}">`)
      || !page.includes(`<body dir="${d}">`)) {
      bad.push(`${p.slug} page is not ${d}`);
    }
    if (!index.includes(`<li lang="${langTag(p.lang)}" dir="${d}">`
      + `<a href="${postPath(site, p.slug)}">`)) {
      bad.push(`${p.slug} list item is not ${d}`);
    }
  }
  return bad;
}
