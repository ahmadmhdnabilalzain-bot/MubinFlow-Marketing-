// The one generation loop (LEDGER 4ty): `generate(job, ports)`.
//   1 pool    the job's service segments (LEDGER 4tt-4tx)
//   2 draft   Sonnet writes; media: Sonnet writes the sheet (no vendor
//             call)
//   3 review  Opus reviews against the segments above: adjustments
//   4 adjust  Sonnet applies every one (applied, or refused + reason)
//   5 final   made from the adjusted draft or sheet; media are made
//             once, judged, and again only for a named fault
// While org/gen-loop.json holds the review (4ts) steps 1-2 run and the
// record says "review held (4ts)"; nothing becomes final. Every call
// goes through `ports.model`, which the call sites wire to the usage
// gateway, so the Opus review shares the run budget with every seat.
import path from 'node:path';
import { atHome } from './talk-home.mjs';
import { withUsage } from "./usage.mjs";
import { promptOf } from './preview-prompt.mjs';
import { withActions } from "./actions.mjs";
import { readAnswer } from "./gen-loop-answer.mjs";
import { handing } from "./handed-files.mjs";
import { fitPlan } from "./gen-loop-plan.mjs";
import { current } from "./pre-make.mjs";
import { guidelinesOf } from "./plan-guidelines.mjs";
import { isWeb, jobCraft } from "./craft-handover.mjs";
import { isOpus, isSonnet, kindInfo, loopConfig, LoopRefusal, loopModels,
  reviewHeld } from "./gen-loop-config.mjs";
import { openPool } from "./gen-loop-pool.mjs";
import { PieceBlocked, readsRules, ruleStep } from "./gen-loop-rules.mjs";
import { makeJudged, MOST_MAKES, sheetTask } from "./gen-loop-make.mjs";
import { reviewTalk, TALK_FORM } from "./gen-loop-talk.mjs";
import { alone, partOf, rowsFor } from "./gen-loop-part.mjs";
import { worded } from "./talks.mjs";
import { unsettled, stillHolds }
  from './talk-state.mjs';
import { earlierMade } from './made-talk.mjs';
import { claimGeneration } from "./generation-lift.mjs";
import { FOLLOWED, fixedWords, followedOf, recordPlan, sendable, unsendable }
  from "./loop-record.mjs";
import { assertDeliverable, assetRecordOf, parseAdjust, parseReview, sha,
  STEPS } from "./gen-loop-record.mjs";

export { assertDeliverable, assetRecordOf, LoopRefusal, PieceBlocked };
export const HELD_NOTE = "review held (4ts)";

const carried = (segs) => segs.map((s) => `## segment ${s.id}\n${s.text}`)
  .join("\n\n");
const FORM = {
  draft: "Write the draft for the job below, carrying every rule of the "
    + "segments.",
  review: "Review against the segments above. Answer one JSON object: "
    + '{"adjustments":[{"what","where","rule"}],"checked":[{"segment",'
    + '"reason"}]}. An empty list needs a reason per segment.',
  adjust: "Apply every adjustment. Answer one JSON object: "
    + '{"outcomes":[{"index","status":"applied|refused","reason"}],'
    + '"text":"the adjusted draft"}.',
  ...TALK_FORM,
};
const MAKER_STEPS = ["draft", "adjust", "ack"];
/** Words as they came: all a free text is held to. */
const whole = (text) => text;

/** Our own fault, never a seat's silence. */
const wrongModel = (why) => Object.assign(new LoopRefusal(why),
  { ours: true });

async function ask(ctx, step, model, task, files = [], read = whole) {
  // the segments ride in the message, not the system argument: the
  // command line's argument limit is already near the door's size
  const seg = carried(ctx.pool.segments);
  const system = step === "review" && ctx.media ? FORM[step] + FOLLOWED
    : FORM[step];
  const want = MAKER_STEPS.includes(step) ? isSonnet : isOpus;
  if (!want(model)) throw wrongModel(`${step} runs on ${model}`);
  // the job's actions reach the door whichever seam the site wired
  const unseen = () => { ctx.record.unseenFiles = true; };
  const own = [...(ctx.job.files ?? []), ...(ctx.job.seen ?? []), ...files];
  const a = await withActions({ actions: ctx.job.actions,
    kind: ctx.job.kind, model: ctx.job.model }, () => handing(own, unseen,
    () => ctx.ports.model({
    ...(step === "draft" || step === "adjust"
      ? { work: step } : { channel: "loop-review" }),
    step, model, system, carried: seg,
    task: `${seg}\n\n--- job ---\n${task}`, files,
    segments: ctx.pool.segments, job: ctx.job, read })));
  if (!want(a.model ?? model)) {
    throw wrongModel(`${step} was served by ${a.model}`);
  }
  // a render made from this text names this call as its plan (4tz)
  // (a review writes no prompt: the draft's call stays the plan)
  if (step === "draft" || step === "adjust") ctx.planId = a.callId;
  if (step === "draft") ctx.prompt.writer = a.callId;
  if (step === "review") {
    ctx.prompt.review = a.callId;
    ctx.prompt.followed = followedOf(a.text);
  }
  ctx.record.calls.push({ step, model: a.model ?? model,
    segments: ctx.pool.segments.map((s) => s.sha) });
  return a.text;
}

/** The job with the craft pages of this work before it (4zi). */
const handed = (ctx, verb, task) => {
  const craft = jobCraft(ctx.job, verb);
  return craft ? `${craft.text}\n\n${task}` : task;
};

/** The job as every step reads it: its task and its fixed words. */
const jobWords = (ctx) => `${ctx.job.task}${fixedWords(ctx.job.fixed)}`;

const mark = (r, name, status) => r.steps.push({ name, status });

const refuse = () => {
  throw new LoopRefusal("the answer is not what the step asked for");
};

/** A prompt held to the pre-make rules before it is rendered. */
const fitted = (ctx, text, files) => fitPlan(ctx.job, text, files,
  (task) => ask(ctx, "draft", ctx.models.draft, task));

/** Step 2. Media: the written sheet only; nothing is made yet. */
async function draftStep(ctx, media) {
  // every maker of media is handed the craft of that work (4zi); the
  // web design bans go to web work only. The plan lists the gate's
  // files either way (4tn)
  const g = media ? guidelinesOf(ctx.job.premakeConfig ?? current())
    : { files: [], text: "" };
  const bans = isWeb(ctx.job) ? g.text : "";
  const job = jobWords(ctx);
  const task = bans ? `${bans}\n\n--- job ---\n${job}` : job;
  // `job.read`: the caller's own reading of the answer it will get
  const first = await readAnswer((t, read) => ask(ctx, "draft",
    ctx.models.draft, t, ctx.job.seen ?? ctx.job.files ?? [], read),
  handed(ctx, "write", task),
  (text) => (ctx.job.read?.(text) === false ? refuse() : text));
  mark(ctx.record, "pool", "done");
  mark(ctx.record, "draft", "done");
  return { text: media ? await fitted(ctx, first, g.files) : first };
}

const judged = (ctx, task, files) => readAnswer((t, read) => ask(ctx,
  "review", ctx.models.review, t, files, read), task, (text) =>
  parseReview(text, ctx.pool.segments));

/** The first judging of a made thing: one ask, then the clock's
 * (first-judging.mjs). No repair is asked in the same run. */
const judgedOnce = async (ctx, task, files) => {
  const review = parseReview(await ask(ctx, "review", ctx.models.review,
    task, files), ctx.pool.segments);
  // marks alone are no words: nothing passes or fails on them
  const said = review.adjustments.length
    ? review.adjustments.map((a) => a.what)
    : ctx.pool.segments.map((s) => review.checked
      .find((c) => c.segment === s.id).reason);
  if (!said.every(worded)) throw new LoopRefusal("the review says no word");
  return review;
};

async function reviewStep(ctx, draft, media) {
  const task = handed(ctx, "judge", `${jobWords(ctx)}\n\n--- draft ---\n${
    draft.text}`);
  // the reviewer sees what the job brings, or, for text that is a page,
  // the page shot by the port (fix-seat-sees); a made thing is judged
  // after it is made (gen-loop-make.mjs)
  const files = ctx.job.files
    ?? (ctx.ports.look && !media ? await ctx.ports.look({ text: draft.text,
      job: ctx.job }) : []);
  if (!media && ctx.job.visual && files.length === 0) {
    throw new LoopRefusal("the review of a visual job carries no picture");
  }
  const review = await judged(ctx, task, files);
  mark(ctx.record, "review", "done");
  return review;
}

/** Sonnet applies every adjustment: { text, rows }. */
async function applied(ctx, draft, adjustments) {
  const list = JSON.stringify(adjustments);
  const task = `${jobWords(ctx)}\n\n--- draft ---\n${draft}`
    + `\n\n--- adjustments ---\n${list}`;
  const a = await readAnswer((t, read) => ask(ctx, "adjust",
    ctx.models.draft, t, [], read), handed(ctx, "write", task), (text) => {
    const got = parseAdjust(text, adjustments.length);
    if (ctx.media) sendable(ctx.job, got.text);
    if (ctx.job.read?.(got.text) === false) refuse();
    return got;
  });
  return { text: a.text, rows: adjustments.map((x, i) => ({ ...x,
    ...a.rows[i] })) };
}

async function adjustStep(ctx, draft, review) {
  // a draft that may not be sent is mended like any finding (5bq)
  const why = ctx.media ? unsendable(ctx.job, draft.text) : [];
  review.adjustments.push(...why.map((what) => ({ what,
    where: "the prompt", rule: "5bq" })));
  if (review.adjustments.length === 0) {
    mark(ctx.record, "adjust", "none-needed");
    return draft.text;
  }
  const a = await applied(ctx, draft.text, review.adjustments);
  ctx.record.adjustments = a.rows;
  return talked(ctx, review, a.text);
}

/** The review talk, filed with all it needs at every turn. */
async function talked(ctx, review, first) {
  const save = (text) => {
    ctx.saved = true;
    ctx.part?.save({ record: ctx.record, review, text, prompt: ctx.prompt,
      planId: ctx.planId, extra: ctx.ports.keep?.() });
  };
  const text = await reviewTalk(ctx, review, first,
    { ask, applied, handed, save });
  mark(ctx.record, "adjust", "done");
  return text;
}

/** Who rendered: the model and the route the render port names. */
function noteRender(record, r) {
  if (r?.model) record.render = { model: r.model, route: r.route };
}

/** What gen-loop-make.mjs asks of the loop for one made thing. */
const makeSteps = (ctx, save) => ({
  fit: (text) => fitted(ctx, text,
    guidelinesOf(ctx.job.premakeConfig ?? current()).files),
  render: async (answer) => {
    // the bare words, so a road that strips a fence sends what is filed
    const plan = promptOf(answer);
    sendable(ctx.job, plan);
    recordPlan(ctx, plan);
    const r = await ctx.ports.render({ plan, stage: "final",
      job: ctx.job, planId: ctx.planId });
    noteRender(ctx.record, r);
    return r;
  },
  judge: (task, files) => judgedOnce(ctx, handed(ctx, "judge", task),
    files),
  mend: (plan, faults) => applied(ctx, plan, faults),
  sheet: (plan, made) => handed(ctx, "judge", sheetTask(ctx, plan, made)),
  seats: { say: (seat, step, task, files) => withUsage({ role: seat,
    step: `loop-talk-${step}` }, () => ask(ctx, step, step === "ack"
    ? ctx.models.draft : ctx.models.review, task, files)), save },
});

/** The make talk is taken up from the sheet as it was made. */
const makeSave = (ctx, text) => () => ctx.part?.save({ record: ctx.record,
  stage: "make", text, prompt: ctx.prompt, planId: ctx.planId,
  extra: ctx.ports.keep?.() });

async function finalStep(ctx, adjusted, media) {
  const save = makeSave(ctx, adjusted);
  const content = media ? (await makeJudged(ctx, adjusted,
    makeSteps(ctx, save))).content : adjusted;
  mark(ctx.record, "final", "done");
  ctx.record.finalHash = sha(content);
  ctx.record.status = "final";
  return content;
}

/** Runs the five steps of one job. `job`: { id, kind, service,
 * segments, task, madeBy?, inputs?, premakeConfig? }. `ports`:
 * { model(call), render?(call), pool?(job), config?, folder?, part?, keep?(),
 * restore?(x) } (what a port gets back when a talk is taken up). Returns
 * { content, record }; `content` is null while the review is held
 * (the draft is then in `draft`, never final). */
export const generate = (job, ports) => alone(ports.part
  ?? partOf(job, ports.folder), () => generateOnce(job, ports));

async function generateOnce(job, ports) {
  const cfg = ports.config ?? loopConfig();
  const models = loopModels(cfg);
  const { media } = kindInfo(cfg, job.kind);
  const pool = (ports.pool ?? ((j) => openPool(j, undefined, cfg)))(job);
  const record = { version: 2, job: job.id, kind: job.kind,
    service: pool.services.join(","), pool: { segments:
      pool.segments.map((s) => ({ id: s.id, sha: s.sha })) },
    draftModel: models.draft,
    reviewModel: models.review, steps: [], calls: [], adjustments: [],
    status: "open" };
  const part = ports.part ?? partOf(job, ports.folder);
  // the record starts from the talks the job's folder keeps
  record.talks = part?.had?.record.talks ?? [];
  // only a test's config may run a talk that a stop would lose
  if (!part && !cfg.unfiled) {
    throw new LoopRefusal(`job ${job.id}: no job folder to file its talk `
      + 'in (give ports.folder, { dir } or { job, root }): nothing is '
      + 'called');
  }
  const ctx = { job, cfg, ports, models, pool, record, media, prompt: {},
    part };
  // what the part's file name does not carry of the work
  ctx.of = sha(JSON.stringify([job.kind, job.inputs ?? null, record.pool,
    models]));
  // the door files where the loop's other rows lie, under the same job;
  // with no folder (a test's unfiled config) that is the record itself
  const rows = rowsFor(ctx);
  atHome(record.talks, rows.dir
    ? { file: path.join(rows.dir, 'held.json'), job: rows.order }
    : { on: record, job: rows.order });
  if (ctx.part?.had) return resumed(ctx, ctx.part.had);
  // the same work, finished before, is taken up: nothing is paid again
  const was = part?.finished?.(ctx.of);
  if (was) {
    ports.restore?.(was.extra);
    return assertDeliverable({ content: was.content,
      record: was.record });
  }
  const draft = await draftStep(ctx, media);
  // the owner's one-use lift for this very step (4yv), else held
  const lift = reviewHeld(cfg)
    ? claimGeneration(cfg, job, ports.root) : null;
  if (lift) record.ownerLift = lift;
  if (reviewHeld(cfg) && !lift) {
    record.status = "review-held";
    record.note = HELD_NOTE;
    for (const n of STEPS.slice(2)) mark(record, n, "held");
    return { content: null, draft: draft.text, record };
  }
  const review = await reviewStep(ctx, draft, media);
  return ended(ctx, await adjustStep(ctx, draft, review));
}

/** A run that died in the talk, taken up from its last turn. */
async function resumed(ctx, had) {
  Object.assign(ctx.record, had.record);
  ctx.saved = true;
  Object.assign(ctx, { prompt: had.prompt, planId: had.planId });
  ctx.ports.restore?.(had.extra);
  if (had.stage === "make") {
    await heldMake(ctx, had.text);
    return closed(ctx, had.text);
  }
  if (had.stage === "rules") return ended(ctx, had.text);
  return ended(ctx, await talked(ctx, had.review, had.text));
}

async function ended(ctx, talkedText) {
  // filed before the rule read: a run held there drafts nothing again
  if (!ctx.saved) {
    ctx.part?.save({ record: ctx.record, stage: "rules", text: talkedText,
      prompt: ctx.prompt, planId: ctx.planId, extra: ctx.ports.keep?.() });
  }
  const adjusted = readsRules(ctx.cfg, ctx.ports)
    ? await ruleStep(ctx, talkedText, applied) : talkedText;
  return closed(ctx, adjusted);
}

/** The make talk on file: asked what it lacks; held, its row is filed. */
const heldMake = (ctx, text) => earlierMade(ctx,
  makeSteps(ctx, makeSave(ctx, text)).seats,
  () => (ctx.record.makes?.length ?? 0) < MOST_MAKES);

async function closed(ctx, adjusted) {
  const content = await finalStep(ctx, adjusted, ctx.media);
  // a part with a talk still open is kept: done, it would be made anew
  if (!stillHolds(ctx.record.talks).length) {
    // a file the loop never saw: the work is not handed back as done
    ctx.part?.done(ctx.record.talks, ctx.record.unseenFiles ? {}
      : { of: ctx.of, content, record: ctx.record,
        extra: ctx.ports.keep?.() });
  }
  // the make's own talk, ending held, has its row filed at once
  else await heldMake(ctx, adjusted);
  return assertDeliverable({ content, record: ctx.record });
}
