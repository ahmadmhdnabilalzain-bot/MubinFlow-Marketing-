// Live proof (4kg): one post from draft to its built page, through the
// real code: draft, shown to the client, approved, planned, published by
// the site deploy's go-live onto a scripted Vercel stand-in (no real
// account, 4uo), then read back from the build folder. The feed is
// parsed again by an independent XML parser (python3).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { readBuildOf } from "@payroll/marketing-site-deploy";
import {
  approve, checkFeed, draftPost, planBlog, publishBlog, showToClient,
} from "../src";
import {
  AR, CLIENT, live, NOW, options, scripted, SITE, SITE_FILES,
} from "../tests/kit";

const say = (s = "") => console.log(s);
const must = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => {
  if (!r.ok) throw new Error(JSON.stringify(r));
  return r as Extract<T, { ok: true }>;
};

say("1. The agent drafts an Arabic post for the client (UAE, MSA).");
const drafted = must(draftPost(CLIENT, "post-1", AR)).post;
say(`   status=${drafted.status} slug=${drafted.slug} lang=${drafted.lang}`);

say("2. Publishing the draft is refused: no approval.");
const early = planBlog(SITE, [drafted], SITE_FILES);
say(`   ${JSON.stringify(early)}`);

say("3. The client is shown the page (noindex preview).");
const shown = must(showToClient(SITE, drafted));
say(`   status=${shown.post.status} hash=${shown.view.hash.slice(0, 16)}`);
say(`   preview noindex=${shown.view.html.includes("noindex")}`);

say("4. A team member's approval is refused; the client owner's holds.");
const wrong = approve(shown.post, { by: "account-manager", at: NOW,
  contentHash: shown.view.hash });
say(`   team: ${wrong.ok ? "accepted" : wrong.code}`);
const done = must(approve(shown.post, { by: "client-owner", at: NOW,
  contentHash: shown.view.hash })).post;
say(`   owner: status=${done.status}`);

say("5. The plan the client owner releases (blog laid over the site).");
const plan = must(planBlog(SITE, [done], SITE_FILES)).plan;
say(`   files: ${plan.files.map((f) => f.path).join(", ")}`);
say(`   planHash=${plan.planHash.slice(0, 16)}`);

say("6. Published through the site deploy (go-live, smoke, build).");
const root = mkdtempSync(path.join(tmpdir(), "blog-proof-"));
const host = scripted();
const l = { ...live(plan.planHash), build: { root, name: "demo-bakery" } };
const out = must(await publishBlog(options(host.http), { site: SITE,
  posts: [done], siteFiles: SITE_FILES, live: l }));
say(`   url=${out.url} deploy=${out.deployId}`);
say(`   post status now=${out.posts[0]?.status}`);

say("7. The built page, read back from the build folder.");
const built = readBuildOf({ root, name: "demo-bakery" });
say(`   pages: ${built.map((p) => p.path).join("  ")}`);
const page = built.find((p) => p.path === "/blog/awqat-ramadan/");
const html = new TextDecoder().decode(page?.bytes);
for (const m of ['<html lang="ar-AE" dir="rtl">', '<body dir="rtl">',
  "<h1>أوقات العمل في رمضان</h1>", 'rel="canonical"']) {
  say(`   ${html.includes(m) ? "has" : "MISSING"}: ${m}`);
}

say("8. The feed: our check, then an independent parser.");
const feed = host.deployed().find((f) => f.path === "blog/feed.xml");
const xml = new TextDecoder().decode(feed?.bytes);
say(`   checkFeed problems: ${JSON.stringify(checkFeed(xml, 1))}`);
const file = path.join(root, "feed.xml");
await import("node:fs").then((fs) => fs.writeFileSync(file, xml));
say("   " + execFileSync("python3", ["-I", "-c", [
  "import sys, xml.etree.ElementTree as E",
  "t = E.parse(sys.argv[1]).getroot()",
  "n = '{http://www.w3.org/2005/Atom}'",
  "print('python parsed:', t.tag, 'entries=',",
  "len(t.findall(n + 'entry')),",
  "'title=', t.find(n + 'entry/' + n + 'title').text)"].join("\n"),
file]).toString().trim());
say(`   ${readFileSync(file).length} bytes of feed`);
