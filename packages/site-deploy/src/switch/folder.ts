// Our own folder in the web root: named at random, made only where
// nothing is, filled, and proved over the client's own address before
// anything of theirs is touched. Only a clear "not found" means absent.
import { randomBytes } from "node:crypto";
import type { SiteFile } from "../adapter";
import { HostError } from "../adapter";
import type { FileOps } from "../fileHost";
import type { Http } from "../http";
import { shaOf } from "./hash";
import { folderRules, MARKER, notServed } from "./block";

export type Root = { ops: FileOps; root: string };

export const at = (r: Root, path: string) =>
  `${r.root.replace(/\/$/, "")}/${path}`;

/** The names in a folder that is known to be there; a fault throws. */
export const names = async (r: Root, dir = "") =>
  r.ops.list(dir ? at(r, dir) : r.root);

export async function newName(r: Root): Promise<string> {
  const taken = (await names(r)).map((n) => n.replace(/\/$/, "")
    .toLowerCase());
  for (;;) {
    const name = `mf-${randomBytes(8).toString("hex")}`;
    if (!taken.includes(name)) return name;
  }
}

/** Reads a file of the web root or of a folder; null only when the
 * listing that holds it does not show it. */
export async function readFile(r: Root, path: string):
  Promise<Uint8Array | null> {
  const cut = path.lastIndexOf("/");
  const dir = path.slice(0, Math.max(cut, 0));
  if (dir && !(await names(r)).includes(`${dir}/`)) return null;
  const name = path.slice(cut + 1), there = await names(r, dir);
  const exact = there.includes(name);
  const alike = there.some((n) => n.toLowerCase() === name.toLowerCase());
  if (!exact && !alike) return null;
  let bytes: Uint8Array;
  try { bytes = await r.ops.read(at(r, path)); } catch (e) {
    // another spelling only: a server that tells capitals apart says no
    if (!exact && e instanceof HostError
      && e.code === "refused-by-host") return null;
    throw e;
  }
  if (r.ops.exact?.(at(r, path)) === false) throw new HostError(
    "refused-by-host", `the host does not give ${path} back byte for byte`);
  return bytes;
}

/** Everything of the build that is served, then our own two files. The
 * same folder may be filled again after a broken upload. */
export async function fill(r: Root, name: string, id: string,
  files: SiteFile[]): Promise<void> {
  const put = (path: string, bytes: Uint8Array) =>
    r.ops.write(at(r, `${name}/${path}`), bytes);
  await put(MARKER, new TextEncoder().encode(id));
  await put(".htaccess", folderRules(name, files).bytes);
  for (const f of files) {
    if (!notServed(f.path)) await put(f.path, f.bytes);
  }
}

export const encoded = (path: string) =>
  path.split("/").map(encodeURIComponent).join("/");

export async function fetched(http: Http, url: string) {
  try {
    return await http({ method: "GET", url,
      headers: { "cache-control": "no-cache" }, maxBytes: 100_000_000 });
  } catch { return undefined; }
}

/** Why the folder cannot be switched to, or null: the host must obey
 * the rules we need and serve every file exactly as it was sent. */
export async function proofOf(http: Http, base: string, name: string,
  id: string, files: SiteFile[]): Promise<string | null> {
  const probe = await fetched(http, `${base}/${name}/mf-probe`);
  if (probe?.status !== 200
    || new TextDecoder().decode(probe.body).trim() !== id) {
    return "your host does not follow the rewrite rules we need (it "
      + "answered " + (probe?.status ?? "nothing") + " to our test)";
  }
  const bad: string[] = [];
  for (const f of files) {
    if (notServed(f.path)) continue;
    const got = await fetched(http, `${base}/${name}/${encoded(f.path)}`);
    if (got?.status !== 200 || shaOf(got.body) !== shaOf(f.bytes)) {
      bad.push(f.path);
    }
  }
  return bad.length ? `your host does not serve these as they were sent: ${
    bad.slice(0, 8).join(", ")}${bad.length > 8 ? " and more" : ""}` : null;
}
