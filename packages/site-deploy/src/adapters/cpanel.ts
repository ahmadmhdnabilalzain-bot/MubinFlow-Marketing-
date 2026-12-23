// cPanel through its UAPI (`/execute/Module/function`) with an API
// token. Reads and writes files in the document root (paths and fields
// as api.docs.cpanel.net publishes them); staging is a
// protected subfolder. The token goes in the Authorization header.
import type { HostAdapter } from "../adapter";
import { HostError } from "../adapter";
import { call, enc, obj, str, arr } from "../api";
import { fileHost, type FileOps } from "../fileHost";
import { type Http, json } from "../http";
import { protectedStagingFiles } from "../staging";

export type CpanelOptions = {
  facts: Record<string, string>; secret: string; http: Http;
  review: { user: string; pass: string };
};

/** The file manager reads and writes as text; these names are text. */
const TEXT = new RegExp("(\\.(html?|css|m?js|json|xml|txt|svg|md|map"
  + "|webmanifest)|/\\.ht[a-z]+)$", "i");

/** cPanel answers a file's content as text. A page in another charset
 * is asked again as Latin-1, where each byte is one letter; if that is
 * not honoured the copy is not the file and is never written back. */
async function exact(read: (more: Record<string, string>) =>
  Promise<Record<string, unknown>>): Promise<{ bytes: Uint8Array;
  faithful: boolean }> {
  const first = await read({});
  const text = str(first["content"]);
  const said = str(first["from_charset"]).toLowerCase();
  if (!text.includes("\uFFFD")
    && /^(|utf-?8|us-ascii|_detect_)$/.test(said)) {
    return { bytes: enc(text), faithful: true };
  }
  const raw = await read({ from_charset: "ISO-8859-1", to_charset: "UTF-8" });
  const latin = str(raw["content"]);
  const honoured = /^(iso-8859-1|latin1)$/i.test(str(raw["from_charset"]))
    && [...latin].every((c) => c.charCodeAt(0) < 256);
  return honoured ? { faithful: true,
    bytes: Uint8Array.from(latin, (c) => c.charCodeAt(0)) }
    : { bytes: enc(text), faithful: false };
}

function cpanelOps(o: CpanelOptions): FileOps {
  const unfaithful = new Set<string>();
  const f = o.facts;
  const base = `https://${f["host"]}:2083/execute`;
  const headers = { authorization:
    `cpanel ${f["cpanelUser"]}:${o.secret}` };
  const q = (m: string, params: Record<string, string>) =>
    `${base}/${m}?${new URLSearchParams(params).toString()}`;
  const data = async (url: string) => {
    // a large page or a long listing is read whole, not refused
    const r = obj(json(await call(o.http, { method: "GET", url, headers,
      maxBytes: 100_000_000 })));
    if (r["status"] !== 1) throw new HostError("refused-by-host",
      "cPanel did not accept the request");
    return r["data"];
  };
  const split = (p: string) => ({ dir: p.slice(0, p.lastIndexOf("/")),
    file: p.slice(p.lastIndexOf("/") + 1) });
  const stamps = new Map<string, string>();
  const post = async (url: string, body?: FormData) => {
    const said = obj(json(await call(o.http, { method: "POST", url, headers,
      ...(body ? { body } : {}) })));
    if (said["status"] !== 1 || Number(obj(said["data"])["failed"]) > 0) {
      throw new HostError("refused-by-host", "cPanel did not save the file");
    }
  };
  return {
    async list(dir) {
      // hidden files too: one we do not see is one we would take as ours
      const rows = arr(await data(q("Fileman/list_files",
        { dir, show_hidden: "1" }))).map((x) => obj(x));
      for (const x of rows) {
        stamps.set(`${dir.replace(/\/$/, "")}/${str(x["file"])}`,
          `${x["size"] ?? ""}:${x["mtime"] ?? ""}`);
      }
      return rows.map((x) =>
        str(x["file"]) + (str(x["type"]) === "dir" ? "/" : ""));
    },
    async read(p) {
      const got = await exact(async (more) => obj(await data(
        q("Fileman/get_file_content", { ...split(p), ...more }))));
      if (got.faithful) unfaithful.delete(p);
      else unfaithful.add(p);
      return got.bytes;
    },
    faithful: (p) => TEXT.test(p) && !unfaithful.has(p),
    stamp: (p) => stamps.get(p),
    async mkdir(path) {
      const { dir, file } = split(path);
      await post(q("Fileman/mkdir", { path: dir, name: file }));
    },
    // every file as an upload: bytes as they are, whatever their size
    async write(p, bytes) {
      const { dir, file } = split(p);
      const form = new FormData();
      form.set("dir", dir);
      form.set("overwrite", "1");
      form.set("file-0", new Blob([new Uint8Array(bytes)]), file);
      await post(`${base}/Fileman/upload_files`, form);
    },
    async remove(p) {
      await data(q("Fileman/trash_file", { path: p }));
    },
  };
}

export function cpanelAdapter(o: CpanelOptions): HostAdapter {
  const root = o.facts["docroot"] ?? "/public_html";
  const guard = protectedStagingFiles(o.review.user, o.review.pass,
    `${root}/_staging/.htpasswd`);
  return fileHost({ type: "cpanel", platform: "cpanel", root,
    ops: cpanelOps(o), stagingDir: "_staging", stagingGuard: guard,
    broad: true });
}
