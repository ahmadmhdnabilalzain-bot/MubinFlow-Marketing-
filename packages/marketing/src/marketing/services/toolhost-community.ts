// `reply_send` and `comment_moderate`: the social media manager acts
// within the client's signed community rules. A reply of a listed
// class is the class the policy lets stand alone (or by a standing
// release); a reply outside the list is the class a person releases.
// A moderation is judged in the listed class only: what the rules do
// not list waits for a person. Both go through the release rules and
// are carried out once by the worker through the connector.
import {
  type MarketingCommentModerateInput, type MarketingReplySendInput,
} from "@payroll/contract";
import { PARTS_NOTICE, partsDoor, signedDoc } from "./toolhost-parts-gate";
import { marketingToolRelease } from "./toolhost-release";
import type { MarketingToolAnswer, MarketingToolEnv }
  from "./toolhost-types";

type Row = { replyClass?: unknown };

/** Whether the signed rules let this class be sent alone. */
function listed(body: unknown, cls: string): boolean {
  const rows = (body as { machineBoundaries?: { sendAlone?: Row[] } })
    .machineBoundaries?.sendAlone;
  return Array.isArray(rows) && rows.some((r) => r.replyClass === cls);
}

const tag = (r: MarketingToolAnswer, tool: string, inList: boolean) =>
  r.ok ? { ...r, output: { ...(r.output as object), tool,
    inListedClass: inList, notice: PARTS_NOTICE } } as never : r;

/** `reply_send`. */
export async function marketingToolReply(env: MarketingToolEnv,
  i: MarketingReplySendInput): Promise<MarketingToolAnswer> {
  const early = partsDoor(env, "reply_send", i.client);
  if (early) return early;
  const g = await signedDoc(env, i.rules);
  if ("no" in g) return g.no;
  const inList = listed(g.doc.body, i.replyClass);
  const r = await marketingToolRelease(env, { client: i.client,
    action: inList ? "send-reply-in-listed-classes"
      : "send-reply-outside-listed-classes",
    summary: `Reply in a ${i.replyClass} conversation`,
    payload: { type: "reply", conversation: i.conversation,
      words: i.words, replyClass: i.replyClass },
    ...(i.standingRelease === undefined ? {}
      : { standingRelease: i.standingRelease }) });
  return tag(r, "reply_send", inList);
}

/** `comment_moderate`. */
export async function marketingToolModerate(env: MarketingToolEnv,
  i: MarketingCommentModerateInput): Promise<MarketingToolAnswer> {
  const early = partsDoor(env, "comment_moderate", i.client);
  if (early) return early;
  const g = await signedDoc(env, i.rules);
  if ("no" in g) return g.no;
  const inList = listed(g.doc.body, i.replyClass);
  const r = await marketingToolRelease(env, { client: i.client,
    action: "moderate-comment-in-listed-classes",
    summary: `${i.how} a comment in a ${i.replyClass} conversation`,
    payload: { type: "moderate", conversation: i.conversation,
      message: i.message, how: i.how, replyClass: i.replyClass },
    ...(i.standingRelease === undefined ? {}
      : { standingRelease: i.standingRelease }) });
  return tag(r, "comment_moderate", inList);
}
