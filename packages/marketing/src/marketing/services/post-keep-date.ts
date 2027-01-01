// A post made again keeps the date a person gave it, and one that waits
// for a date still waits (post-make.ts).
import { marketingPayloadHash, type MarketingAction, type MarketingPost }
  from "@payroll/contract";
import { marketingDatePassed } from "./given-back";

const HOUR = 3_600_000;

export type MarketingMadePair = { post: MarketingPost;
  action: MarketingAction };

function undate(m: MarketingMadePair) {
  Object.assign(m.post, { undated: true });
  const { state: _s, ...body } = m.post;
  const { notAfter: _n, ...action } = m.action;
  m.action = { ...action, silenceUntil: "never",
    payload: { ...m.action.payload,
      hash: marketingPayloadHash("post", body as never) } } as never;
}

/** A remake keeps a date a person gave, and one that waits for a date
 * still waits. True where this making leaves it without one. */
export function marketingKeepDate(m: MarketingMadePair,
  was: MarketingPost | undefined,
  askedAt: string | undefined) {
  if (was?.dated) {
    Object.assign(m.post, { dueAt: was.dueAt, dated: true });
    m.action = { ...m.action, dueAt: was.dueAt, notAfter:
      new Date(Date.parse(was.dueAt) + 168 * HOUR).toISOString() };
  }
  const lifted = !!askedAt && marketingDatePassed(m.post.dueAt, askedAt);
  if (was?.undated || lifted) {
    if (was?.undated) Object.assign(m.post, { dueAt: was.dueAt });
    delete (m.post as { dated?: true }).dated;
    m.action = { ...m.action, dueAt: m.post.dueAt };
    undate(m);
  } else if (was?.dated) {
    const { state: _s, ...body } = m.post;
    m.action = { ...m.action, payload: { ...m.action.payload,
      hash: marketingPayloadHash("post", body as never) } };
  }
  return lifted;
}
