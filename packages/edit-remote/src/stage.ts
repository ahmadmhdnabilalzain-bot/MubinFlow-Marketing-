// What goes to the pod: the media, the job file, and a manifest that
// carries a signed address for every input and every result.
import fs from "node:fs";
import path from "node:path";
import type { Gateway } from "./gateway";

export const POD = { work: "/work", out: "/work/out" };

/** The gateway keys of the client media a job put or will receive. */
export type Media = { in: string[]; out: string[];
  /** Records the lists, so a killed run's media is found again. */
  save?: () => void };

export type Staged = { remote: Map<string, string>;
  inputs: { path: string; url: string }[] };

/** Uploads each distinct local file once; returns pod paths. */
export async function stageFiles(gw: Gateway, id: string,
  locals: string[], media: Media): Promise<Staged> {
  const remote = new Map<string, string>();
  const inputs: Staged["inputs"] = [];
  for (const f of new Set(locals)) {
    const name = `${remote.size}-${path.basename(f)
      .replace(/[^A-Za-z0-9._-]/g, "_")}`;
    // listed before the upload: a half-made one is removed too
    media.in.push(`jobs/${id}/in/${name}`);
    media.save?.();
    await gw.put(`jobs/${id}/in/${name}`, fs.readFileSync(f));
    remote.set(f, `${POD.work}/in/${name}`);
    inputs.push({ path: `${POD.work}/in/${name}`,
      url: await gw.sign(`jobs/${id}/in/${name}`, "GET") });
  }
  return { remote, inputs };
}

export type Manifest = { inputs: Staged["inputs"]; jobPath: string;
  outDir: string; raw: string; film: string; stills: boolean;
  outputs: { film: string; report: string; status: string;
    stills: Record<string, string> } };

/** The manifest, uploaded; the signed address of it. */
export async function stageManifest(gw: Gateway, id: string,
  s: Staged, job: object, stills: number[], media: Media):
  Promise<string> {
  const jobKey = `jobs/${id}/job.json`;
  // the job and manifest hold the client's words and addresses too
  media.in.push(jobKey, `jobs/${id}/manifest.json`);
  media.out.push(`jobs/${id}/out/report.json`,
    `jobs/${id}/out/status.json`);
  media.save?.();
  await gw.put(jobKey, JSON.stringify(job));
  const put = (name: string) => gw.sign(`jobs/${id}/out/${name}`, "PUT");
  media.out.push(`jobs/${id}/out/film.mp4`);
  const names = Object.fromEntries(await Promise.all(stills.map(
    async (f) => {
      const n = `still-${String(f).padStart(5, "0")}.png`;
      media.out.push(`jobs/${id}/out/${n}`);
      return [n, await put(n)] as const;
    })));
  const m: Manifest = { jobPath: `${POD.work}/job.json`,
    inputs: [...s.inputs, { path: `${POD.work}/job.json`,
      url: await gw.sign(jobKey, "GET") }],
    outDir: POD.out, raw: `${POD.out}/film.raw.mp4`,
    film: `${POD.out}/film.mp4`, stills: stills.length > 0,
    outputs: { film: await put("film.mp4"),
      report: await put("report.json"), status: await put("status.json"),
      stills: names } };
  await gw.put(`jobs/${id}/manifest.json`, JSON.stringify(m));
  return gw.sign(`jobs/${id}/manifest.json`, "GET");
}

/** Removes these keys; the words to say which stayed, or null. */
export async function unstage(gw: Gateway, keys: string[]):
  Promise<string | null> {
  const left: string[] = [];
  for (const k of keys) {
    try { await gw.remove(k); } catch { left.push(k); }
  }
  if (left.length === 0) return null;
  const said = `client media NOT removed from the gateway: ${
    left.join(", ")}`;
  console.error(said);
  return said;
}
