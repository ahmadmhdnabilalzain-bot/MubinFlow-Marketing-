// Live scenario: three real site_check rounds on a local page (a
// real browser), a review record built from them, then the record
// held to the premium rule. Run: cd packages/site-check &&
// npx tsx ../../lab/gaps/U25/live-round.mts
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { MarketingLandingPageBuild } from "../../../packages/contract/src";
import { runSiteCheck } from "./../../../packages/site-check/src";
import {
  loadFixture, withPath,
} from "../../../packages/contract/tests/marketing-fixture";

const page = (extra: string) => `<!doctype html><html lang="en"><head>
<title>Cafe</title><style>body{margin:0;font:16px Arial;color:#222}
h1{font:700 48px Georgia;margin:0;padding:40px}p{padding:0 40px}
a{color:#036}a:hover,a:focus{color:#c00;outline:2px solid #c00}
.s{height:600px}</style></head><body><h1>Coffee by the sea</h1>
<p>Roasted every day in Dubai.</p><p><a href="/menu">See the menu</a>
</p><div class="s"></div>${extra}<div class="s"></div></body></html>`;
const BAD = page('<div style="width:2400px;height:4px;background:#000">'
  + "</div><p>Lorem ipsum dolor</p>");
const srv = createServer((q, r) => {
  r.setHeader("content-type", "text/html");
  r.end(q.url === "/r1" ? BAD : page("<p>Open every day.</p>"));
});
await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;

const rounds = [] as Record<string, unknown>[];
for (const n of [1, 2, 3]) {
  const r = await runSiteCheck({ url: `${base}/${n === 1 ? "r1" : "r"}`,
    lang: "en", widths: [390, 1440], allowLocal: true, seconds: 120,
    framesPerWidth: 3 });
  const fails = r.checks.filter((c) => c.status === "FAIL");
  console.log(`round ${n}: ${r.checks.length} checks, ${fails.length} `
    + `fail (${fails.map((c) => c.id).join(", ") || "none"}), `
    + `${r.frames.length} film frames, ${r.pictures.length} pictures`);
  rounds.push({ round: n, verdict: n < 3 ? "fix" : "accept",
    films: [`films/r${n}-desktop.webm`, `films/r${n}-phone.webm`],
    referenceFilms: [`films/r${n}-reference.webm`],
    critique: `Site check: ${fails.length} failing checks.`,
    critiqueBy: "quality-reviewer", fixes: "Fixed what failed.",
    date: "2026-12-16" });
}
srv.close();
const rec = (rs: unknown[]) => MarketingLandingPageBuild.safeParse(
  withPath(withPath(loadFixture("landing-page-build"),
    "body.grade.premium", true), "body.reviewLoop", { rounds: rs }));
console.log("premium, 3 rounds, grade weekend:", rec(rounds).success
  ? "accepted" : "refused");
console.log("premium, 2 rounds:", rec(rounds.slice(0, 2)).success
  ? "accepted" : "refused");
