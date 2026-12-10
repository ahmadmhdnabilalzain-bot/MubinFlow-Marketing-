// RunPod: a Secure Cloud pod for one edit. The key is added by the
// network on api.runpod.io; nothing here sends one.
import gpuData from "../data/gpus.json";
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

export async function startPod(s: PodSpec): Promise<Pod> {
  const gpus = s.gpus ?? cheapest();
  const http = s.http ?? fetch;
  const r = await http(`${s.base ?? RUNPOD}/pods`, { method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: s.name, imageName: s.image,
      cloudType: "SECURE", gpuCount: 1,
      gpuTypeIds: gpus.map((g) => g.id), gpuTypePriority: "custom",
      containerDiskInGb: 30, volumeInGb: 0, interruptible: false,
      env: s.env }) });
  if (!r.ok) throw new Error(`start pod: ${r.status} ${
    (await r.text()).slice(0, 300)}`);
  const p = (await r.json()) as { id: string; costPerHr?: number;
    machine?: { gpuTypeId?: string }; gpu?: { id?: string } };
  const id = p.machine?.gpuTypeId ?? p.gpu?.id ?? "";
  const rate = p.costPerHr ?? gpus.find((g) => g.id === id)?.usdPerHour
    ?? gpus[0]?.usdPerHour ?? 0;
  return { id: p.id, gpu: id, usdPerHour: rate };
}

/** Ends the pod; a pod already gone is a success. */
export async function terminatePod(id: string, base = RUNPOD,
  http: Http = fetch): Promise<void> {
  const r = await http(`${base}/pods/${id}`, { method: "DELETE" });
  if (!r.ok && r.status !== 404) throw new Error(
    `terminate pod ${id}: ${r.status}`);
}

export const costOf = (usdPerHour: number, seconds: number): number =>
  Math.round(usdPerHour * seconds / 3600 * 10000) / 10000;
