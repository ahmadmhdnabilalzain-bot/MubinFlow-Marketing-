// RunPod: a Secure Cloud pod for one edit. The key is added by the
// network on api.runpod.io; nothing here sends one.
import gpuData from "../data/gpus.json";
import { gatedFetch } from "../../../tools/lib/usage.mjs";
import { limitedFetch } from "../../../tools/lib/within.mjs";
import type { Http } from "./gateway";

export type Gpu = { id: string; gb: number; usdPerHour: number };

export const RUNPOD = "https://api.runpod.io/v2";
export const MAX_POD_MINUTES = 60;
/** Most milliseconds for one call to RunPod's pod API. */
export const POD_CALL_MS = 60_000;

const bounded = (http: Http | undefined, ms = POD_CALL_MS) =>
  limitedFetch(http ?? gatedFetch, ms, "runpod");

/** NVIDIA cards with at least `gb`, cheapest first. */
export function cheapest(list: Gpu[] = gpuData.gpus, gb = 16): Gpu[] {
  return list.filter((g) => g.gb >= gb)
    .sort((a, b) => a.usdPerHour - b.usdPerHour);
}

export type Pod = { id: string; gpu: string; usdPerHour: number };

export type PodSpec = { image: string; env: Record<string, string>;
  name: string; gpus?: Gpu[]; base?: string; http?: Http;
  sleep?: (ms: number) => Promise<void>; requestMs?: number };

type Made = { id: string; name?: string; cost?: number;
  gpu?: { id?: string } };

const podOf = (p: Made, g: Gpu): Pod => ({ id: p.id,
  gpu: p.gpu?.id ?? g.id, usdPerHour: p.cost ?? g.usdPerHour });

class Refusal extends Error {}

// words that say plainly no machine was given ("Service Unavailable"
// is not among them)
const NONE = /\bno (room|[\w ]*(instances|capacity))\b/i;

/** One ask for a card: the pod, the reason none was given, or `maybe`
 * when the answer does not say whether a pod was started. */
async function askFor(s: PodSpec, g: Gpu): Promise<{ pod: Pod }
  | { none: string } | { maybe: string }> {
  try {
    const r = await bounded(s.http, s.requestMs)(`${s.base ?? RUNPOD}/pods`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: s.name, image: s.image,
        cloud: "SECURE", gpu: { id: g.id, count: 1 }, disk: 30,
        env: s.env, restarts: { policy: "NEVER",
          terminateOnExit: true } }) });
    if (r.ok) {
      const p = (await r.json()) as Made;
      return p.id ? { pod: podOf(p, g) } : { maybe: "no pod id" };
    }
    const why = (await r.text()).slice(0, 200);
    const room = /available|instances|capacity|no room/i.test(why);
    if ((r.status === 400 && !room) || r.status === 401
      || r.status === 422) throw new Refusal(`start pod: ${r.status} ${why}`);
    return r.status >= 500 && !NONE.test(why)
      ? { maybe: String(r.status) } : { none: String(r.status) };
  } catch (e) {
    if (e instanceof Refusal) throw e;
    return { maybe: e instanceof Error ? e.message : String(e) };
  }
}


/** The pod of this name, or null; throws when the list is unread. */
export async function findPod(s: PodSpec): Promise<Made | null> {
  let cursor = "";
  for (;;) {
    const r = await bounded(s.http, s.requestMs)(`${s.base ?? RUNPOD}/pods${
      cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`,
    { method: "GET" });
    if (!r.ok) throw new Error(`the pod list answered ${r.status}`);
    const j = (await r.json()) as { pods?: Made[];
      pagination?: { nextCursor?: string | null } };
    if (!Array.isArray(j.pods)) throw new Error("no pod list came");
    const got = j.pods.find((p) => p.name === s.name);
    if (got) return got;
    cursor = j.pagination?.nextCursor ?? "";
    if (!cursor) return null;
  }
}

/** A pod may be running that was not ended or could not be seen. */
export class PodMayRun extends Error {}

/** Looks for a pod a start may have left, before any other start. */
async function lookFirst(s: PodSpec, why: string): Promise<Made | null> {
  await (s.sleep ?? pause)(3000);
  try {
    return await findPod(s);
  } catch (e) {
    throw new PodMayRun(`start pod: ${why}; a pod named ${s.name} may be `
      + `running and could not be looked for (${(e as Error).message}): `
      + "check RunPod before starting it again");
  }
}

/** Starts a pod on the cheapest card that has room: each card in
 * turn, until one is given. A refused request stops at once. After an
 * answer that leaves it open whether a pod started, RunPod is looked at
 * first: a second paid machine is never started beside the first. */
export async function startPod(s: PodSpec): Promise<Pod> {
  const tried: string[] = [];
  for (const g of s.gpus ?? cheapest()) {
    const a = await askFor(s, g);
    if ("pod" in a) return a.pod;
    if ("maybe" in a) {
      const left = await lookFirst(s, a.maybe);
      if (left) return podOf(left, g);
    }
    tried.push(`${g.id}: ${"none" in a ? a.none : a.maybe}`);
  }
  throw new Error(`no card had room (${tried.join("; ")})`);
}

const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Ends the pod; a pod already gone is a success. A pod left running
 * is billed by the hour, so it is tried four times. */
export async function terminatePod(id: string, base = RUNPOD,
  http: Http = gatedFetch, sleep = pause,
  requestMs = POD_CALL_MS): Promise<void> {
  let last = "";
  for (let i = 0; i < 4; i++) {
    if (i > 0) await sleep(1000 * 2 ** i);
    try {
      const r = await bounded(http, requestMs)(`${base}/pods/${id}`,
        { method: "DELETE" });
      if (r.ok || r.status === 404) return;
      last = String(r.status);
    } catch (e) {
      last = e instanceof Error ? e.message : String(e);
    }
  }
  throw new Error(`terminate pod ${id}: ${last}`);
}

export const costOf = (usdPerHour: number, seconds: number): number =>
  Math.round(usdPerHour * seconds / 3600 * 10000) / 10000;
