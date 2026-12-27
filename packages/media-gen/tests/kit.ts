// Shared by the tests: a made-up client, an in-memory host, keys made
// at run time (never a real key), and a scripted stand-in for the
// providers' HTTP. Nothing here makes a live call.
import { createHash, randomUUID } from "node:crypto";
import {
  marketingMemoryHost, marketingOk, type MarketingMedia,
  type MarketingMediaRequest,
} from "../../marketing/src/marketing";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import { createGeneratingMedia } from "../src";
import type {
  GeneratingMediaOptions, Http, HttpRequest, HttpResponse,
} from "../src";

export const CLIENT = "demo-bakery";

/** A gate that lets every call through: for tests of the adapters
 * themselves. The gate's own tests use `createFirstShot`. */
export const openGate = (): any => ({ async admit() {
  return { ok: true, ticket: "open" }; },
consume: () => ({ ok: true }), open: () => 0 });
export const enc = (s: string) => new TextEncoder().encode(s);
export const dec = (b: Uint8Array) => new TextDecoder().decode(b);
export const sha = (b: Uint8Array | string) => createHash("sha256")
  .update(typeof b === "string" ? enc(b) : b).digest("hex");

/** A scripted provider: the first handler that answers wins. */
export type Handler = (r: HttpRequest) => HttpResponse | undefined;
export function scripted(...hs: Handler[]) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    for (const h of hs) { const a = h(r); if (a) return a; }
    return json(404, { error: { code: "not_found", message: "no route" } });
  };
  return { http, seen };
}
export const json = (status: number, v: unknown,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers: { "content-type": "application/json", ...headers },
  body: enc(JSON.stringify(v)) });
export const audio = (b: Uint8Array): HttpResponse => ({ status: 200,
  headers: { "content-type": "audio/mpeg" }, body: b });

// small whole files: a paid road files nothing that is cut or junk
export const PNG = new Uint8Array([
  137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1,
  0, 0, 0, 1, 8, 0, 0, 0, 0, 58, 126, 155, 85, 0, 0, 0, 10, 73, 68, 65, 84,
  120, 156, 99, 96, 0, 0, 0, 2, 0, 1, 72, 175, 164, 113, 0, 0, 0, 0, 73, 69,
  78, 68, 174, 66, 96, 130,]);
export const MP4 = new Uint8Array([
  0, 0, 0, 16, 102, 116, 121, 112, 105, 115, 111, 109, 0, 0, 0, 0, 0, 0, 0,
  36, 109, 111, 111, 118, 0, 0, 0, 28, 109, 118, 104, 100, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 3, 232, 0, 0, 3, 232,]);
export const MP3 = new Uint8Array([
  73, 68, 51, 3, 0, 0, 0, 0, 0, 0, 255, 251, 144, 0,]);
export const b64 = (b: Uint8Array) => Buffer.from(b).toString("base64");

const FAL = "https://queue.fal.run";
const FILE = "https://v3b.fal.media/files/out";
/** fal's queue, scripted: submit, one status read, result, file. */
export function falQueue(kind: "image" | "video" = "image",
  bytes: Uint8Array | ((i: number) => Uint8Array) = kind === "image"
    ? PNG : MP4, extra = 0) {
  const made = kind === "image"
    ? { images: Array.from({ length: 1 + extra }, (_, i) =>
      ({ url: `${FILE}/${i}.png` })) } : { video: { url: `${FILE}/0.mp4` } };
  return scripted(
    (q) => q.method === "POST" && q.url.startsWith(`${FAL}/`)
      ? json(200, { status: "IN_QUEUE", request_id: "r-1",
        status_url: `${FAL}/requests/r-1/status`,
        response_url: `${FAL}/requests/r-1`,
        cancel_url: `${FAL}/requests/r-1/cancel` }) : undefined,
    (q) => q.url.endsWith("/status") ? json(200,
      { status: "COMPLETED" }) : undefined,
    (q) => q.url === `${FAL}/requests/r-1` ? json(200, made) : undefined,
    (q) => q.url.startsWith(FILE) ? { status: 200, headers: {},
      body: typeof bytes === "function" ? bytes(Number(
        /\/(\d+)\.\w+$/.exec(q.url)?.[1] ?? 0)) : bytes } : undefined);
}

/** A whole in-memory rig with both provider keys sealed. */
type P = "google" | "elevenlabs" | "fal" | "runpod";
export async function rig(more: Partial<GeneratingMediaOptions> = {},
  keys: Partial<Record<P, boolean>> = { google: true, elevenlabs: true,
    fal: true, runpod: true }) {
  const host = marketingMemoryHost();
  const key = { google: randomUUID(), elevenlabs: randomUUID(),
    fal: `${randomUUID()}:${randomUUID()}`,
    runpod: randomUUID() };
  const seal = async (p: P) => {
    const r: any = await host.ports.secrets.seal("operator",
      { purpose: `media-${p}`, value: key[p] });
    return r.ref as string;
  };
  const slot = async (p: P) => ({
    name: `media-${p}-key`, ...(keys[p] ? { ref: await seal(p) } : {}) });
  const minted: any = marketingMintCapabilities({},
    ["media-google", "media-elevenlabs", "media-fal",
      "media-runpod"]);
  const calls: string[] = [];
  const inner: MarketingMedia = {
    analyse: async () => { calls.push("analyse"); return nope(); },
    render: async () => { calls.push("render"); return nope(); },
    renderPiece: async () => { calls.push("renderPiece"); return nope(); },
    estimate: async () => { calls.push("estimate");
      return marketingOk({ estimate: 0 }); },
    generate: async () => { calls.push("generate"); return nope(); },
  };
  const s = scripted();
  const opts: GeneratingMediaOptions = { firstShot: openGate(), inner,
    noteCheck: async () => ({ notes: [], sections: [] }),
    musicPlanInPlace: true,
    files: host.ports.files,
    clock: host.ports.clock, http: s.http, sleep: async () => {},
    keys: { secrets: host.ports.secrets, cap: minted.capabilities.adapter,
      holder: "operator", slots: { google: await slot("google"),
        elevenlabs: await slot("elevenlabs"),
        fal: await slot("fal"),
        runpod: await slot("runpod") } }, ...more };
  const media = createGeneratingMedia(opts);
  return { host, key, calls, inner, media, opts, files: host.ports.files };
}
const nope = (): any => ({ ok: false, code: "not-connected",
  message: "stand-in" });
export type Rig = Awaited<ReturnType<typeof rig>>;

/** Stores a request sheet as the tool host does; returns its ref. */
export async function sheet(r: Rig, body: object) {
  const w: any = await r.files.put(CLIENT, { purpose: "request-sheet",
    extension: "json", bytes: enc(JSON.stringify({ sheet: 1, ...body })) });
  if (!w.ok) throw new Error(w.message);
  return w.ref as string;
}

type Kind = MarketingMediaRequest["kind"];
/** A paid request, as the engine asks for it. */
export function request(kind: Kind, over: Partial<MarketingMediaRequest>
  & { requestSheet: string }): MarketingMediaRequest {
  const base = {
    image: { provider: "fal", model: "nano_banana_3",
      asked: { width: 1024, height: 1024, format: "png" } },
    video: { provider: "fal", model: "happy_wan",
      asked: { width: 720, height: 1280, lengthSeconds: 5, format: "mp4" } },
    voice: { provider: "elevenlabs", model: "eleven_v4",
      asked: { format: "mp3" } },
    sound: { provider: "elevenlabs", model: "eleven_text_to_sound_v3",
      asked: { lengthSeconds: 4, format: "mp3" } },
    music: { provider: "elevenlabs", model: "music_v2_5",
      asked: { lengthSeconds: 30, format: "mp3" } },
  } as Record<string, any>;
  return { piece: "00000000-0000-4000-8000-0000000000a1", step: "generate",
    stepId: "shot-1-gen", component: "shot-1", kind,
    planId: "plan-call-1",
    ...base[kind], ...over } as MarketingMediaRequest;
}
