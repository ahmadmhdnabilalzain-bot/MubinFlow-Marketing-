// `media_make`: the generation specialist makes an asset of a signed
// generation plan; the quality reviewer judges an attempt. The paid
// request rule runs first, before any request is made; every attempt
// is kept; the viewer looks at the file before it can be called usable.
import {
  MARKETING_MAKE_CALLERS, MARKETING_MAKE_WEB_ARTIFACTS, MarketingFileRef,
  marketingTaskPiece,
  type MarketingGenerationAsset, type MarketingMediaMakeInput,
} from "@payroll/contract";
import {
  marketingGenerationAllows, type MarketingGenerationPlanView,
} from "@payroll/engine/marketing";
import {
  adapterRatios, checkAsset,
} from "../../../../../tools/check-picture-plan.mjs";
import type { MarketingMediaRequest } from "../ports";
import { marketingAuditMove } from "./toolhost-moves";
import {
  marketingMakeRoute, marketingPictureRoute, type MakeRoute,
} from "./make-routes";
import {
  marketingMakeProfile, marketingMakeSeed, marketingMakeSheet, settingOf,
} from "./make-sheet";
import {
  marketingAttemptByKey, marketingAttemptKey, type MakeAttempt,
} from "./make-attempts";
import { marketingToolFilm } from "./toolhost-make-film";
import { marketingToolJudge } from "./toolhost-make-judge";
import {
  marketingAttemptAnswered, marketingAttemptOwes, marketingAttemptTalkTask,
} from "./talks-n";
import {
  firstShotGate, proposeCause, recordShot, secondAttemptGate, settleShot,
  specOf,
} from "./first-shot-make";
import {
  historyOf, loadPlan, lookAt, madeAnswer, makeKit,
} from "./toolhost-make-view";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

type Input = MarketingMediaMakeInput;
type Rows = MakeAttempt[];

async function door(env: MarketingToolEnv, i: Input):
  Promise<MarketingToolAnswer | null> {
  const { run } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  const who: readonly string[] = MARKETING_MAKE_CALLERS[i.act];
  const web: readonly string[] = MARKETING_MAKE_WEB_ARTIFACTS;
  // the maker's task for a refused attempt makes it again
  const talk = i.act === "make"
    && await marketingAttemptTalkTask(env, i);
  const place = run.agent !== "web-developer"
    || (i.act === "make" && (web.includes(run.task.artifact) || talk));
  const mine = who.includes(run.agent) && place
    && run.task.agent === run.agent
    && (i.act === "judge" || ((marketingTaskPiece(run.task) === i.piece || talk)
      && run.step.by === run.agent));
  return mine ? null : marketingToolNo("not-your-task", i.act === "make"
    ? "only the generation specialist, or the web developer in a website "
      + "build, makes, in the task of its piece"
    : "only the quality reviewer judges an attempt");
}

/** `media_make`. */
export async function marketingToolMake(env: MarketingToolEnv,
  i: Input): Promise<MarketingToolAnswer> {
  const early = await door(env, i);
  if (early) return early;
  const plan = await loadPlan(env, i);
  if (!("view" in plan)) return plan;
  if (i.act === "film") return marketingToolFilm(env, i, plan.view);
  // a further attempt answers an open refusal: nothing is paid without
  // the maker's own words to the reviewer
  const owes = i.act === "make" ? await marketingAttemptOwes(env, i) : null;
  if (owes) return marketingToolNo("bad-input", owes);
  return i.act === "judge" ? marketingToolJudge(env, i)
    : make(env, i, plan.view);
}

const FILM_ELSEWHERE = "a film is made in the film flow, with its "
  + "prepared list (cast, places, shot list, judged test take), not here; "
  + "then file it with act film";

async function make(env: MarketingToolEnv, i: Input,
  view: MarketingGenerationPlanView): Promise<MarketingToolAnswer> {
  const { attempts, routes } = makeKit(env);
  const old = await marketingAttemptByKey(attempts, env.run.task,
    env.run.client, i.piece, i.key!);
  const rows = await attempts.list(env.run.client, i.piece);
  if (old) {
    return old.piece === i.piece && old.asset === i.asset
      ? madeAnswer(old, rows, [], true)
      : marketingToolNo("key-used", "the key made another call");
  }
  const asset = view.assets.find((a) => a.id === i.asset);
  if (!asset) {
    return marketingToolNo("plan-refused", "not-in-plan: the plan has "
      + "no such asset");
  }
  // one road for films: the film flow checks the prepared list first
  if (asset.kind.startsWith("film-")) {
    return marketingToolNo("plan-refused", FILM_ELSEWHERE);
  }
  const need = settingOf(asset, "need") ?? "any";
  const row = marketingMakeRoute(routes, asset.kind, need);
  if (!row) {
    return marketingToolNo("not-connected", `no route is set for a `
      + `${asset.kind}`, "unavailable");
  }
  const route = asset.kind === "picture"
    ? marketingPictureRoute(row, asset.model, need, asset.why) : row;
  if (typeof route === "string") {
    return marketingToolNo("plan-refused", route);
  }
  const bad = siteCheck(asset, i);
  if (bad) return bad;
  return afterRoute({ env, i, view, asset, route, rows });
}

/** LEDGER 4jy: a website picture's plan passes the picture plan check
 * (tools/check-picture-plan.mjs) before any model is called. */
function siteCheck(asset: MarketingGenerationAsset, i: Input):
  MarketingToolAnswer | null {
  if (settingOf(asset, "need") !== "site-imagery") return null;
  const found = checkAsset({ model: asset.model,
    size: settingOf(asset, "size"), prompt: i.promptData ?? asset.promptData },
  adapterRatios());
  return found.length === 0 ? null : marketingToolNo("plan-refused",
    "picture-plan-check: " + found.map((f) => f.why).join("; "));
}

type Ctx = { env: MarketingToolEnv; i: Input;
  view: MarketingGenerationPlanView; asset: MarketingGenerationAsset;
  route: MakeRoute; rows: Rows };

/** The rule of the paid request, with the estimate it is given. */
function rule(c: Ctx, estimate: number): MarketingToolAnswer | null {
  const got = marketingGenerationAllows({ request: { piece: c.i.piece,
    stepId: c.asset.id, model: c.route.model }, plan: c.view, estimate,
  history: historyOf(c.rows) });
  return got.ok ? null : marketingToolNo("plan-refused",
    `${got.code}: ${got.message}`);
}

function redoCheck(c: Ctx): { replaces?: number; why?: string }
  | MarketingToolAnswer {
  const mine = c.rows.filter((a) => a.asset === c.asset.id);
  const { redo } = c.i;
  if (mine.length === 0) {
    return redo ? marketingToolNo("redo-refused", "nothing was made "
      + "yet: there is nothing to replace") : {};
  }
  const was = redo && mine.find((a) => a.attempt === redo.replaces);
  if (!redo || !was) {
    return marketingToolNo("redo-refused", "a further attempt names the "
      + "attempt it replaces, and why");
  }
  const open = was.state === "rejected" || was.state === "failed-charged"
    || (was.state === "made" && was.looked !== "usable");
  if (!open) return marketingToolNo("redo-refused",
    `attempt ${was.attempt} stands: `
      + "the reviewer has not refused it and it is not unusable");
  const bad = secondAttemptGate(redo);
  return bad ?? { replaces: redo.replaces, why: redo.why };
}

async function afterRoute(c: Ctx): Promise<MarketingToolAnswer> {
  const early = rule(c, 0);
  if (early) return early;
  const redo = redoCheck(c);
  if ("ok" in redo) return redo as MarketingToolAnswer;
  const sheet = await sheetOf(c, redo.replaces !== undefined);
  if ("ok" in sheet) return sheet as MarketingToolAnswer;
  return ask(c, redo, sheet, early);
}

type Sheet = { ref: string; prompt: string; seed: number;
  refs: string[] };

async function sheetOf(c: Ctx, isRedo: boolean):
  Promise<Sheet | MarketingToolAnswer> {
  const { env, i, asset, route } = c;
  const prompt = i.promptData ?? asset.promptData;
  const refs = i.references ?? asset.references;
  const same = prompt === asset.promptData
    && JSON.stringify(refs) === JSON.stringify(asset.references);
  if (!isRedo && !same) {
    return marketingToolNo("plan-refused", "the prompt and references are "
      + "the plan's own: a redo may change them, a first attempt may not");
  }
  const files = refs.map((r) => ({ file: r }));
  if (!files.every((f) => MarketingFileRef.safeParse(f.file).success)) {
    return marketingToolNo("plan-refused", "a reference is not a stored "
      + "file of the client");
  }
  const first = c.rows.filter((a) => asset.after.includes(a.asset)
    && a.state === "accepted" && a.file).map((a) => ({ file: a.file!,
    role: "first-frame" }));
  const seed = marketingMakeSeed(asset, i.key!);
  const put = await env.ports.files.put(env.run.client,
    { purpose: "request-sheet", extension: "json", bytes:
      new TextEncoder().encode(JSON.stringify(marketingMakeSheet(asset,
        route, prompt, [...files, ...first], seed))) });
  return put.ok ? { ref: put.ref, prompt, seed, refs }
    : marketingToolNo("store-failed", put.message);
}

async function ask(c: Ctx, redo: { replaces?: number; why?: string },
  sheet: Sheet, early: MarketingToolAnswer | null):
  Promise<MarketingToolAnswer> {
  const { env, i, asset, route } = c;
  const req: MarketingMediaRequest = { piece: i.piece, step: "generate",
    stepId: asset.id, component: asset.kind, kind: route.makes,
    provider: route.provider, model: route.model,
    requestSheet: sheet.ref, asked: marketingMakeProfile(asset, route) };
  const e = await env.ports.media.estimate(env.run.client, req);
  if (!e.ok) return refusedBy(c, e.code, e.message);
  const stop = early ?? rule(c, e.estimate);
  if (stop) return stop;
  const spec = specOf(env, { piece: i.piece, asset, provider:
    route.provider, model: route.model, prompt: sheet.prompt,
  refs: sheet.refs });
  const shut = await firstShotGate(env, spec)
    ?? (i.redo ? await proposeCause(env, i.piece, asset.id, i.redo)
      : null);
  return shut ?? spend(c, req, redo, sheet, e.estimate);
}

function refusedBy(c: Ctx, code: string, message: string):
  MarketingToolAnswer {
  return code === "not-connected" ? marketingToolNo("not-connected",
    `the adapter "${c.route.provider}" is not connected: `
    + `${message}`, "unavailable")
    : marketingToolNo("make-refused", `the adapter says: `
      + `${message}`);
}

async function spend(c: Ctx, req: MarketingMediaRequest,
  redo: { replaces?: number; why?: string }, sheet: Sheet,
  estimate: number): Promise<MarketingToolAnswer> {
  const { env, i, asset, route } = c;
  const { attempts } = makeKit(env);
  const at = await env.ports.clock.now();
  if (!at.ok) return marketingToolNo("facts-unreadable", "no clock");
  const row: MakeAttempt = { client: env.run.client, piece: i.piece,
    asset: asset.id, kind: route.makes,
    attempt: c.rows.filter((a) => a.asset === asset.id)
      .length + 1, key: marketingAttemptKey(env.run.task, i.key!),
    provider: route.provider,
    model: route.model, prompt: sheet.prompt, seed: sheet.seed, estimate,
    cost: 0, state: "pending", ...redo, at: at.instant,
    by: env.run.agent };
  const got = await attempts.claim(row);
  if (!got.ok) return marketingToolNo("store-failed", got.message);
  if (!got.claimed) return madeAnswer(got.attempt, c.rows, [], true);
  return generate(c, req, row);
}

async function generate(c: Ctx, req: MarketingMediaRequest,
  row: MakeAttempt): Promise<MarketingToolAnswer> {
  const { env } = c;
  const { attempts } = makeKit(env);
  let r;
  try { r = await env.ports.media.generate(env.run.client, req); } catch {
    return lost(c, row);
  }
  if (!r.ok) {
    const paid = (r as { charged?: { cost?: number } }).charged?.cost;
    const next: MakeAttempt = paid ? { ...row, state: "failed-charged",
      cost: paid } : { ...row, state: "failed" };
    await attempts.update(next);
    if (paid) await shot(c, row, paid, "waste", "provider-fault");
    return refusedBy(c, r.code, r.message);
  }
  return looked(c, { ...row, state: "made", file: r.result,
    cost: r.actualCost });
}

/** A call that threw may still have reached the provider: the attempt
 * is kept at its estimate, so another needs a redo that says why. */
async function lost(c: Ctx, row: MakeAttempt):
  Promise<MarketingToolAnswer> {
  const note = "may have been charged: the call did not answer";
  await makeKit(c.env).attempts.update({ ...row, state: "failed-charged",
    cost: row.estimate, note });
  await shot(c, row, row.estimate, "waste", "provider-fault");
  return marketingToolNo("internal", "the adapter failed and may have "
    + "been charged; the attempt is kept. Another is a redo that names "
    + "it and says why", "unavailable");
}

/** Writes a paid attempt to the waste log and settles it. */
async function shot(c: Ctx, row: MakeAttempt, cost: number,
  outcome: "pending" | "used" | "waste",
  cause?: import("@payroll/contract").MarketingWasteCause) {
  const spec = specOf(c.env, { piece: c.i.piece, asset: c.asset,
    provider: row.provider, model: row.model, prompt: row.prompt,
    refs: [] });
  await recordShot(c.env, spec, row.attempt, row.estimate, row.at, c.i.redo
    ? { ...c.i.redo } : undefined);
  if (outcome !== "pending") {
    await settleShot(c.env, c.i.piece, c.asset.id, row.attempt, cost, outcome,
      cause);
  }
}

async function looked(c: Ctx, row: MakeAttempt):
  Promise<MarketingToolAnswer> {
  const { env } = c;
  const { attempts } = makeKit(env);
  const look = await lookAt(env, row.file!, c.asset.kind);
  await shot(c, row, row.cost, look.looked === "usable" ? "pending" : "waste",
    "output-fault");
  const done: MakeAttempt = { ...row, looked: look.looked };
  await attempts.update(done);
  // unread: the words stay on the attempt until the talk reads again
  if (!await marketingAttemptAnswered(env, done, c.i.words, c.rows)
    && c.i.words) {
    await attempts.update({ ...done, said: c.i.words });
  }
  const a = await marketingAuditMove(env.ports, env.run.client,
    env.run.agent, ["make", row.key]);
  if (!a.ok) return marketingToolNo("store-failed", a.message);
  const rows = await attempts.list(env.run.client, c.i.piece);
  return madeAnswer(done, rows, look.found, false);
}
