// A stand-in cPanel over real HTTP on this machine: the UAPI calls the
// connector makes, the files kept in memory, and the client's public
// site served from the document root.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { fetchHttp, type Http } from "../src/http";

export const ROOT = "/public_html";

export async function fakeCpanel(token: string) {
  const disk = new Map<string, Buffer>();
  const state = { down: false, stale: false, calls: 0 };
  const rows = (dir: string) => {
    const seen = new Map<string, string>();
    for (const p of disk.keys()) {
      if (!p.startsWith(`${dir}/`)) continue;
      const [name, ...rest] = p.slice(dir.length + 1).split("/");
      seen.set(name!, rest.length ? "dir" : "file");
    }
    return [...seen].map(([file, type]) => ({ file, type }));
  };
  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const u = new URL(req.url!, "http://x");
    state.calls++;
    if (!u.pathname.startsWith("/execute/")) {
      // the public site; `stale`: a cache that still serves the old page
      const path = u.pathname.endsWith("/") ? `${u.pathname}index.html`
        : u.pathname;
      const got = state.stale ? undefined : disk.get(ROOT + path);
      res.statusCode = got ? 200 : 404;
      return res.end(got ?? "not here");
    }
    if (state.down || !String(req.headers.authorization)
      .endsWith(`:${token}`)) {
      res.statusCode = state.down ? 500 : 401;
      return res.end("no");
    }
    const q = (k: string) => u.searchParams.get(k)!;
    const call = u.pathname.split("/").pop();
    let data: unknown = {}, status = 1;
    if (call === "list_files") data = rows(q("dir"));
    else if (call === "get_file_content") {
      const buf = disk.get(`${q("dir")}/${q("file")}`);
      if (!buf) status = 0;
      else data = u.searchParams.get("from_charset")
        ? { content: buf.toString("latin1"), from_charset: "ISO-8859-1" }
        : { content: buf.toString("utf8") };
    } else if (call === "trash") disk.delete(`${q("dir")}/${q("file")}`);
    else {
      const form = await new Response(Buffer.concat(chunks), { headers:
        { "content-type": req.headers["content-type"]! } }).formData();
      const file = form.get("file-1");
      if (call === "upload_files" && file instanceof File) {
        disk.set(`${form.get("dir")}/${file.name}`,
          Buffer.from(await file.arrayBuffer()));
        data = { succeeded: 1, failed: 0 };
      } else disk.set(`${form.get("dir")}/${form.get("file")}`,
        Buffer.from(String(form.get("content"))));
    }
    res.end(JSON.stringify({ status, data }));
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const port = (server.address() as AddressInfo).port;
  /** Every host name is this machine: nothing leaves it. */
  const http: Http = (r) => fetchHttp({ ...r, url: r.url
    .replace(/^https:\/\/[^/]+/, `http://127.0.0.1:${port}`) });
  return { disk, state, http, close: () => server.close() };
}
