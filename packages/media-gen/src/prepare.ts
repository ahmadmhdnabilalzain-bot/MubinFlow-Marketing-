// Everything checked before a provider is called or priced: the step,
// the adapter, the price table's age, the request sheet, and whether
// reference pictures may leave. A refusal here costs nothing.
import {
  marketingOk, marketingRefuse, type MarketingMediaRequest,
} from "@payroll/marketing/marketing";
import { priceAgeDays } from "./prices";
import { readSheet } from "./sheet";
import { elevenMusic } from "./eleven-music";
import { elevenSound } from "./eleven-sound";
import { elevenVoice } from "./eleven-voice";
import { googleNanoBanana3 } from "./google-current-image";
import { syncLipsyncAdapter } from "./adapter-sync";
import { higgsfield } from "./higgsfield";
import { chooseVideo } from "./hf-routing";
import { happyWanEndpoint } from "./hf-rows";
import { whyNotAllowed } from "./gen-models";
import { NB3_MODEL } from "./google-current-image";
import type {
  GeneratingMediaOptions, Kind, MediaAdapter, Purpose,
} from "./types";

/** The adapters, in the order they are asked. */
export const ADAPTERS: readonly MediaAdapter[] =
  [googleNanoBanana3, higgsfield, syncLipsyncAdapter, elevenVoice,
    elevenMusic, elevenSound];

const refuse = (m: string) => marketingRefuse("invalid-input" as const, m);

/** Finds the adapter for a request, or says it is not ours. */
export function adapterFor(r: MarketingMediaRequest):
MediaAdapter | "render" | "none" {
  if (r.step === "render") return "render";
  return ADAPTERS.find((a) => a.provider === r.provider && a.makes(r))
    ?? "none";
}

export type ChosenBy = "setting" | "request" | "route";

/** Where a model name goes (LEDGER 4pa, 4pc), in this order:
 * "auto" for a picture is Nano Banana 3; "auto" for a video on
 * Higgsfield takes the routing rule (hf-routing.ts); "happy_wan" takes
 * the workflow its references need. Any other picture or video model
 * is refused here, whoever named it: a host setting, a sheet or a
 * caller. Lip-sync (provider sync) edits supplied footage and is the
 * one exemption (org/gen-models.json). */
async function route(r: MarketingMediaRequest,
  sheet: import("./sheet").Sheet) {
  if (r.provider === "sync" || (r.kind !== "image" && r.kind !== "video"))
    return marketingOk({ request: r, routed: false });
  const roles = (sheet.references ?? []).map((x) => x.role);
  if (r.kind === "image") {
    const q = r.model === "auto" ? { ...r, provider: "google",
      model: NB3_MODEL } : r;
    const bad = whyNotAllowed("picture", q.model);
    return bad ? refuse(bad) : marketingOk({ request: q,
      routed: q !== r });
  }
  let model = r.model, routed = false;
  if (model === "auto") {
    const c = chooseVideo({ roles,
      ...(r.asked.lengthSeconds ? { seconds: r.asked.lengthSeconds } : {}),
      ...(r.asked.width ? { width: r.asked.width } : {}),
      ...(r.asked.height ? { height: r.asked.height } : {}) });
    if (!c.ok) return refuse(c.message);
    model = c.model; routed = true;
  }
  const bad = whyNotAllowed("video", model);
  if (bad) return refuse(bad);
  if (model === "happy_wan") {
    const e = happyWanEndpoint(roles);
    if (!e.ok) return refuse(e.message);
    model = e.id;
  }
  return marketingOk({ request: { ...r, provider: "higgsfield", model },
    routed });
}

/** Checks a paid request in full before anything is spent. The model
 * the host set for this kind and purpose replaces the request's. */
export async function prepare(o: GeneratingMediaOptions, client: string,
  r0: MarketingMediaRequest) {
  if (r0.step === "render") return marketingOk({ render: true as const });
  const s = await readSheet(o.files, client, r0.requestSheet);
  if (!s.ok) return s;
  const purpose: Purpose = s.sheet.purpose ?? "finished";
  const set = o.models?.[r0.kind as Kind]?.[purpose];
  const r1 = set ? { ...r0, provider: set.provider, model: set.model }
    : r0;
  const routed = await route(r1, s.sheet);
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
  if (adapter.provider !== "google" || sheet.kind !== "image") return "a "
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
  // A lip-sync names the client's own video and audio by address.
  const leaves = n > 0 || adapter.provider === "sync";
  if (leaves && !(await (o.mayLeave?.(client, adapter.provider)
    ?? false))) return refuse("the sheet lists material that would "
    + `leave and this client's setting does not let it go to `
    + `${adapter.provider}`);
  return marketingOk({ adapter, sheet: s.sheet, hash: s.hash,
    request: r, purpose, chosenBy });
}
