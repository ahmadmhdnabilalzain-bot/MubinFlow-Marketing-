// A post its holder had to confirm waits in a state of its own. A
// later read of the platform, or a call-back, says it is public; the
// platform's answer is data, read for one field and nothing more.
import { z } from "zod";
import type { MarketingPost } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "../ports";
import { marketingWorkerAnswer } from "./worker-answer";
import {
  marketingWorkerSettleAudit, type MarketingWorkerCtx,
} from "./worker-finish";
import { marketingWorkerSettle } from "./worker-store";

const Stored = z.looseObject({ outcome: z.literal("awaiting-holder"),
  answer: z.looseObject({ platformPostId: z.string().min(1) }) });
// contract: missing. No read question asks for a post's state; the
// structure answer is read for `posts[id].state`, as data.
const Posts = z.looseObject({ posts: z.record(z.string(),
  z.looseObject({ state: z.string() })) });

/** Asks the platform about a waiting post; done when it is public. */
export async function marketingWorkerConfirm(
  c: MarketingWorkerCtx, client: string, id: string,
) {
  const got = await c.deps.store.get(client, "action", id);
  if (!got.ok) return marketingRefuse("not-found", "no such action");
  const a = got.record, s = Stored.safeParse(a.answerData);
  if (a.state !== "awaiting-holder" || !s.success || !a.platform) {
    return marketingRefuse("not-waiting", "no post waits for its holder");
  }
  const pid = s.data.answer.platformPostId;
  const r = await c.deps.connector.read(client, { client,
    platform: a.platform, question: "structure", about: pid });
  const posts = r.ok ? Posts.safeParse(r.answer.data) : undefined;
  if (posts?.data?.posts[pid]?.state !== "public") {
    return marketingOk({ confirmed: false });
  }
  const post = await c.deps.store.get(client, "post", a.payload.ref);
  const w = post.ok ? { post: { ...post.record, state: "public" as const,
    platformPostId: pid, publishedAt: c.now } as MarketingPost } : {};
  const answer = { at: c.now, outcome: "done", auditOwed: true,
    answer: marketingWorkerAnswer({ platformPostId: pid,
      confirmed: true }) };
  const ok = await marketingWorkerSettle(c.deps, client,
    { action: a, version: got.version }, { state: "done",
      attempts: a.attempts, answer }, w, "awaiting-holder");
  // the debt stays on the action until its entry is written
  if (ok) await marketingWorkerSettleAudit(c, { action: a,
    version: got.version }, answer);
  return marketingOk({ confirmed: ok });
}
