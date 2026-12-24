// Shared by the tests: a made-up client, its site, two posts and a
// scripted Vercel stand-in. Nothing here makes a live call.
import {
  hashOf, PRE_LAUNCH, type DeployOptions, type HostRef, type SiteFile,
} from "@payroll/marketing-site-deploy";
import {
  approve, draftPost, showToClient, type BlogSite, type Post, type PostBody,
} from "../src";

export const CLIENT = "demo-bakery";
export const SITE: BlogSite = { client: CLIENT, name: "Demo Bakery",
  baseUrl: "https://demobakery.example", lang: "en" };
export const NOW = "2026-12-20T10:00:00+04:00";

export const EN: PostBody = { lang: "en", slug: "ramadan-opening-hours",
  title: "Ramadan opening hours", summary: "When we open in Ramadan.",
  paragraphs: ["We open at 8am in Dubai.", "Iftar boxes need a day's "
    + "notice."], author: "Demo Bakery team",
  at: "2026-12-18T09:00:00+04:00" };
export const AR: PostBody = { lang: "ar", slug: "awqat-ramadan",
  title: "أوقات العمل في رمضان", summary: "متى نفتح في شهر رمضان.",
  paragraphs: ["نفتح أبوابنا في الثامنة صباحاً في دبي.",
    "تحتاج علب الإفطار إلى طلب قبل يوم."], author: "فريق المخبز",
  at: "2026-12-19T09:00:00+04:00" };

export function draft(body: PostBody, id: string): Post {
  const d = draftPost(CLIENT, id, body);
  if (!d.ok) throw new Error(d.message);
  return d.post;
}
/** A post that went draft, shown, approved by the client owner. */
export function approved(body: PostBody, id: string, site = SITE): Post {
  const s = showToClient(site, draft(body, id));
  if (!s.ok) throw new Error(s.message);
  const a = approve(s.post, { by: "client-owner", at: NOW,
    contentHash: s.view.hash });
  if (!a.ok) throw new Error(a.message);
  return a.post;
}

const enc = (s: string) => new TextEncoder().encode(s);
export const file = (path: string, s: string): SiteFile =>
  ({ path, bytes: enc(s) });
export const SITE_FILES = [file("index.html", "<h1>Demo Bakery</h1>"),
  file("menu/index.html", "<h1>Menu</h1>")];

export const hostRef: HostRef = { client: CLIENT,
  ref: "secret:site-host:abcd1234", type: "vercel",
  facts: { teamId: "team_demo", projectName: "demo-bakery" } };

type Http = DeployOptions["http"];
type Req = Parameters<Http>[0];
type Res = Awaited<ReturnType<Http>>;
export const reply = (status: number, v: unknown = {}): Res => ({ status,
  headers: {}, body: enc(typeof v === "string" ? v : JSON.stringify(v)) });

/** A scripted host and site: a deployment is taken, and every page the
 * site serves is answered from the files that were deployed. */
export function scripted(serve = true) {
  const seen: Req[] = [];
  let deployed: SiteFile[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    if (r.method === "POST" && r.url.includes("/v13/deployments")) {
      const sent = JSON.parse(String(r.body)) as
        { files: { file: string; data: string }[] };
      deployed = sent.files.map((f) => ({ path: f.file,
        bytes: Uint8Array.from(Buffer.from(f.data, "base64")) }));
      return reply(200, { id: "dpl_new", url: "demo.vercel.example" });
    }
    if (r.method === "POST" && r.url.includes("/promote/")) return reply(200);
    if (r.url.startsWith(SITE.baseUrl) && serve) {
      const path = new URL(r.url).pathname.replace(/^\//, "");
      const f = deployed.find((x) => x.path === path
        || x.path === `${path}index.html`);
      if (f) return { status: 200, headers: {}, body: f.bytes };
    }
    return reply(404, { error: "no route" });
  };
  return { http, seen, deployed: () => deployed };
}

export function options(http: Http): DeployOptions {
  const secrets = { seal: async () => ({ ok: true, ref: "r" }),
    open: async () => ({ ok: true, value: "tok_demo_Z9y8x7w6v5u4t3s2r1q0" }),
    forget: async () => ({ ok: true }) } as unknown as
      DeployOptions["secrets"];
  return { secrets, adapter: { purposes: ["site-host"] } as unknown as
    DeployOptions["adapter"], http,
  review: { user: "reviewer", pass: "review-pass-demo" } };
}

export const passAll = Object.fromEntries(PRE_LAUNCH.map((c) =>
  [c, { pass: true, evidence: `${c} report` }]));

/** The goLive input apart from the files, with a client release for the
 * plan hash given (none when `planHash` is undefined). */
export function live(planHash?: string) {
  return { host: hostRef, config: null,
    backup: { files: [], notes: [], limits: [],
    liveRef: "dpl_old" }, record: { takenAt: "2026-12-20T05:30:00Z",
    hash: "h", fileCount: 0, limits: [], liveRef: "dpl_old",
    rehearsal: { state: "platform-rollback" as const } },
  release: planHash ? { classId: "publish-page-or-site-change" as const,
    by: "client-owner" as const, at: "t", planHash } : undefined,
  // the publish kit stands for our own site, the one that goes live
  own: { order: "mubinflow-ae-site", ownerYes: "t" },
  preLaunch: passAll, stagingProved: true,
  now: Date.parse("2026-12-20T06:00:00Z") };
}
export { hashOf };
