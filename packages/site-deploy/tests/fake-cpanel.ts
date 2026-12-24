// A stand-in cPanel over real HTTP on this machine: the UAPI calls the
// connector makes, the files kept in memory, and the client's public
// site served from the document root.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { fetchHttp, type Http } from "../src/http";
import { serve } from "./fake-web";
import { CPANEL, CPANEL_SINCE, outside } from "./provider-specs";

export const ROOT = "/public_html";

export async function fakeCpanel(token: string) {
  const disk = new Map<string, Buffer>();
  const dirs = new Set<string>([ROOT]);
  const stamps = new Map<string, number>();
  const state = { down: false, stale: false, calls: 0,
    refused: [] as string[], failAfter: Infinity, version: 140,
    main: "demo.example", parked: [] as string[],
    roots: { "demo.example": "/home/u/public_html/" } as
      Record<string, string>, writes: 0, rewrites: true,
    /** An upload that keeps only the first bytes, then fails. */
    cut: undefined as undefined | { path: string; bytes: number },
    /** A full disk, for these paths: an upload empties and fails. */
    brim: undefined as undefined | ((path: string) => boolean),
    /** Pictures come back changed, as some hosts serve them. */
    mangle: false, full: false, caseless: false,
    /** Their own redirects, in rules below our block. */
    force: { https: false, bare: false },
    /** Behind a proxy that does not say which scheme was asked. */
    blind: false };
  /** The name a file is kept under, as this server matches names. */
  const keyOf = (p: string) => !state.caseless ? p : [...disk.keys()]
    .find((k) => k.toLowerCase() === p.toLowerCase()) ?? p;
  const put = (path: string, bytes: Buffer) => {
    disk.set(path, bytes);
    stamps.set(path, (stamps.get(path) ?? 0) + 1);
  };
  const rows = (dir: string) => {
    const seen = new Map<string, object>();
    for (const d of dirs) {
      if (d.slice(0, d.lastIndexOf("/")) === dir) seen.set(d, {
        file: d.slice(dir.length + 1), type: "dir" });
    }
    for (const [p, b] of disk) {
      if (p.slice(0, p.lastIndexOf("/")) !== dir) continue;
      seen.set(p, { file: p.slice(dir.length + 1), type: "file",
        size: b.length, mtime: stamps.get(p) ?? 0 });
    }
    return [...seen.values()];
  };
  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const u = new URL(req.url!, "http://x");
    state.calls++;
    if (!u.pathname.startsWith("/execute/")) {
      // the public site; `stale`: a cache that still serves the old page
      const got = state.stale ? { status: 404 }
        : serve(disk, ROOT, u.pathname, { rewrites: state.rewrites,
          force: state.force, blind: state.blind,
          origin: String(req.headers["x-origin"]) });
      res.statusCode = got.status;
      for (const [k, v] of Object.entries(got.headers ?? {})) {
        res.setHeader(k, v);
      }
      const body = got.body ?? Buffer.from("not here");
      return res.end(state.mangle && /\.(png|jpe?g|woff2)$/.test(u.pathname)
        ? Buffer.concat([body, Buffer.from("!")]) : body);
    }
    if (state.down || !String(req.headers.authorization)
      .endsWith(`:${token}`)) {
      res.statusCode = state.down ? 500 : 401;
      return res.end("no");
    }
    const form = req.method === "POST" && chunks.length
      ? await new Response(Buffer.concat(chunks), { headers:
        { "content-type": req.headers["content-type"]! } }).formData()
      : undefined;
    const bad = outside(CPANEL, req.method!, u,
      [...form?.keys() ?? []]);
    if (bad) {
      state.refused.push(bad);
      res.statusCode = 404;
      return res.end(bad);
    }
    const q = (k: string) => u.searchParams.get(k)!;
    const call = u.pathname.split("/").pop()!;
    if ((CPANEL_SINCE[call] ?? 0) > state.version) {
      res.statusCode = 404;
      return res.end("this server has no such function");
    }
    let data: unknown = {}, status = 1;
    // a folder that is not there cannot be listed or written into
    if (call === "get_server_information") {
      data = { version: `11.${state.version}.0.5` };
    } else if (call === "list_domains") {
      data = { main_domain: state.main, parked_domains: state.parked };
    } else if (call === "single_domain_data") {
      const documentroot = state.roots[q("domain")];
      if (!documentroot) status = 0;
      else data = { documentroot, homedir: "/home/u" };
    } else if (call === "list_files") {
      if (!dirs.has(q("dir"))) status = 0;
      else data = rows(q("dir"));
    } else if (call === "get_file_content") {
      const buf = disk.get(keyOf(`${q("dir")}/${q("file")}`));
      if (!buf) status = 0;
      else data = u.searchParams.get("from_charset")
        ? { content: buf.toString("latin1"), from_charset: "ISO-8859-1" }
        : { content: buf.toString("utf8") };
    } else if (call === "trash_file") {
      const gone = q("path");
      const inside = (p: string) => p.startsWith(`${gone}/`);
      for (const p of [...disk.keys()].filter(inside)) disk.delete(p);
      for (const d of [...dirs].filter(inside)) dirs.delete(d);
      if (!disk.delete(gone) && !dirs.delete(gone)) status = 0;
    } else if (call === "mkdir") {
      if (!dirs.has(q("path"))) status = 0;
      else dirs.add(`${q("path")}/${q("name")}`);
    } else {
      const file = form!.get("file-0");
      const dir = String(form!.get("dir"));
      state.writes++;
      // an upload makes the folders on its way
      for (let at = dir; at.lastIndexOf("/") > 0;
        at = at.slice(0, at.lastIndexOf("/"))) dirs.add(at);
      const cut = file instanceof File && state.cut?.path
        === `${dir}/${file.name}` ? state.cut : undefined;
      if (cut && file instanceof File) {
        state.cut = undefined;
        put(`${dir}/${file.name}`, Buffer.from(await file.arrayBuffer())
          .subarray(0, cut.bytes));
        data = { succeeded: 0, failed: 1 };
      } else if (file instanceof File
        && state.brim?.(`${dir}/${file.name}`)) {
        put(keyOf(`${dir}/${file.name}`), Buffer.alloc(0));
        data = { succeeded: 0, failed: 1 };
      } else if (!(file instanceof File) || state.full
        || state.failAfter-- <= 0) {
        data = { succeeded: 0, failed: 1 };
      } else {
        put(keyOf(`${dir}/${file.name}`),
          Buffer.from(await file.arrayBuffer()));
        data = { succeeded: 1, failed: 0 };
      }
    }
    res.end(JSON.stringify({ status, data }));
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const port = (server.address() as AddressInfo).port;
  /** Every host name is this machine: nothing leaves it. */
  const http: Http = (r) => fetchHttp({ ...r, headers: { ...r.headers,
    "x-origin": new URL(r.url).origin }, url: r.url
    .replace(/^https?:\/\/[^/]+/, `http://127.0.0.1:${port}`) });
  return { disk, dirs, state, http, put, close: () => server.close() };
}
