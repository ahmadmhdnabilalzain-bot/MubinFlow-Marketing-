// A stand-in cPanel over real HTTP: it reads the request as a server
// does and keeps the files on disk, so bytes are compared end to end.
import { createServer, type Server } from "node:http";
import { randomBytes } from "node:crypto";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { cpanelAdapter } from "../src/adapters/cpanel";
import { fetchHttp, type Http } from "../src/http";

const disk = new Map<string, Buffer>();
let server: Server, port = 0, refuseUpload = false;

const rows = (dir: string) => [...disk.keys()]
  .filter((p) => p.slice(0, p.lastIndexOf("/")) === dir)
  .map((p) => ({ file: p.slice(dir.length + 1), type: "file" }));

beforeAll(async () => {
  server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const u = new URL(req.url!, "http://x");
    const q = (k: string) => u.searchParams.get(k)!;
    let data: unknown = {}, status = 1;
    if (u.pathname.endsWith("list_files")) data = rows(q("dir"));
    else if (u.pathname.endsWith("get_file_content")) {
      // as cPanel does: the text in the charset asked, and which it was
      const buf = disk.get(`${q("dir")}/${q("file")}`)!;
      data = u.searchParams.get("from_charset") === "ISO-8859-1"
        ? { content: buf.toString("latin1"), from_charset: "ISO-8859-1" }
        : { content: buf.toString("utf8") };
    }
    else if (u.pathname.endsWith("trash")) {
      disk.delete(`${q("dir")}/${q("file")}`);
    } else {
      const form = await new Response(Buffer.concat(chunks), { headers:
        { "content-type": req.headers["content-type"]! } }).formData();
      const file = form.get("file-0");
      if (u.pathname.endsWith("upload_files") && file instanceof File) {
        if (refuseUpload) data = { succeeded: 0, failed: 1 };
        else {
          disk.set(`${form.get("dir")}/${file.name}`,
            Buffer.from(await file.arrayBuffer()));
          data = { succeeded: 1, failed: 0 };
        }
      } else if (u.pathname.endsWith("save_file_content")) {
        disk.set(`${form.get("dir")}/${form.get("file")}`,
          Buffer.from(String(form.get("content"))));
      } else status = 0;
    }
    res.end(JSON.stringify({ status, data }));
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  port = (server.address() as AddressInfo).port;
});
afterAll(() => { server.close(); });

const http: Http = (r) => fetchHttp({ ...r,
  url: r.url.replace(/^https:\/\/[^/]+/, `http://127.0.0.1:${port}`) });
const adapter = () => cpanelAdapter({ http, secret: "t",
  facts: { host: "h.example.ae", cpanelUser: "u" },
  review: { user: "r", pass: "p" } });
const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10,
  26, 10, 0, 0, 0xff, 0xfe]), randomBytes(4000)]);
const font = randomBytes(3000);
const page = Buffer.from("<h1>مرحبا</h1>");

describe("a cPanel upload", () => {
  it("sends pictures and fonts unharmed", async () => {
    await adapter().deploy([{ path: "index.html", bytes: page },
      { path: "a.png", bytes: png }, { path: "f.woff2", bytes: font }],
    "live");
    expect(disk.get("/public_html/a.png")?.equals(png)).toBe(true);
    expect(disk.get("/public_html/f.woff2")?.equals(font)).toBe(true);
    expect(disk.get("/public_html/index.html")?.equals(page)).toBe(true);
  });
  it("says so when the host does not take the file", async () => {
    refuseUpload = true;
    await expect(adapter().deploy([{ path: "b.png", bytes: png }], "live"))
      .rejects.toThrow(/did not save/);
    refuseUpload = false;
  });
  it("never writes back a mangled copy of a picture", async () => {
    disk.clear();
    disk.set("/public_html/a.png", Buffer.from(png));
    disk.set("/public_html/index.html", Buffer.from("old"));
    const a = adapter();
    const backup = await a.backup();
    expect(backup.limits.join(" ")).toMatch(/1 pictures, fonts/);
    const next = Buffer.from(randomBytes(500));
    const deployed = await a.deploy([{ path: "a.png", bytes: next },
      { path: "index.html", bytes: page }], "live");
    await a.rollback({ backup, deployed });
    expect(disk.get("/public_html/index.html")?.toString()).toBe("old");
    expect(disk.get("/public_html/a.png")?.equals(next)).toBe(true);
  });
});

describe("a page that is not UTF-8", () => {
  it("is put back with its own letters", async () => {
    disk.clear();
    // "مرحبا" in windows-1256
    const old = Buffer.from([0x3c, 0x70, 0x3e, 0xe3, 0xd1, 0xcd, 0xc8,
      0xc7]);
    disk.set("/public_html/index.html", Buffer.from(old));
    const a = adapter();
    const backup = await a.backup();
    expect(Buffer.from(backup.files[0]!.bytes).equals(old)).toBe(true);
    const deployed = await a.deploy([{ path: "index.html", bytes: page }],
      "live");
    await a.rollback({ backup, deployed });
    expect(disk.get("/public_html/index.html")?.equals(old)).toBe(true);
  });
});
