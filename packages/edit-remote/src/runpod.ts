// RunPod: a Secure Cloud pod for one edit. The key is added by the
// network on api.runpod.io; nothing here sends one.
import gpuData from "../data/gpus.json";
import { gatedFetch } from "../../../tools/lib/usage.mjs";
import type { Http } from "./gateway";

export type Gpu = { id: string; gb: number; usdPerHour: number };

export const RUNPOD = "https://api.runpod.io/v2";
export const MAX_POD_MINUTES = 60;

/** NVIDIA cards with at least `gb`, cheapest first. */
export function cheapest(list: Gpu[] = gpuData.gpus, gb = 16): Gpu[] {
  return list.filter((g) => g.gb >= gb)
    .sort((a, b) => a.usdPerHour - b.usdPerHour);
}

export type Pod = { id: string; gpu: string; usdPerHour: number };

export type PodSpec = { image: string; env: Record<string, string>;
  name: string; gpus?: Gpu[]; base?: string; http?: Http };

type Made = { id: string; cost?: number; gpu?: { id?: string } };

/** Starts a pod on the cheapest card that has room: each card in
 * turn, until one is given. A refused request stops at once. */
export async function startPod(s: PodSpec): Promise<Pod> {
  const gpus = s.gpus ?? cheapest();
  const http = s.http ?? gatedFetch;
  const tried: string[] = [];
  for (const g of gpus) {
    const r = await http(`${s.base ?? RUNPOD}/pods`, { method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: s.name, image: s.image,
        cloud: "SECURE", gpu: { id: g.id, count: 1 }, disk: 30,
        env: s.env, restarts: { policy: "NEVER",
          terminateOnExit: true } }) });
    if (r.ok) {
      const p = (await r.json()) as Made;
      return { id: p.id, gpu: p.gpu?.id ?? g.id,
        usdPerHour: p.cost ?? g.usdPerHour };
    }
    const why = (await r.text()).slice(0, 200);
    const room = /available|instances|capacity|no room/i.test(why);
    if ((r.status === 400 && !room) || r.status === 401
      || r.status === 422) throw new Error(`start pod: ${r.status} ${why}`);
    tried.push(`${g.id}: ${r.status}`);
  }
  throw new Error(`no card had room (${tried.join("; ")})`);
}

const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Ends the pod; a pod already gone is a success. A pod left running
 * is billed by the hour, so it is tried four times. */
export async function terminatePod(id: string, base = RUNPOD,
  http: Http = gatedFetch, sleep = pause): Promise<void> {
  let last = "";
  for (let i = 0; i < 4; i++) {
    if (i > 0) await sleep(1000 * 2 ** i);
    try {
      const r = await http(`${base}/pods/${id}`, { method: "DELETE" });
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
