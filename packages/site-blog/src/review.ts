// Draft, show, approve: the client sees exactly the words that will be
// published and only the client owner's approval of those words lets a
// post go out. An edit after approval voids the approval.
import { type Answer, ok, refuse } from "./answer";
import { renderPost } from "./render";
import { contentHash, type Approval, type Post, STAMP } from "./post";
import type { BlogSite } from "./site";

export type ClientView = {
  /** The page as it will be, marked noindex; not a live page. */
  html: string; hash: string;
};

/** Step two: the client is shown the post as a page. What they are
 * shown is hashed, and only that hash can be approved. */
export function showToClient(
  site: BlogSite, p: Post,
): Answer<{ post: Post; view: ClientView }> {
  if (p.status === "approved" || p.status === "published") {
    return refuse("already-approved", "this post is already approved; "
      + "edit it to change the words", "client");
  }
  const hash = contentHash(p);
  const post: Post = { ...p, status: "shown", shownHash: hash };
  return ok({ post, view: { html: renderPost(site, post, true), hash } });
}

/** The client sends it back with what to change; it is a draft again. */
export function requestChanges(p: Post, note: string): Answer<{
  post: Post }> {
  if (p.status !== "shown") return refuse("not-shown", "only a post the "
    + "client has been shown can be sent back", "retry");
  if (!note.trim()) return refuse("note-empty", "say what to change",
    "client");
  const { shownHash: _s, approval: _a, ...rest } = p;
  return ok({ post: { ...rest, status: "draft", note } });
}

export type Sign = { by: string; at: string; contentHash: string };

/** Step three: the client owner approves the hash they were shown. A
 * team member, a stale hash or an edited post is refused. */
export function approve(p: Post, s: Sign): Answer<{ post: Post }> {
  if (p.status !== "shown" || !p.shownHash) return refuse("not-shown",
    "show the post to the client before it can be approved", "retry");
  if (s.by !== "client-owner") return refuse("approver-wrong", "only the "
    + "client owner approves a post", "client");
  if (!STAMP.test(s.at)) return refuse("approval-stamp", "the approval "
    + "needs its time in Gulf Standard Time", "retry");
  if (s.contentHash !== p.shownHash || p.shownHash !== contentHash(p)) {
    return refuse("approval-stale", "the words changed after the client "
      + "saw them; show the new version and ask again", "client");
  }
  const approval: Approval = { by: "client-owner", at: s.at,
    contentHash: s.contentHash };
  const { note: _n, ...rest } = p;
  return ok({ post: { ...rest, status: "approved", approval } });
}

/** True only for a post the client owner approved in these very words.
 * The status alone is never taken on trust. */
export function isApproved(p: Post): boolean {
  const a = p.approval;
  return (p.status === "approved" || p.status === "published")
    && !!a && a.by === "client-owner" && a.contentHash === contentHash(p);
}

/** Marks a post published; only an approved one can be. */
export function markPublished(p: Post): Answer<{ post: Post }> {
  if (!isApproved(p)) return refuse("not-approved", `post ${p.id} has no `
    + "approval of its current words", "client");
  return ok({ post: { ...p, status: "published" } });
}
