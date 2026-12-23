import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CC0_URL, SOURCES, record } from "./licences";
import type { LicenceRecord } from "./types";
import { unzip } from "./zip";

/** The fetch that is used; tests pass their own, so no network in tests. */
export type Fetcher = (url: string) => Promise<Response>;

export interface FetchOptions {
  cache: string;
  fetcher?: Fetcher;
}

const UA = { "user-agent": "asset-pipe (build-time fetch)" };
const defaultFetch: Fetcher = (u) => fetch(u, { headers: UA });
const ID = /^[A-Za-z0-9_]+$/;

function checkId(id: string): void {
  if (!ID.test(id)) throw new Error(`unsafe asset id: ${id}`);
}

async function bytes(f: Fetcher, url: string): Promise<Buffer> {
  const res = await f(url);
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

function save(o: FetchOptions, rel: string, data: Buffer,
  rec: Omit<LicenceRecord, "file" | "licence">): LicenceRecord {
  const full = path.join(o.cache, rel);
  mkdirSync(path.dirname(full), { recursive: true });
  writeFileSync(full, data);
  const r: LicenceRecord = { ...rec, licence: "CC0-1.0", file: rel };
  record(o.cache, r);
  return r;
}

/** Poly Haven HDRI at 1k, 2k or 4k, saved as .hdr in the cache. */
export async function fetchPolyHavenHdri(id: string, res: string,
  o: FetchOptions): Promise<LicenceRecord> {
  checkId(id);
  checkId(res);
  const f = o.fetcher ?? defaultFetch;
  const files = JSON.parse((await bytes(f,
    `https://api.polyhaven.com/files/${id}`)).toString("utf8")) as {
    hdri?: Record<string, { hdr?: { url: string } }> };
  const url = files.hdri?.[res]?.hdr?.url;
  if (!url) throw new Error(`no ${res} hdr for ${id}`);
  return save(o, `polyhaven/${id}_${res}.hdr`, await bytes(f, url), {
    source: "polyhaven", id, url: SOURCES.polyhaven });
}

/** ambientCG material (colour, normal, roughness maps) at 1K or 2K. */
export async function fetchAmbientCgMaterial(id: string, res: string,
  o: FetchOptions): Promise<LicenceRecord[]> {
  checkId(id);
  checkId(res);
  const f = o.fetcher ?? defaultFetch;
  const zip = unzip(await bytes(f,
    `https://ambientcg.com/get?file=${id}_${res}-JPG.zip`));
  const keep = /_(Color|NormalGL|Roughness|AmbientOcclusion)\.jpg$/i;
  return zip.filter((e) => keep.test(e.name)).map((e) =>
    save(o, `ambientcg/${id}/${path.basename(e.name)}`, e.data, {
      source: "ambientcg", id, url: SOURCES.ambientcg }));
}

export { CC0_URL };
