// Media that makes: `estimate` and `generate` go to the adapter a
// request names; every other call goes to the form this wraps (the
// studio's). A paid call is checked in full first, made once, stored
// through Files and recorded as made. Nothing is bought unless the
// host connected a key through the Secrets port.
import {
  marketingOk, marketingRefuse, type MarketingMedia,
  type MarketingMediaRequest,
} from "@payroll/marketing/marketing";
import { fetchHttp, withTimeout } from "./http";
import { openKey } from "./keys";
import { madeRecord } from "./provenance";
import { prepare } from "./prepare";
import { readReferences } from "./refs";
import { retainAfterDelivery } from "./retain-run";
import { deliveredOf } from "./job-retain";
import { storePictures } from "./store-pictures";
import type { CostBasis, GeneratingMediaOptions } from "./types";

export type {
  Ceilings, CostBasis, GeneratingMediaOptions, Http, HttpRequest,
  HttpResponse, Kind, ModelChoice, ModelSettings, Purpose,
  KeyConfig, KeySlot, ProviderId,
} from "./types";
export type { MadeRecord } from "./provenance";
export type { PriceTable, PriceRow } from "./prices";
export { priceOf } from "./prices";
export { GOOGLE_PRICES } from "./prices-google";
export { OPENAI_PRICES } from "./prices-openai";
export { FAL_PRICES } from "./prices-fal";
export { HIGGSFIELD_PRICES } from "./prices-higgsfield";
export {
  HF_LISTED, HF_MODELS, HF_NOT_SERVED, hfModel,
} from "./hf-catalogue";
export { HF_ROUTES, chooseHiggsfield, chooseShotModels }
  from "./hf-routing";
export type {
  HfJob, HfKind, HfListed, HfModel, HfRouteRow,
} from "./hf-types";
export { ELEVEN_PRICES } from "./prices-eleven";
export type { CallContext } from "./types";
export { ELEVEN_MORE_PRICES } from "./eleven-prices";
export { chooseFormat, readFormat } from "./eleven-formats";
export type { Chosen, Deliverable, Plan } from "./eleven-formats";
export { voiceSettingsBody } from "./eleven-settings";
export type { VoiceSettings } from "./eleven-settings";
export { checkSpeak, speakPart } from "./eleven-speak";
export type { Locator, SpeakArgs, Spoken } from "./eleven-speak";
export { speakLong, splitText } from "./eleven-long";
export type { LongArgs, LongSpeech } from "./eleven-long";
export { joinAudio } from "./eleven-join";
export {
  addRules, createDictionary, locators, ruleBodies,
} from "./eleven-pron";
export type { Dictionary, Rule } from "./eleven-pron";
export { changeVoice, isolateVoice } from "./eleven-convert";
export type { ChangeArgs, Converted, Recording } from "./eleven-convert";
export {
  addDubLanguage, createDub, dubEstimate, fetchDubFile, getDubLanguage,
  pollDub,
} from "./eleven-dub";
export type { DubArgs, DubSource, Target } from "./eleven-dub";
export { fetchHttp } from "./http";
export { SCRIBE_PRICES, GEMINI_STT_PRICES } from "./prices-stt";
export type {
  SttAudio, SttOptions, SttResult, SttWord, Transcript,
} from "./stt-types";
export { scribeTranscribe } from "./stt-scribe";
export { geminiTranscribe } from "./stt-gemini";
export {
  GEMINI_REVIEW_MODEL, GEMINI_REVIEW_PRICES, geminiReview, reviewMime,
} from "./gemini-review";
export type {
  ReviewContext, ReviewFile, ReviewInput, ReviewResult,
} from "./gemini-review";
export { crossCheck } from "./stt-compare";
export { speechToText, speechToTextChecked } from "./stt-run";
export { GEMINI_RELAY_ENV, geminiRelay, viaRelay } from "./relay";
export { Sheet } from "./sheet";
export {
  ContinuitySheet, emptyContinuity, readContinuity,
} from "./continuity";
export type { Identity, Look, Subject } from "./continuity";
export { planFilm } from "./film-plan";
export type {
  PlanOut, PlannedRef, PlannedShot, ShotIn,
} from "./film-plan";
export { splitTakes, takeLimits, toSheet } from "./film-chain";
export type { FilmTake, TakeLimits } from "./film-chain";
export { readScript, idOf } from "./storyboard-script";
export type {
  Beat, Person, SceneDoc, ScriptDoc, ScriptOut, Time,
} from "./storyboard-script";
export { STYLES, styleNames } from "./storyboard-camera";
export type { Angle, Move, Size, Style } from "./storyboard-camera";
export { ANGLES, LENS_OF, MOVES, SIZES } from "./storyboard-camera";
export { cheapestRoute, routeTable } from "./route-table";
export type { RouteChoice, RouteRow } from "./route-table";
export { coverScene } from "./storyboard-shots";
export type { Shot } from "./storyboard-shots";
export {
  ANCHORS, anchorText, buildSheet, lacks, missingAnchors,
} from "./storyboard-bible";
export type { Bible, Supplied, Supply } from "./storyboard-bible";
export { planStoryboard, storyboard } from "./storyboard-plan";
export type {
  Storyboard, StoryOptions, StoryOut,
} from "./storyboard-plan";
export { batchPlan } from "./storyboard-batch";
export type { Batch, BatchOut, Job } from "./storyboard-batch";
export { GROUP_DEFAULTS, groupShots } from "./storyboard-group";
export type { Group, GroupLimits, GroupOut } from "./storyboard-group";
export { runTime, shotCsv, shotTable } from "./storyboard-export";
export { CeilingsInput, readCeilings } from "./ceilings";
export { createFirstShot } from "./first-shot";
export type {
  FirstShotDeps, FirstShotGate, FirstShotUse,
} from "./first-shot";
export { routeGuard, withinCap } from "./route-guard";
export { elevenTools } from "./route-eleven";
export type { DubJob, RecordingRef } from "./route-eleven";
export { RUNPOD_STUDIO_PRICES } from "./prices-runpod-studio";
export { runpodStudio, studioInput } from "./runpod-studio";
export { filmSite, type FilmAsk, type FilmAnswer, type FilmDeps }
  from "./runpod-studio-film";
export { matteTools } from "./route-matte";
export type { MatteRoute } from "./route-matte";
export { cutOut, FILM_LONG_SIDE } from "./matte";
export type { MatteDeps } from "./matte";
export { chooseMatte } from "./matte-policy";
export { matteAvailable, matteLocal } from "./matte-local";
export { RUNPOD_PRICES } from "./matte-prices";
export { estimateRunpod, matteRunpod } from "./matte-runpod";
export type { RunpodDeps, Transfer } from "./matte-runpod";
export type { MatteDone, MatteFail, MatteJob } from "./matte-types";

const sleepReal = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** What `generate` says beyond the port's two fields. */
export type MadeExtras = {
  costBasis: CostBasis; hash: string; provenance: string; mark: string;
};

/** The Media port, making what the studio cannot. */
export function createGeneratingMedia(o: GeneratingMediaOptions):
MarketingMedia {
  const estimate = async (client: string, r: MarketingMediaRequest) => {
    const p = await prepare(o, client, r);
    if (!p.ok) return p;
    if ("render" in p) return o.inner.estimate(client, r);
    const refs = p.sheet.references?.length ?? 0;
    const e = p.adapter.estimate(p.request, p.sheet, refs,
      { delivery: o.filmDelivery ?? "inline", ceilings: o.ceilings ?? {} });
    return e.ok ? marketingOk({ estimate: e.estimate })
      : marketingRefuse(e.code, e.message);
  };
  const generate = async (client: string, r: MarketingMediaRequest) => {
    const p = await prepare(o, client, r);
    if (!p.ok) return p;
    if ("render" in p) return o.inner.generate(client, r);
    return make(o, client, p);
  };
  return { ...o.inner, estimate, generate };
}

type Ready = Extract<Awaited<ReturnType<typeof prepare>>,
  { adapter: unknown }>;

async function make(o: GeneratingMediaOptions, client: string,
  p: Ready) {
  const r = p.request;

  // The Gemini relay holds the key for the Google adapters: none is
  // opened here when it is set.
  const relay = p.adapter.provider === "google" ? o.geminiRelay
    : undefined;
  const k = relay !== undefined ? { ok: true as const, key: "" }
    : await openKey(o.keys, p.adapter.provider);
  if (!k.ok) return marketingRefuse("not-connected" as const, k.message);
  const refs = await readReferences(o.files, client, p.sheet);
  if (!refs.ok) return refs;
  const pass = o.firstShot.consume(client, { provider: p.adapter.provider,
    ...(r.stepId ? { asset: r.stepId } : {}) });
  if (!pass.ok) return marketingRefuse("invalid-input" as const,
    pass.message);
  const timeoutMs = o.timeoutMs ?? 600_000;
  const out = await p.adapter.generate({ client, key: k.key, timeoutMs,
    ...(o.jobGuard ? { join: o.jobGuard.join } : {}),
    http: withTimeout(o.http ?? fetchHttp, timeoutMs),
    ...(relay === undefined ? {} : { relay }),
    filmDelivery: o.filmDelivery ?? "inline", sleep: o.sleep ?? sleepReal,
    ceilings: o.ceilings ?? {},
    ...(o.runpodStudioEndpoint === undefined ? {}
      : { runpodStudioEndpoint: o.runpodStudioEndpoint }),
    ...(o.keepSeconds === undefined ? {} : { keepSeconds: o.keepSeconds }),
    references: refs.references }, r, p.sheet);
  if (!out.ok && out.code === "not-connected") {
    return marketingRefuse("not-connected" as const,
      `${p.adapter.provider} did not accept the key in the secret "${
        o.keys.slots[p.adapter.provider]?.name}"`);
  }
  if (!out.ok) return { ...out };
  return store(o, client, r, p, out.made);
}

async function store(o: GeneratingMediaOptions, client: string,
  r: MarketingMediaRequest, p: Ready, made: import("./types").Made) {
  const lostWords = (layer?: number) => "the provider billed and made "
    + `the file, but ${layer === undefined ? "it" : `layer ${layer}`} `
    + "could not be stored: the file is lost and the money is spent";
  const lost = (layer?: number) => ({ ok: false as const,
    code: "render-refused" as const, message: lostWords(layer),
    charged: { cost: made.cost, costBasis: made.costBasis } });
  const at = await o.clock.now();
  const put = await storePictures(o.files, client, made);
  if (!put.ok) return lost(put.failed);
  if (!at.ok) return lost();
  const first = put.pictures[0]!.ref;
  const retention = made.providerRequestId === undefined ? undefined
    : await retainAfterDelivery(await deliveredOf(o, client, r, p, made,
      first), o.deleters?.[p.adapter.provider], () => at.instant);
  const rec = madeRecord({ request: r, provider: p.adapter.provider, made,
    sheetHash: p.hash, readAt: p.adapter.table.readAt, at: at.instant,
    purpose: p.purpose, chosenBy: p.chosenBy,
    ...(retention ? { retention } : {}) });
  const ev = await o.files.put(client, { purpose: "evidence",
    extension: "json",
    bytes: new TextEncoder().encode(JSON.stringify(rec.record)) });
  if (!ev.ok) return lost();
  const extras: MadeExtras = { costBasis: made.costBasis,
    hash: rec.resultHash, provenance: ev.ref,
    mark: rec.record.mark };
  return marketingOk({ result: first,
    actualCost: made.cost, ...extras,
    ...(put.pictures.length > 1 ? { pictures: put.pictures } : {}) });
}
export * from "./prompt-index";
export { HOOK_TOLERANCE_SECONDS, signHook, verifyHook } from "./hook-verify";
export type { HookHeaders, Verdict } from "./hook-verify";
export { parseHook } from "./hook-parse";
export type { Finished } from "./hook-parse";
export { memoryHookStore, receiveHook, settleOnce } from "./hook-receive";
export type {
  HookConfig, HookReply, HookStore, Settle, Settled,
} from "./hook-receive";
export { classify, retryAfterMs } from "./fault-classify";
export { Breakers } from "./fault-breaker";
export { backoffMs, callOnce, callRead } from "./fault-retry";
export { guardedRead } from "./fault-guard";
export { FAULT_ACTIONS, FAULT_KINDS, faultSchema } from "./fault-types";
export type { Fault, FaultAction, FaultKind } from "./fault-types";
export * from "./lock-types";
export {
  addDraft, isLocked, latest, lockAsset, newState, versionsOf,
} from "./lock-registry";
export type { Registry } from "./lock-registry";
export { judgeStress, stressPlan } from "./lock-stress";
export { lockGate } from "./lock-gate";
export { readLock } from "./lock-read";
export type { LockLook } from "./lock-read";
export type { GateOut } from "./lock-gate";
export { checkRules } from "./rules-check";
export { RULES_TABLE } from "./rules-data";
export type {
  ModeRule, ModelRules, RuleBreak, RulesFields, RulesMedia,
  RulesRequest, RulesVerdict,
} from "./rules-types";
export * from "./retain-index";
export { gateNarration } from "./narration-gate";
export type {
  GateOptions as NarrationGateOptions, GateOut as NarrationGateOut,
} from "./narration-gate";
export { judgeTake, lineStatus } from "./narration-measure";
export {
  GOOD_WINDOW, MAX_TRIES, SOFT_WINDOW, TAIL_SECONDS,
  Line as NarrationLine, Shot as NarrationShot, Take as NarrationTake,
} from "./narration-types";
export type {
  LineReceipt, LineStatus, Receipt as NarrationReceipt, TakeJudgement,
  Verdict as NarrationVerdict,
} from "./narration-types";
export * from "./lint-film-index";
export * from "./catalogue-index";
export {
  Move as TakeMove, Take, Verdict as TakeVerdict,
} from "./takes-types";
export type { Refused as TakeRefused, TakeIn } from "./takes-types";
export * from "./takes-log";
export * from "./takes-ladder";
export * from "./takes-rate";
export { filmChecks } from "./film-chain-guard";
export type {
  ChecksOut, FilmChecks, FilmGuard, FilmWarning,
} from "./film-chain-guard";
export { jobGuard, readStatus, settleJob, submitOnce } from "./job-join";
export type { JobGuard, QueueJoin } from "./job-join";
export { deliveredOf } from "./job-retain";
export {
  estimateHfTool, hfToolBody, runHfTool,
} from "./hf-tool-common";
export type { HfTool } from "./hf-tool-common";
export {
  GENJUTSU_MOTION, GENJUTSU_RESTYLE, GENJUTSU_SWAP, listRestylePresets,
} from "./hf-tool-genjutsu";
export {
  HF_CONNECTOR_ONLY, HF_TOOLS, isConnectorOnly,
} from "./hf-tool-index";
export { planHappyWan, happyWanInput } from "./hf-happy-wan";
export type { HappyWanInput, HappyWanRequest, HappyWanResult }
  from "./hf-happy-wan";
export { BYTEPLUS_PRICES, BYTEPLUS } from "./prices-byteplus";
export { estimateSeedream, makeSeedream, SeedreamInput }
  from "./byteplus-image";
export type { SeedreamRequest } from "./byteplus-image";
export { estimateSeedance, makeSeedance, SeedanceInput }
  from "./byteplus-film";
export type { SeedanceRequest } from "./byteplus-film";
export { openByteplusKey } from "./byteplus-common";
export type { ByteplusCall } from "./byteplus-common";
export { SYNC_PRICES, syncPriceOf } from "./prices-sync";
export type { SyncPriceTable } from "./prices-sync";
export { byteplusSeedance, byteplusSeedream } from "./adapter-byteplus";
export { syncLipsyncAdapter, SyncJob } from "./adapter-sync";
export { openaiCurrent } from "./adapter-openai-current";
export { defaultSlotName } from "./keys";
export { syncEstimate, syncQuote } from "./sync-cost";
export { syncCreate, syncLipsync, syncPoll } from "./sync-call";
export { openSyncKey } from "./sync-key";
export { SyncRequest, syncModelOf } from "./sync-request";
export {
  currentEstimate, readCurrent, runCurrent,
} from "./openai-current-run";
export type { CurrentEnv } from "./openai-current-run";
export { CurrentInput, currentRefusal } from "./openai-current-spec";
export { currentBody } from "./openai-current-body";
export { OPENAI_GAPS } from "./openai-current-gaps";
export {
  googleNanoBanana3, nb3Body, nb3Estimate, nb3Refusal, NB3_MODEL,
  pickNb3Size,
} from "./google-current-image";
export type {
  Nb3Made, Nb3Options, Thinking as Nb3Thinking,
} from "./google-current-image";
export { nb3Images } from "./google-current-out";
export type { Nb3Image } from "./google-current-out";
export { nb3Outputs } from "./google-current-rules";
export type { Nb3Task } from "./google-current-rules";
export { VEO_FACTS, veoRefusal } from "./google-current-veo";
export type { VeoAsk, VeoFacts, VeoId } from "./google-current-veo";
export {
  GOOGLE_CURRENT_PRICES, NB3_IMAGE_TOKENS,
} from "./prices-google-current";
export {
  CLIP_MAX_SAMPLES, LIMITS as TAKE_LIMITS, TRUE_PEAK_MAX_DBTP, WER_MAX,
  checkTake, wordErrorRate,
} from "./take-check";
export type {
  Limits as TakeThresholds, Measure as TakeMeasure, TakeKind, TakeReport,
  Transcribe,
} from "./take-check";
export { FAILED_CHECK, checkedTake } from "./take-retry";
export type { CheckedAsk, CheckedTake, Generate } from "./take-retry";
export { marketingGeminiCouncilMember } from "./council-member";
export type { MarketingGeminiMemberConfig } from "./council-member";
