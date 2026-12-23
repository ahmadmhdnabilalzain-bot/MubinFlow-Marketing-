// Publishing goes through the site deploy (goLive): its ten pre-launch
// checks, the client owner's release for exactly this plan, the smoke
// test and the rollback all apply. The blog adds one gate in front:
// every post must carry the client owner's approval of its words.
import {
  goLive, type DeployOptions, type SiteFile,
} from "@payroll/marketing-site-deploy";
import { type Answer, ok, refuse } from "./answer";
import { esc } from "./render";
import { markPublished } from "./review";
import { planBlog, rtlProblems, type BlogPlan } from "./plan";
import type { Post } from "./post";
import type { BlogSite } from "./site";

type Live = Parameters<typeof goLive>[1];
/** What the deploy needs besides the files and the smoke test, which
 * the blog builds from its own pages. */
export type LiveInput = Omit<Live, "files" | "smoke">;
export type PublishInput = {
  site: BlogSite; posts: readonly Post[];
  /** The site as it stands now; the blog is laid over it. */
  siteFiles: readonly SiteFile[]; live: LiveInput;
};
export type Published = {
  posts: Post[]; plan: BlogPlan; url: string; deployId: string;
};

/** Plans, checks direction, then hands over to the site deploy. The
 * client's release must be for `plan.planHash`; show the plan first. */
export async function publishBlog(
  o: DeployOptions, i: PublishInput,
): Promise<Answer<Published>> {
  const planned = planBlog(i.site, i.posts, i.siteFiles, i.live);
  if (!planned.ok) return planned;
  const { plan } = planned;
  const dir = rtlProblems(i.site, i.posts, plan.files);
  if (dir.length) return refuse("blog-direction", dir.join("; "), "triage");
  const live = await goLive(o, { ...i.live, files: plan.files,
    smoke: { base: i.site.baseUrl, pages: plan.pages,
      marker: esc(i.site.name) } });
  if (!live.ok) return live;
  const posts: Post[] = [];
  for (const p of i.posts) {
    const m = markPublished(p);
    if (!m.ok) return m;
    posts.push(m.post);
  }
  return ok({ posts, plan, url: live.url, deployId: live.deployId });
}
