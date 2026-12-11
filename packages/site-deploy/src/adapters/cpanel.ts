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
      const rows = arr(await data(q("Fileman/list_files", { dir })));
      return rows.map((x) => obj(x)).map((x) =>
        str(x["file"]) + (str(x["type"]) === "dir" ? "/" : ""));
    },
    async read(p) {
      const d = obj(await data(q("Fileman/get_file_content", split(p))));
      return enc(str(d["content"]));
    },
    async write(p, bytes) {
      const { dir, file } = split(p);
      let content: string;
      try {
        content = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      } catch {
        throw new HostError("refused-by-host", "this route writes text "
          + "files only; images and fonts go by SFTP or the package");
      }
      const body = new URLSearchParams({ dir, file, content }).toString();
      const r = await call(o.http, { method: "POST",
        url: `${base}/Fileman/save_file_content`, body,
        headers: { ...headers,
          "content-type": "application/x-www-form-urlencoded" } });
      if (obj(json(r))["status"] !== 1) throw new HostError(
        "refused-by-host", "cPanel did not save the file");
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
