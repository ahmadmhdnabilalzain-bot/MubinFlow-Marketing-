// A post sent back that no maker took, with the account manager's row.
import { createCited } from "./inputs-kit";
import {
  marketingAnswerAlarm, marketingMakePosts, marketingPieceIdOf,
  marketingRecordAct,
} from "../../../src/marketing";
import { marketingSentBackRow }
  from "../../../src/marketing/services/sent-back";
import { document, peopleRig } from "./people-kit";

const KEY = "rim-202702-001";
export const CH = "11111111-1111-4111-8111-111111111111";
export const WORDS = "say oat milk, not plant milk";
export const SUBJECT = `sent back ${CH}`;
export const NOW = "2026-12-07T09:00:00.000Z";
export const LATE = "2027-09-01T09:00:00.000Z";

export async function world() {
  const r = await peopleRig();
  const S = r.host.ports.store;
  const C = r.client;
  const put = async (name: string, more: object = {}) => {
    const d: any = document(name, C, more);
    await createCited(S, C,
    { ...d,
      key: name === "content-calendar" ? d.key : KEY } as never);
  };
  await put("content-calendar", { status: "released", clientApproval: {
    name: "Sam Owner", role: "founder", date: "2026-12-05",
    proof: "signed in" }, release: { by: "Sam Owner", date: "2026-12-05",
    level: 1 } });
  await put("design-deliverable");
  await put("copy-deliverable", { signOff: { by: "creative-director",
    date: "2026-12-05" } });
  await marketingRecordAct(S, { client: C,
    piece: marketingPieceIdOf(C, KEY, "slot"), pass: "video-deliverable",
    n: 1, act: "export", engine: "resolve", device: "test", machineMs: 1,
    docVersion: 1, file: `${C}/media/a.jpg`, at: NOW,
    profile: "instagram.carousel-item", outcome: "done" });
  await marketingMakePosts(S as never, C);
  const posts = await S.list(C, "post");
  const actions = await S.list(C, "action");
  if (!posts.ok || !actions.ok) throw new Error("no post");
  const post = posts.records[0]!;
  const action = actions.records[0]!;
  await S.replace(C, "post",
    { ...post.record, state: "changes-requested" }, post.version);
  await S.replace(C, "action",
    { ...action.record, state: "cancelled" }, action.version);
  await S.create(C, "client-change", { id: CH, client: C, by: {
    userId: "u-owner-1", name: "Sam Owner", role: "client-owner" },
    about: { type: "piece", post: post.record.id,
      action: action.record.id }, revision: "minor", wordsData: WORDS,
    at: NOW } as never);
  await marketingSentBackRow(S, C, SUBJECT, "A change on a post.", WORDS,
    NOW);
  const state = async () => {
    const p = await S.get(C, "post", post.record.id);
    const a = await S.list(C, "action", (x) => x.state === "held");
    const row = await S.get(C, "alarm", `talk-held/${SUBJECT}`);
    const back = await S.get(C, "post-answer", CH);
    const asked = await S.list(C, "client-request");
    return { post: p.ok ? p.record : undefined,
      asks: a.ok ? a.records.map((x) => x.record) : [],
      open: row.ok && !row.record.closedAt,
      givenBack: back.ok && back.record.givenBack,
      runsAsked: asked.ok ? asked.records.map((x) => x.record) : [] };
  };
  const answer = (at: string, more: object = {}) => marketingAnswerAlarm(
    S, C, "talk-held", SUBJECT, at, "account-manager",
    { kind: "action", words: "Looked at it.", ...more });
  return { r, S, C, state, answer };
}

