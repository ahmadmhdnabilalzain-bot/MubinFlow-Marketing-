// Everything checked before a provider is called or priced: the step,
// the adapter, the price table's age, the request sheet, and whether
// reference pictures may leave. A refusal here costs nothing.
import {
  marketingOk, marketingRefuse, type MarketingMediaRequest,
} from "@payroll/marketing/marketing";
import { refuseEmirati, refuseYoung } from "./adults";
import { emiratiVoiceFault }
  from "../../../tools/lib/national-dress.mjs";
import { refuseCopied } from "./copy-guard";
import { priceAgeDays } from "./prices";
import { readSheet } from "./sheet";
import { elevenMusic } from "./eleven-music";
import { elevenSound } from "./eleven-sound";
import { elevenVoice } from "./eleven-voice";
import { falAdapter } from "./adapter-fal";
import { falVoice } from "./fal-speech";
import { chooseVideo } from "./video-routing";
import { pictureModelFor, whyNotAllowed } from "./gen-models";
import { isWebsite, websiteModelReason }
  from "../../../tools/lib/website-picture-rule.mjs";
import type {
  GeneratingMediaOptions, Kind, MediaAdapter, Purpose,
} from "./types";

/** The adapters, in the order they are asked. */
export const ADAPTERS: readonly MediaAdapter[] =
  [falAdapter, falVoice, elevenVoice, elevenMusic, elevenSound];

const refuse = (m: string) => marketingRefuse("invalid-input" as const, m);

/** Finds the adapter for a request, or says it is not ours. */
export function adapterFor(r: MarketingMediaRequest):
MediaAdapter | "render" | "none" {
  if (r.step === "render") return "render";
  return ADAPTERS.find((a) => a.provider === r.provider && a.makes(r))
    ?? "none";
}

export type ChosenBy = "setting" | "request" | "route";

/** Where a model name goes (LEDGER 4pa, 4zm): "auto" for a picture is
 * chosen by its kind (gen-models.ts); "auto" for a film takes the
 * routing rule (video-routing.ts). Any model off the allow-list is
 * refused here, whoever named it: a host setting, a sheet or a caller.
 * Every one is made on fal. Lip-sync is removed: only Muse and Happy
 * Wan make or change film. */
async function route(r: MarketingMediaRequest,
  sheet: import("./sheet").Sheet) {
  if ((r.kind !== "image" && r.kind !== "video"))
    return marketingOk({ request: r, routed: false });
  const kind = r.kind === "image" ? "picture" : "video";
  let model = r.model, routed = false;
  if (model === "auto" && kind === "picture") {
    model = pictureModelFor(sheet.job, r.asked, sheet.service);
    routed = true;
  } else if (model === "auto") {
    const roles = (sheet.references ?? []).map((x) => x.role);
    const c = chooseVideo({ roles,
      ...(r.asked.lengthSeconds ? { seconds: r.asked.lengthSeconds } : {}),
      ...(r.asked.width ? { width: r.asked.width } : {}),
      ...(r.asked.height ? { height: r.asked.height } : {}) });
    if (!c.ok) return refuse(c.message);
    model = c.model; routed = true;
  }
  const bad = whyNotAllowed(kind, model) ?? (kind === "picture"
    && isWebsite(sheet.service) ? websiteModelReason(model) : null);
  if (bad) return refuse(bad);
  return marketingOk({ request: { ...r, model }, routed });
}

/** Why these words may not be sent, or nothing: the plan's before the
 * sheet is priced, and the written ones before they are paid. */
export async function refusedWords(o: GeneratingMediaOptions,
  client: string, kind: string,
  s: { sheet: import("./sheet").Sheet }) {
  if (kind === "image" || kind === "video") {
    const bad = refuseCopied([s.sheet.prompt], await o.noteCheck(client));
    if (bad) return refuse(bad.message);
    const young = refuseYoung([s.sheet.prompt],
      (s.sheet.references?.length ?? 0) > 0);
    if (young) return refuse(young.message);
    const emirati = refuseEmirati([s.sheet.prompt]);
    if (emirati) return refuse(emirati.message);
  }
  // a voice sheet's prompt is the words to be spoken
  if (kind === "voice") {
    const why = emiratiVoiceFault(s.sheet.prompt);
    if (why) return refuse(`refused: ${why}`);
  }
  return undefined;
}

/** Checks a paid request in full before anything is spent. The model
 * the host set for this kind and purpose replaces the request's. */
export async function prepare(o: GeneratingMediaOptions, client: string,
  r0: MarketingMediaRequest) {
  if (r0.step === "render") return marketingOk({ render: true as const });
  if (r0.kind === "music" && !o.musicPlanInPlace) return refuse(
    "generated music is refused: the music plan that covers client work "
    + "is not set as in place; use licensed library music");
  const s = await readSheet(o.files, client, r0.requestSheet);
  if (!s.ok) return s;
  const bad = await refusedWords(o, client, r0.kind, s);
  if (bad) return bad;
  const purpose: Purpose = s.sheet.purpose ?? "finished";
  const set = o.models?.[r0.kind as Kind]?.[purpose];
  const r1a = set ? { ...r0, provider: set.provider, model: set.model }
    : r0;
  const routed = await route(r1a, s.sheet);
  if (!routed.ok) return routed;
  const r = routed.request;
  const adapter = adapterFor(r);
  if (adapter === "render" || adapter === "none") {
    const known = ADAPTERS.some((a) => a.provider === r.provider);
    return known ? refuse(`no price table row makes a ${r.kind} on `
      + `${r.provider} with the model "${r.model}"`)
      : marketingRefuse("not-connected" as const,
        `no adapter is connected for the provider "${r.provider}"`);
  }
  if (r.step !== "generate") return refuse(
    `the step "${r.step}" is not made by this adapter: only "generate"`);
  const now = await o.clock.now();
  if (!now.ok) return refuse("the clock did not answer");
  const age = priceAgeDays(adapter.table, now.instant);
  const limit = o.maxPriceAgeDays ?? 45;
  if (age > limit) return refuse(`the ${adapter.provider} price table was `
    + `read on ${adapter.table.readAt}, ${age} days ago: older than the `
    + `limit of ${limit}; read the pages again before a paid call`);
  return sheetChecks(o, client, r, adapter, s, purpose,
    routed.routed ? "route" : set ? "setting" : "request");
}

/** Why a mask on the sheet cannot be used: Nano Banana 3 takes one. */
function maskRefusal(sheet: import("./sheet").Sheet,
  adapter: MediaAdapter): string | undefined {
  const refs = sheet.references ?? [];
  const masks = refs.filter((x) => x.role === "mask").length;
  if (masks === 0) return undefined;
  if (adapter.provider !== "fal" || sheet.kind !== "image") return "a "
    + "mask is used only by a Nano Banana 3 picture edit";
  if (masks > 1) return "a sheet lists one mask at most";
  if (refs.length === masks) return "a mask marks where a picture may "
    + "change: the sheet lists the picture too";
  return undefined;
}

async function sheetChecks(o: GeneratingMediaOptions, client: string,
  r: MarketingMediaRequest, adapter: MediaAdapter,
  s: { sheet: import("./sheet").Sheet; hash: string },
  purpose: Purpose, chosenBy: ChosenBy) {
  if (s.sheet.kind !== r.kind) return refuse(
    `the request sheet is for a ${s.sheet.kind}, the request for a ${r.kind}`);
  const n = s.sheet.references?.length ?? 0;
  if (n > 0 && (r.kind === "voice" || r.kind === "music"
    || r.kind === "sound")) return refuse(
    "reference pictures are not used for a voice or music");
  const bad = maskRefusal(s.sheet, adapter);
  if (bad) return refuse(bad);
  const leaves = n > 0;
  if (leaves && !(await (o.mayLeave?.(client, adapter.provider)
    ?? false))) return refuse("the sheet lists material that would "
    + `leave and this client's setting does not let it go to `
    + `${adapter.provider}`);
  return marketingOk({ adapter, sheet: s.sheet, hash: s.hash,
    request: r, purpose, chosenBy });
}
