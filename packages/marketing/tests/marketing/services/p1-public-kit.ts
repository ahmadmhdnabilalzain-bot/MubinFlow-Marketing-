// The proof's rig: a client, the tool host over a scripted source with
// two made-up accounts, one rich and one that hides likes.
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  marketingFlagger, marketingScriptedClassifier, marketingScriptedPublic,
  marketingTaskId, marketingTodoOf,
  type MarketingScriptedPublic,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";

export { CLIENT };
export const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };

const base = { platform: "instagram" as const, followers: 12000,
  following: 300, postCount: 450, verified: true, notRead: [] };
const day = (d: number) => `2026-11-${String(d).padStart(2, "0")}`;
const post = (handle: string, n: number, extra: object = {}) => ({
  platform: "instagram" as const, handle, id: `p${n}`,
  address: `https://www.instagram.com/p/p${n}/`,
  postedAt: `${day(n)}T10:00:00.000Z`,
  kind: (n % 4 === 0 ? "reel" : "image") as "reel" | "image", ...extra });

/** Six posts with every figure given. */
const richPosts = [2, 4, 6, 8, 10, 12].map((n) => post("rich.cafe", n,
  { likes: 600 + n, comments: 40, views: n % 4 === 0 ? 9000 : undefined }));
/** Six posts whose likes the account hides. */
const hiderPosts = [3, 5, 7, 9, 11, 13].map((n) => post("hider.cafe", n,
  { comments: 12, views: 5000 }));

export const SCRIPT: MarketingScriptedPublic[] = [
  { account: { ...base, handle: "rich.cafe",
    address: "https://www.instagram.com/rich.cafe/",
    nameData: "Rich Cafe" }, posts: richPosts },
  { account: { ...base, handle: "hider.cafe", followers: 8000,
    address: "https://www.instagram.com/hider.cafe/",
    notRead: [{ what: "following", why: "the account hides it" }] },
  posts: hiderPosts, postsNotRead: [{ what: "likes",
    why: "the account hides like counts" }] },
];
// A figure the source did not give is absent, not nought.
delete (SCRIPT[1]!.account as { following?: number }).following;

export async function publicRig(script = SCRIPT) {
  const r = await m2aRig();
  const source = marketingScriptedPublic(r.ports.clock, script);
  const ports = { ...r.ports, publicFigures: source.port };
  const flagger = marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(ports, flagger, {});
  async function run(agent = "marketing-analyst", key = "k1") {
    const step = { kind: "start", artifact: "client-brief", version: 1,
      period: PERIOD, by: agent, key } as MarketingStep;
    const now = await ports.clock.now();
    const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
      agent: agent as never, artifact: "client-brief" as never,
      step: "start", version: 1, key, todo: marketingTodoOf(step),
      builtFrom: [], period: PERIOD, state: "running" as const,
      createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
    await ports.store.create(CLIENT, "task", task);
    return { host: tools.forRun({ client: CLIENT, agent: agent as never,
      task, step }), task };
  }
  return { ...r, ports, run, source };
}
export type PublicRig = Awaited<ReturnType<typeof publicRig>>;

export const read = (what: string, handle: string, more: object = {}) =>
  ({ client: CLIENT, platform: "instagram", handle, what, ...more });
