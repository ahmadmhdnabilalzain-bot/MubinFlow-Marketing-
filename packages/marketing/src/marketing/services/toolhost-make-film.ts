// `media_make`, act film: a film the film flow made is filed against a
// film asset of a signed plan, so the reviewer can judge it and
// `film_finish` can count it. The host reads the film and the flow's own
// journal record; the agent hands in neither. A film with no record, or
// whose bytes are not the ones recorded, is refused.
import { createHash } from "node:crypto";
import type { MarketingMediaMakeInput } from "@payroll/contract";
import {
  marketingGenerationAllows, type MarketingGenerationPlanView,
} from "@payroll/engine/marketing";
import { z } from "zod";
import {
  marketingAttemptByKey, marketingAttemptKey, type MakeAttempt,
} from "./make-attempts";
import { marketingAuditMove } from "./toolhost-moves";
import {
  historyOf, lookAt, madeAnswer, makeKit,
} from "./toolhost-make-view";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

const Hash = z.string().regex(/^[a-f0-9]{64}$/);
/** What is read of the flow's made-content record. */
const Journal = z.object({ record: z.literal("made-content"),
  made: z.literal(true), component: z.literal("generated-film"),
  piece: z.string(), provider: z.string().min(1).max(40),
  model: z.string().min(1).max(80), requestSheetHash: Hash,
  resultHash: Hash, cost: z.number().int().min(0),
  seed: z.number().int().min(0).optional() });

type Film = { row: MakeAttempt; bytes: Uint8Array };

export async function marketingToolFilm(env: MarketingToolEnv,
  i: MarketingMediaMakeInput, view: MarketingGenerationPlanView):
  Promise<MarketingToolAnswer> {
  const { attempts } = makeKit(env);
  const rows = await attempts.list(env.run.client, i.piece);
  const old = await marketingAttemptByKey(attempts, env.run.task,
    env.run.client, i.piece, i.key!);
  if (old) {
    return old.asset === i.asset ? madeAnswer(old, rows, [], true)
      : marketingToolNo("key-used", "the key made another call");
  }
  const film = await readFilm(env, i, view, rows);
  return "ok" in film ? film : file(env, i, film);
}

async function readFilm(env: MarketingToolEnv, i: MarketingMediaMakeInput,
  view: MarketingGenerationPlanView, rows: MakeAttempt[]):
  Promise<Film | MarketingToolAnswer> {
  const asset = view.assets.find((a) => a.id === i.asset);
  if (!asset?.kind.startsWith("film-")) {
    return marketingToolNo("plan-refused", "not-in-plan: the plan has "
      + "no such film");
  }
  const read = env.opts.make?.film;
  if (!read) {
    return marketingToolNo("not-connected", "the film flow's journal is "
      + "not connected", "unavailable");
  }
  const got = await read(env.run.client, i.piece, asset.id);
  const journal = Journal.safeParse(got?.record);
  if (!got || !journal.success || journal.data.piece !== asset.id) {
    return marketingToolNo("plan-refused", "no-journal: the film flow "
      + "holds no record of this film");
  }
  const j = journal.data;
  if (createHash("sha256").update(got.bytes).digest("hex")
    !== j.resultHash) {
    return marketingToolNo("plan-refused", "other-file: the film is not "
      + "the one the flow recorded");
  }
  const mine = rows.filter((a) => a.asset === asset.id);
  const prompt = `film flow: request ${j.requestSheetHash}, `
    + `file ${j.resultHash}`;
  if (mine.some((a) => a.state === "made" || a.state === "accepted"
    || a.prompt === prompt)) {
    return marketingToolNo("redo-refused", "this film is filed already, "
      + "or an attempt still stands");
  }
  const allowed = marketingGenerationAllows({ request: { piece: i.piece,
    stepId: asset.id, model: asset.model }, plan: view, estimate: j.cost,
  history: historyOf(rows) });
  if (!allowed.ok) {
    return marketingToolNo("plan-refused",
      `${allowed.code}: ${allowed.message}`);
  }
  const at = await env.ports.clock.now();
  if (!at.ok) return marketingToolNo("facts-unreadable", "no clock");
  const last = mine.at(-1);
  return { bytes: got.bytes, row: { client: env.run.client,
    piece: i.piece, asset: asset.id, attempt: mine.length + 1,
    kind: "video", key: marketingAttemptKey(env.run.task, i.key!),
    provider: j.provider, model: j.model,
    prompt, seed: j.seed ?? 0, estimate: j.cost, cost: j.cost,
    state: "pending", at: at.instant, ...(last ? { replaces: last.attempt,
      why: "a new film from the flow" } : {}) } };
}

async function file(env: MarketingToolEnv, i: MarketingMediaMakeInput,
  { row, bytes }: Film): Promise<MarketingToolAnswer> {
  const { attempts } = makeKit(env);
  const put = await env.ports.files.put(env.run.client,
    { purpose: "other", extension: "mp4", bytes });
  if (!put.ok) return marketingToolNo("store-failed", put.message);
  const got = await attempts.claim(row);
  if (!got.ok) return marketingToolNo("store-failed", got.message);
  if (!got.claimed) return madeAnswer(got.attempt, [], [], true);
  const look = await lookAt(env, put.ref, "film-from-words");
  const done: MakeAttempt = { ...row, state: "made", file: put.ref,
    looked: look.looked };
  const w = await attempts.update(done);
  if (!w.ok) return marketingToolNo("store-failed", w.message);
  const a = await marketingAuditMove(env.ports, env.run.client,
    env.run.agent, ["film", i.asset, row.key]);
  if (!a.ok) return marketingToolNo("store-failed", a.message);
  const rows = await attempts.list(env.run.client, i.piece);
  return madeAnswer(done, rows, look.found, false);
}
