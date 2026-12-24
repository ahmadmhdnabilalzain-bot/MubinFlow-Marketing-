// Ready materials, pinned by checksum and fetched at build time. Nothing
// is stored in the repository; the lists are in ../pinned/*.json.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { FetchOptions } from "./fetch";
import { record } from "./licences";
import type { LicenceRecord } from "./types";
import { unzip } from "./zip";

export interface PinFile {
  /** Path in the cache, and address: split to keep lines short. */
  to: string[];
  url: string[];
  sha: string;
  /** Members to keep from a .zip or .tgz; `to` is then a folder. */
  take?: string[];
}

export interface Pin {
  id: string;
  kind: "hdri" | "texture" | "model" | "font" | "icons";
  source: LicenceRecord["source"];
  licence: LicenceRecord["licence"];
  licenceUrl: string;
  files: PinFile[];
}

const PINNED = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "..", "pinned");

export function listPinned(): Pin[] {
  return readdirSync(PINNED).filter((f) => f.endsWith(".json")).sort()
    .flatMap((f) => JSON.parse(
      readFileSync(path.join(PINNED, f), "utf8")) as Pin[]);
}

function inside(cache: string, rel: string): string {
  const full = path.resolve(cache, rel);
  if (!full.startsWith(path.resolve(cache) + path.sep)) {
    throw new Error(`unsafe path in pin: ${rel}`);
  }
  return full;
}

async function checked(f: PinFile, o: FetchOptions): Promise<Buffer> {
  const url = f.url.join("");
  const get = o.fetcher ?? ((u: string) => fetch(u,
    { headers: { "user-agent": "asset-pipe (build-time fetch)" } }));
  const res = await get(url);
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  const data = Buffer.from(await res.arrayBuffer());
  const sum = createHash("sha256").update(data).digest("hex");
  if (sum !== f.sha) throw new Error(`checksum changed: ${url}`);
  return data;
}

function unpack(data: Buffer, f: PinFile, cache: string): string[] {
  const dir = inside(cache, f.to.join(""));
  mkdirSync(dir, { recursive: true });
  const url = f.url.join("");
  if (url.endsWith(".tgz")) {
    execFileSync("tar", ["-xzf", "-", "-C", dir, ...f.take!], { input: data });
    return f.take!.map((m) => path.join(dir, m));
  }
  const zip = unzip(data);
  return f.take!.map((name) => {
    const hit = zip.find((e) => e.name === name);
    if (!hit) throw new Error(`${name} is not in ${url}`);
    const out = inside(dir, path.basename(name));
    writeFileSync(out, hit.data);
    return out;
  });
}

/** Fetch one pin into the cache; returns the files written. */
export async function fetchPinned(pin: Pin, o: FetchOptions):
  Promise<string[]> {
  const out: string[] = [];
  for (const f of pin.files) {
    const full = inside(o.cache, f.to.join(""));
    const data = await checked(f, o);
    let made = [full];
    if (f.take) made = unpack(data, f, o.cache);
    else {
      mkdirSync(path.dirname(full), { recursive: true });
      writeFileSync(full, data);
    }
    for (const file of made) {
      record(o.cache, { source: pin.source, id: pin.id, licence: pin.licence,
        url: pin.licenceUrl, file: path.relative(o.cache, file) });
    }
    out.push(...made);
  }
  return out;
}
