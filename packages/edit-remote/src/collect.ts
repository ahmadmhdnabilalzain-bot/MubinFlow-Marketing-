// The work an earlier run paid for: the key that says it is the same
// work, the wait for a pod still rendering, the fetch and the clearing.
import fs from "node:fs";
import { createHash } from "node:crypto";
import type { Refused, RenderOptions, sources }
  from "../../edit/src/render";
import type { Timeline } from "../../edit/src/timeline";
import { jobKey, scope, type Claim }
  from "../../../tools/lib/paid-jobs.mjs";
import type { Gateway } from "./gateway";
import { endNamed, findNamed, KIND, young } from "./open-pods";
import type { RemoteOptions } from "./remote";
import { again, fetchResults, type Ran } from "./results";
import { MAX_POD_MINUTES } from "./runpod";
import { unstage, type Media } from "./stage";

export type Ctx = Exclude<Awaited<ReturnType<typeof sources>>, Refused>;

export const refuse = (message: string): Refused => ({ ok: false,
  refusals: [{ where: "blender-remote", message }] });

const sumOf = (f: string) => createHash("sha256")
  .update(fs.readFileSync(f)).digest("hex");

/** The same edit of the same media is the same paid work, wherever its
 * files stand: by what they hold, not by their paths. */
export function workKey(t: Timeline, o: RemoteOptions, ctx: Ctx,
  x: { draft: boolean; stills: number[] }): string {
  const bare = { ...t, sources: t.sources.map((s) => ({ ...s, path: "" })) };
  const layers = Object.entries(o.layers ?? {})
    .map(([k, l]) => [k, { ...l, files: l.files.map(sumOf) }]);
  return jobKey(KIND, scope(o.client), bare, x, o.export ?? null, layers,
    o.image ?? null,
    [...ctx.files.values()].map(sumOf));
}

/** What an earlier run paid for, waited for if still rendering; or null
 * when there is nothing to collect and no pod left. */
export async function collect(o: RemoteOptions, ro: RenderOptions,
  reap: Parameters<typeof endNamed>[0], work: Claim, stills: number[]):
  Promise<Ran | Refused | null> {
  const rec = work.rec;
  if (!rec?.id) return null;
  const key = `jobs/${rec.id}/out/status.json`;
  const read = async () => {
    const got = await o.gateway.get(key);
    return got ? JSON.parse(new TextDecoder().decode(got)) : null;
  };
  let st = await read();
  const media = rec.media as Media;
  try {
    if (!st && young(rec as never, (o.now ?? Date.now)())
      && await findNamed(reap, rec.name)) {
      const got = await waitFor(o, key, rec.startedAt);
      st = got.ok ? got : await read();
    }
  } catch (e) {
    return refuse(`the pod ${rec.name} may still be rendering and could not `
      + `be seen (${(e as Error).message}): no second one is started`);
  }
  let left: string | null = null;
  try { if (!rec.ended) await endNamed(reap, rec.name); } catch (e) {
    left = `pod ${rec.name} was NOT ended and is still billed `
      + `(${(e as Error).message})`;
    work.put({ ...rec, orphan: true });
  }
  if (!st?.ok) {
    if (left) return refuse(`${left}: no second one is started`);
    await unstage(o.gateway, media.in);
    work.drop();
    return null;
  }
  let ran: Ran;
  try {
    ran = await again(o, () => fetchResults(o.gateway, ro, rec.id!, stills,
      { ...rec.remote, collected: true,
        ...(left ? { notEnded: left } : {}) }, o.fetched));
  } catch (e) {
    // a result that is not there cannot be collected, ever
    if (/is missing/.test((e as Error).message) && !left) work.drop();
    throw e;
  }
  if (!left) work.drop();
  return cleared(o.gateway, media,
    { ran, running: !!left, collected: true });
}

/** What a pod run gave, and what it leaves open. */
export type Done = { ran: Ran | Refused; running: boolean; collected: boolean };

/** Removes the job's media. A result not yet collected is kept: it is
 * paid for. So is everything a pod that did not end may still use. */
export async function cleared(gw: Gateway, media: Media, d: Done):
  Promise<Ran | Refused> {
  if (d.running) return d.ran;
  const left = await unstage(gw, [...media.in,
    ...(d.collected ? media.out : [])]);
  if (!left || !d.ran.ok) return d.ran;
  return { ...d.ran, remote: { ...d.ran.remote, leftStaged: left } };
}

export async function waitFor(o: RemoteOptions, key: string, t0: number):
  Promise<{ ok: boolean; error?: string }> {
  const now = o.now ?? Date.now;
  const sleep = o.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const limit = (o.maxMinutes ?? MAX_POD_MINUTES - 5) * 60000;
  for (;;) {
    const got = await again(o, () => o.gateway.get(key));
    if (got) return JSON.parse(new TextDecoder().decode(got));
    if (now() - t0 > limit) return { ok: false, error: "time limit" };
    await sleep(o.pollMs ?? 5000);
  }
}
