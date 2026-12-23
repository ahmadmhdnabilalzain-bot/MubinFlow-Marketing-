import { describe, expect, it } from "vitest";
import { withHost } from "../src";
import type { SftpClient } from "../src/adapters/sftp";
import { text } from "../src/http";
import {
  file, hostRef, KEY, on, opts, reply, scripted,
} from "./kit";

const ok = (r: unknown) => expect(r, JSON.stringify(r))
  .toMatchObject({ ok: true });

describe("vercel", () => {
    const sends = [on("GET", "/v2/user", reply(200, {})),
    on("POST", "/v2/files", reply(200, {})),
    on("GET", "/v13/deployments/", reply(200, { readyState: "READY" })),
    on("GET", "/v7/deployments", reply(200, { deployments: [] })),
    on("POST", "/v13/deployments", reply(200,
      { id: "dpl_new", url: "demo.vercel.example" })),
    on("POST", "/v10/projects/prj/promote/", reply(201, {}))];
  it("probes, backs up, deploys to preview and live, rolls back",
    async () => {
      // the production deploy becomes the project's current one
      let live = "dpl_old";
      const { http, seen } = scripted((r) => {
        if (r.method === "POST" && r.url.includes("/v13/")
          && String(r.body).includes("production")) live = "dpl_new";
        if (r.url.includes("/promote/dpl_old")) live = "dpl_old";
        return r.url.includes("/v9/projects/") ? reply(200, { id: "prj",
          targets: { production: { id: live } } }) : undefined;
      }, ...sends);
      const o = opts(http); const h = hostRef("vercel");
      const r = await withHost(o, h, async (a) => {
        const p = await a.probe(); const b = await a.backup();
        const s = await a.deploy([file("index.html", "hi")], "staging");
        const l = await a.deploy([file("index.html", "hi")], "live");
        await a.rollback({ deployed: l, backup: b });
        return { p, b, s, l };
      });
      ok(r);
      const posts = seen.filter((x) => x.url.includes("/v13/")
        && x.method === "POST");
      expect(JSON.parse(String(posts[0]?.body))["target"]).toBeUndefined();
      expect(JSON.parse(String(posts[1]?.body))["target"])
        .toBe("production");
      expect(seen.some((x) => x.url.includes("/promote/dpl_old")))
        .toBe(true);
    });
  it("refuses a rollback on a first launch, naming the baseline",
    async () => {
      // nothing was live; then ours is
      let asked = 0;
      const { http } = scripted((r) => r.url.includes("/v9/projects/")
        ? reply(200, { id: "prj", targets: asked++
          ? { production: { id: "x" } } : {} }) : undefined, ...sends);
      const r = await withHost(opts(http), hostRef("vercel"), async (a) => {
        const b = await a.backup();
        await a.rollback({ deployed: { id: "x", url: "", target: "live",
          created: [] }, backup: b });
        return {};
      });
      expect(r).toMatchObject({ ok: false, code: "no-earlier-version",
        next: "triage" });
    });
});

describe("netlify", () => {
  it("uploads only the files it is asked for, as a draft first", async () => {
    let published = "d_old";
    const { http, seen } = scripted(
      on("GET", "/sites/site-demo/deploys", reply(200, [])),
      on("GET", "/sites/site-demo", () =>
        reply(200, { published_deploy: { id: published } })),
      on("POST", "/restore", () => {
        published = "d_old";
        return reply(200, {});
      }),
      on("POST", "/sites/site-demo/deploys", (r) => {
        const b = JSON.parse(String(r.body));
        if (!b["draft"]) published = "d_new";
        return reply(200, { id: "d_new",
          deploy_ssl_url: "https://d--demo.example",
          required: [Object.values(b["files"])[0]] });
      }),
      on("PUT", "/deploys/d_new/files/", reply(200, {})));
    const r = await withHost(opts(http), hostRef("netlify"), async (a) => {
      const b = await a.backup();
      const d = await a.deploy([file("index.html", "hi")], "staging");
      const l = await a.deploy([file("index.html", "hi")], "live");
      await a.rollback({ deployed: l, backup: b });
      return { d, b };
    });
    ok(r);
    const create = seen.find((x) => x.method === "POST");
    expect(JSON.parse(String(create?.body))["draft"]).toBe(true);
    expect(seen.some((x) => x.method === "PUT")).toBe(true);
    expect(seen.some((x) => x.url.includes("/deploys/d_old/restore")))
      .toBe(true);
  });
});

describe("cloudflare", () => {
  it("verifies the token, then the project, and reads the restore point",
    async () => {
      const { http } = scripted(
        on("GET", "/tokens/verify", reply(200,
          { success: true, result: { status: "active" } })),
        on("GET", "/pages/projects/demo-bakery/deployments",
          reply(200, { success: true, result: [{ id: "dep1" }] })),
        on("GET", "/pages/projects/demo-bakery",
          reply(200, { success: true, result: {} })));
      const r = await withHost(opts(http), hostRef("cloudflare"),
        async (a) => ({ p: await a.probe(), b: await a.backup() }));
      expect(r).toMatchObject({ ok: true, p: { state: "ok" },
        b: { liveRef: "dep1" } });
    });
  it("reports an inactive token as failed, in words", async () => {
    const { http } = scripted(on("GET", "/tokens/verify", reply(200,
      { success: true, result: { status: "expired" } })));
    const r = await withHost(opts(http), hostRef("cloudflare"),
      (a) => a.probe());
    expect(r).toMatchObject({ ok: true, state: "failed" });
  });
});

describe("wordpress", () => {
  const me = (caps: object, roles = ["editor"]) => reply(200,
    { capabilities: caps, roles });
  it("limits the probe when the user cannot publish", async () => {
    const { http } = scripted(on("GET", "users/me",
      me({ edit_pages: true })));
    const r = await withHost(opts(http), hostRef("wordpress"),
      (a) => a.probe());
    expect(r).toMatchObject({ ok: true, state: "limited",
      missing: ["publish_pages"] });
  });
  it("flags an administrator as broad, and says what it cannot back up",
    async () => {
      const { http } = scripted(
        on("GET", "users/me", me({ edit_pages: true, publish_pages: true },
          ["administrator"])),
        on("GET", "pages?per_page", reply(200, [{ slug: "home",
          content: { raw: "<p>old</p>" } }])));
      const r = await withHost(opts(http), hostRef("wordpress"),
        async (a) => ({ p: await a.probe(), b: await a.backup() }));
      expect(r).toMatchObject({ ok: true, p: { broad: true } });
      if (r.ok) expect(r.b.limits[0]).toContain("database");
    });
  it("deploys as draft on staging and publish live; rolls back", async () => {
    const { http, seen } = scripted(
      on("GET", "pages?slug=mf-staging-home", reply(200, [])),
      on("POST", "/pages", reply(201, { id: 9, link: "https://x/s" })),
      // as WordPress answers with context=edit: the page's own words
      on("GET", "pages?slug=home", reply(200,
        [{ id: 7, status: "publish", content: { raw: "<p>old</p>" } }])),
      on("PUT", "pages/7", reply(200, { id: 7, link: "https://x/home" })));
    const r = await withHost(opts(http), hostRef("wordpress"), async (a) => {
      const s = await a.deploy([file("home.html", "<p>new</p>")], "staging");
      const l = await a.deploy([file("home.html", "<p>new</p>")], "live");
      const old = { files: [file("home.html", "<p>old</p>")], notes: [],
        limits: [] };
      await a.rollback({ deployed: l, backup: old });
      return { s, l };
    });
    ok(r);
    const puts = seen.filter((x) => x.method === "PUT");
    const posted = seen.find((x) => x.method === "POST");
    expect(JSON.parse(String(posted?.body))).toMatchObject(
      { slug: "mf-staging-home", status: "draft" });
    expect(JSON.parse(String(puts[0]?.body))["status"]).toBe("publish");
    expect(JSON.parse(String(puts[1]?.body))["content"]).toBe("<p>old</p>");
    expect(seen[0]?.headers["authorization"]).toMatch(/^Basic /);
    expect(seen[0]?.url).not.toContain(KEY);
  });
});

function memorySftp(initial: Record<string, string>) {
  const files = new Map(Object.entries(initial));
  const c: SftpClient = {
    async list(dir) {
      const out = new Set<string>();
      for (const p of files.keys()) {
        if (!p.startsWith(`${dir}/`)) continue;
        const rest = p.slice(dir.length + 1);
        const [head, ...tail] = rest.split("/");
        out.add(tail.length ? `${head}/` : String(head));
      }
      return [...out];
    },
    async read(p) {
      const v = files.get(p);
      if (v === undefined) throw new Error("no such file");
      return new TextEncoder().encode(v);
    },
    async write(p, b) { files.set(p, text({ status: 200, headers: {},
      body: b })); },
    async remove(p) { files.delete(p); },
    async close() { /* nothing */ },
  };
  return { c, files };
}

describe("sftp", () => {
  it("backs up, writes staging apart behind a password, rolls back",
    async () => {
      const m = memorySftp({ "/site/index.html": "old",
        "/site/css/a.css": "a{}" });
      const o = opts(scripted().http, { sftp: () => m.c });
      const r = await withHost(o, hostRef("sftp"), async (a) => {
        const b = await a.backup();
        const s = await a.deploy([file("index.html", "new")], "staging");
        const l = await a.deploy([file("index.html", "new")], "live");
        const mid = m.files.get("/site/index.html");
        await a.rollback({ deployed: l, backup: b });
        return { b, s, mid };
      });
      ok(r);
      if (!r.ok) return;
      expect(r.b.files.map((f) => f.path).sort())
        .toEqual(["css/a.css", "index.html"]);
      expect(r.mid).toBe("new");
      expect(m.files.get("/site/index.html")).toBe("old");
      expect(m.files.get("/site/_staging/index.html")).toBe("new");
      expect(m.files.get("/site/_staging/.htaccess"))
        .toContain("noindex");
      expect(m.files.get("/site/_staging/.htpasswd"))
        .toMatch(/^reviewer:\{SHA\}/);
    });
  it("offers a second route when no SFTP client is connected", async () => {
    const r = await withHost(opts(scripted().http), hostRef("sftp"),
      (a) => a.probe());
    expect(r).toMatchObject({ ok: false, next: "second-route" });
  });
  it("removes a file the deploy created, keeps none it did not", async () => {
    const m = memorySftp({ "/site/index.html": "old" });
    const o = opts(scripted().http, { sftp: () => m.c });
    await withHost(o, hostRef("sftp"), async (a) => {
      const b = await a.backup();
      const l = await a.deploy([file("new.html", "n")], "live");
      await a.rollback({ deployed: l, backup: b });
      return {};
    });
    expect([...m.files.keys()]).toEqual(["/site/index.html"]);
  });
});

describe("cpanel", () => {
  const list = (names: object[]) => reply(200,
    { status: 1, data: names });
  it("lists, reads and writes text through UAPI with the token header",
    async () => {
      const { http, seen } = scripted(
        on("GET", "Fileman/list_files", list([{ file: "index.html",
          type: "file" }])),
        on("GET", "Fileman/get_file_content", reply(200,
          { status: 1, data: { content: "old" } })),
        on("POST", "Fileman/upload_files", reply(200, { status: 1,
          data: { succeeded: 1, failed: 0 } })));
      const r = await withHost(opts(http), hostRef("cpanel"), async (a) => {
        const b = await a.backup();
        await a.deploy([file("index.html", "new")], "live");
        return { b };
      });
      ok(r);
      expect(seen[0]?.headers["authorization"])
        .toBe(`cpanel bakery:${KEY}`);
      const sent = (seen.at(-1)?.body as FormData).get("file-0") as File;
      expect(await sent.text()).toBe("new");
      expect(seen.every((x) => !x.url.includes(KEY))).toBe(true);
    });
  // round trip over real HTTP: cpanel-binary.test.ts
  it("sends a binary file as an upload, as it is", async () => {
    const { http, seen } = scripted(on("GET", "Fileman/list_files",
      reply(200, { status: 1, data: [] })),
    on("POST", "Fileman/upload_files",
      reply(200, { status: 1, data: { succeeded: 1, failed: 0 } })));
    const r = await withHost(opts(http), hostRef("cpanel"), (a) =>
      a.deploy([{ path: "a.png", bytes: new Uint8Array([0xff, 0xfe, 0x00]) }],
        "live"));
    ok(r);
    expect(seen.at(-1)?.body).toBeInstanceOf(FormData);
  });
});
