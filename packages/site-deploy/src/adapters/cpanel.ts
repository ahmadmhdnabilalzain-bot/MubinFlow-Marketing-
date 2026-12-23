// cPanel through its UAPI (`/execute/Module/function`) with an API
// token. Reads and writes files in the document root; staging is a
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

const utf8 = (bytes: Uint8Array): string | null => {
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true })
      .decode(bytes);
  } catch { return null; }
};

function cpanelOps(o: CpanelOptions): FileOps {
  const f = o.facts;
  const base = `https://${f["host"]}:2083/execute`;
  const headers = { authorization:
    `cpanel ${f["cpanelUser"]}:${o.secret}` };
  const q = (m: string, params: Record<string, string>) =>
    `${base}/${m}?${new URLSearchParams(params).toString()}`;
  const data = async (url: string) => {
    const r = obj(json(await call(o.http, { method: "GET", url, headers })));
    if (r["status"] !== 1) throw new HostError("refused-by-host",
      "cPanel did not accept the request");
    return r["data"];
  };
  const split = (p: string) => ({ dir: p.slice(0, p.lastIndexOf("/")),
    file: p.slice(p.lastIndexOf("/") + 1) });
  return {
    async list(dir) {
      // hidden files too: one we do not see is one we would take as ours
      const rows = arr(await data(q("Fileman/list_files",
        { dir, show_hidden: "1" })));
      return rows.map((x) => obj(x)).map((x) =>
        str(x["file"]) + (str(x["type"]) === "dir" ? "/" : ""));
    },
    async read(p) {
      const d = obj(await data(q("Fileman/get_file_content", split(p))));
      return enc(str(d["content"]));
    },
    faithful: (p) => TEXT.test(p),
    async write(p, bytes) {
      const { dir, file } = split(p);
      const content = TEXT.test(p) ? utf8(bytes) : null;
      const form = () => {
        const f = new FormData();
        f.set("dir", dir);
        f.set("overwrite", "1");
        f.set("file-1", new Blob([new Uint8Array(bytes)]), file);
        return f;
      };
      // text goes through the editor's call, all else as an upload
      const r = await call(o.http, { method: "POST",
        url: `${base}/Fileman/${content === null
          ? "upload_files" : "save_file_content"}`,
        ...(content === null ? { headers, body: form() } : {
          headers: { ...headers,
            "content-type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ dir, file, content }).toString() }) });
      const said = obj(json(r));
      if (said["status"] !== 1 || Number(obj(said["data"])["failed"]) > 0) {
        throw new HostError("refused-by-host", "cPanel did not save the file");
      }
    },
    async remove(p) {
      const { dir, file } = split(p);
      await data(q("Fileman/trash", { dir, file }));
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
