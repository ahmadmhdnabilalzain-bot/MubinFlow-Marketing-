// A built preview as a gzip tar: regular files only, paths relative.
// Links and special files are left out; a folder too big or a name
// ustar cannot hold is refused.
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { WORKSPACE_LIMITS } from "./limits";
import { tarOf, type TarFile } from "./tar";

export type PackReply =
  | { ok: true; tgz: Uint8Array }
  | { ok: false; code: "not-found" | "not-yours" | "not-ready" | "too-big";
    message: string };

const tooBig = (message: string): PackReply =>
  ({ ok: false, code: "too-big", message });

/** The regular files under `dir`, sorted, with relative paths. */
function collect(dir: string, rel: string, out: TarFile[], seen:
  { bytes: number }): boolean {
  const names = readdirSync(dir, { withFileTypes: true })
    .map((e) => e.name).sort();
  for (const name of names) {
    const abs = path.join(dir, name);
    const st = lstatSync(abs);
    const r = rel === "" ? name : `${rel}/${name}`;
    if (st.isDirectory()) {
      if (!collect(abs, r, out, seen)) return false;
    } else if (st.isFile()) {
      seen.bytes += st.size;
      if (seen.bytes > WORKSPACE_LIMITS.maxDistBytes) return false;
      out.push({ path: r, data: readFileSync(abs) });
    }
  }
  return true;
}

/** Packs the folder served for a preview. */
export function packSite(site: string): PackReply {
  const files: TarFile[] = [];
  let fits: boolean;
  try {
    fits = collect(site, "", files, { bytes: 0 });
  } catch {
    return { ok: false, code: "not-ready", message: "the built folder "
      + "cannot be read: build and preview again" };
  }
  if (!fits) return tooBig("the built site is too large to pack");
  if (!files.some((f) => f.path === "index.html")) {
    return { ok: false, code: "not-ready", message: "the built folder "
      + "has no index.html: build and preview again" };
  }
  const t = tarOf(files);
  if (!t.ok) return tooBig(`a path is too long to pack: ${t.name}`);
  const tgz = gzipSync(t.tar);
  const max = WORKSPACE_LIMITS.maxPackBytes;
  return tgz.length > max ? tooBig(`the packed site is over ${max} bytes`)
    : { ok: true, tgz: new Uint8Array(tgz) };
}
