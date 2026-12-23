// Downloads to <dir>/<handle>/<postId>/<n>.<ext>, fingerprints each
// file and keeps manifest.json per account. A file already there with
// the recorded fingerprint is not fetched again; a download that is
// cut off leaves nothing behind.
import { createHash } from "node:crypto";
import {
  createReadStream, existsSync, mkdirSync, readFileSync, renameSync,
  rmSync, statSync, writeFileSync, createWriteStream,
} from "node:fs";
import path from "node:path";
import { finished } from "node:stream/promises";
import type { MediaFetcher } from "@payroll/marketing-ig-study";
import { checkHandle, checkPostId } from "./names";
import { Pacer, type PacerOptions } from "./pace";
import type { Downloader, PostDetail } from "./types";

export interface ManifestFile {
  path: string; // relative to the store directory
  url: string;
  sha256: string;
  bytes: number;
  fetchedAt: string;
}
export interface ManifestEntry {
  postId: string;
  address: string;
  date: string;
  kind: PostDetail["kind"];
  files: ManifestFile[];
}
export interface Manifest { handle: string; posts: ManifestEntry[] }

export interface StoreOptions extends PacerOptions {
  downloader?: Downloader;
  enabled?: boolean;
  /** Stamps `fetchedAt`; for tests. */
  stamp?: () => Date;
}
export interface StoreFetcher extends MediaFetcher {
  fetchPost(handle: string, post: PostDetail):
  Promise<{ fetched: number; skipped: number }>;
  manifest(handle: string): Manifest;
}

export function liveDownloader(enabled: boolean): Downloader {
  return { async get(url) {
    if (!enabled) throw new Error("live media download is off");
    const r = await fetch(url, { redirect: "follow" });
    const body = r.body
      ? (r.body as unknown as AsyncIterable<Uint8Array>)
      : (async function* () { /* empty */ })();
    return { status: r.status, body };
  } };
}

export async function sha256File(file: string): Promise<string> {
  const h = createHash("sha256");
  for await (const c of createReadStream(file)) h.update(c as Buffer);
  return h.digest("hex");
}

const extOf = (url: string, type: "image" | "video"): string => {
  const m = /\.([a-z0-9]{2,4})(?:\?|$)/i.exec(new URL(url).pathname + "?");
  return m?.[1]?.toLowerCase() ?? (type === "video" ? "mp4" : "jpg");
};

export function storeFetcher(dir: string, o: StoreOptions = {}):
StoreFetcher {
  const pacer = new Pacer(o);
  const dl = o.downloader ?? liveDownloader(o.enabled === true);
  const stamp = o.stamp ?? (() => new Date());

  /** Writes to dest.part and renames; removes the part on failure. */
  async function download(url: string, dest: string) {
    await pacer.turn(new URL(url).host);
    const r = await dl.get(url);
    if (r.status !== 200) throw new Error(`download ${r.status}`);
    mkdirSync(path.dirname(dest), { recursive: true });
    const part = `${dest}.part`;
    try {
      const out = createWriteStream(part);
      for await (const c of r.body) {
        if (!out.write(c)) {
          await new Promise<void>((res) => out.once("drain", () => res()));
        }
      }
      out.end();
      await finished(out);
      renameSync(part, dest);
    } catch (e) {
      rmSync(part, { force: true });
      throw e;
    }
  }

  const manifestPath = (h: string) =>
    path.join(dir, checkHandle(h), "manifest.json");
  function manifest(handle: string): Manifest {
    const f = manifestPath(handle);
    return existsSync(f)
      ? JSON.parse(readFileSync(f, "utf8")) as Manifest
      : { handle, posts: [] };
  }
  function save(m: Manifest) {
    const f = manifestPath(m.handle);
    mkdirSync(path.dirname(f), { recursive: true });
    writeFileSync(`${f}.part`, JSON.stringify(m, null, 2));
    renameSync(`${f}.part`, f);
  }

  async function fetchPost(handle: string, post: PostDetail) {
    const m = manifest(handle);
    checkPostId(post.id);
    const old = m.posts.find((p) => p.postId === post.id);
    const files: ManifestFile[] = [];
    let fetched = 0, skipped = 0;
    for (const [i, ref] of post.media.entries()) {
      const rel = path.join(handle, post.id,
        `${i + 1}.${extOf(ref.url, ref.type)}`);
      const abs = path.join(dir, rel);
      const had = old?.files.find((f) => f.path === rel);
      if (had && had.url === ref.url && existsSync(abs) &&
        await sha256File(abs) === had.sha256) {
        files.push(had); skipped++; continue;
      }
      await download(ref.url, abs);
      files.push({ path: rel, url: ref.url, sha256: await sha256File(abs),
        bytes: statSync(abs).size, fetchedAt: stamp().toISOString() });
      fetched++;
    }
    const entry: ManifestEntry = { postId: post.id, address: post.url,
      date: post.takenAt, kind: post.kind, files };
    m.posts = [...m.posts.filter((p) => p.postId !== post.id), entry];
    save(m);
    return { fetched, skipped };
  }

  return { fetch: download, fetchPost, manifest };
}
