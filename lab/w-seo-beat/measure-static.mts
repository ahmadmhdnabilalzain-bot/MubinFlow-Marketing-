// Static reading of one site: robots, llms.txt, sitemap, JSON-LD,
// hreflang, Arabic page, AI-crawler rules. Real fetches, our checks.
import { createRequire } from "node:module";
const { parseHTML } = createRequire(new URL(
  "../../packages/ai-visibility/package.json", import.meta.url))("linkedom");
import { parseRobots } from "../../packages/site-look/src/audit-robots";
import { parseLlms } from "../../packages/site-look/src/audit-llms";
import { parseSitemap } from "../../packages/site-look/src/audit-sitemap";
import { checkJsonLd } from "../../packages/site-look/src/audit-jsonld";
import { readiness } from "../../packages/ai-visibility/src/readiness";
import { marketingReadinessScore }
  from "../../packages/ai-visibility/src/readiness-score";

const UA = "Mozilla/5.0 (compatible; MubinFlowMeasure/1.0)";
type Got = { status: number; text: string; url: string };

export async function get(url: string): Promise<Got> {
  try {
    const r = await fetch(url, { headers: { "user-agent": UA },
      redirect: "follow", signal: AbortSignal.timeout(25000) });
    return { status: r.status, text: (await r.text()).slice(0, 2e6),
      url: r.url };
  } catch { return { status: 0, text: "", url }; }
}

function jsonld(html: string) {
  const { document: d } = parseHTML(html);
  const types = new Set<string>();
  let issues = 0;
  const texts = [...d.querySelectorAll(
    "script[type='application/ld+json']")].map((s) => s.textContent ?? "");
  for (const b of checkJsonLd(texts)) {
    b.types.forEach((t) => types.add(t));
    issues += b.issues.length;
  }
  return { types: [...types], issues };
}

function hreflang(html: string) {
  const { document: d } = parseHTML(html);
  return [...d.querySelectorAll("link[rel='alternate'][hreflang]")]
    .map((l) => `${l.getAttribute("hreflang")}=${l.getAttribute("href")}`);
}

export async function arabicPage(base: string, links: string[]) {
  const hit = links.find((l) => /^ar/i.test(l));
  const cands = hit ? [hit.split("=")[1]!] : [`${base}/ar/`, `${base}/ar`];
  for (const c of cands) {
    const g = await get(c);
    if (g.status === 200 && /lang=["']?ar/i.test(g.text)) {
      const { document: d } = parseHTML(g.text);
      return { url: g.url, dir: d.documentElement.getAttribute("dir"),
        lang: d.documentElement.getAttribute("lang") };
    }
  }
  return null;
}

export async function measureStatic(host: string) {
  const base = `https://${host}`;
  const [home, robots, llms, llmsFull, sm] = await Promise.all([
    get(`${base}/`), get(`${base}/robots.txt`), get(`${base}/llms.txt`),
    get(`${base}/llms-full.txt`), get(`${base}/sitemap.xml`)]);
  const links = hreflang(home.text);
  const rb = parseRobots(robots.status === 200 ? robots.text : "");
  const llmsOk = llms.status === 200 && !/<html/i.test(llms.text);
  const l = llmsOk ? parseLlms(llms.text) : null;
  const smp = sm.status === 200 ? parseSitemap(sm.text, [host, `www.${host}`]) : null;
  const ai = readiness({ robots: { status: robots.status,
    text: robots.text }, pages: [{ url: home.url, html: home.text }] });
  return {
    host, homeStatus: home.status, homeUrl: home.url,
    htmlBytes: home.text.length, jsonld: jsonld(home.text),
    hreflang: links, arabic: await arabicPage(base, links),
    robotsStatus: robots.status, sitemapsInRobots: rb.sitemaps.length,
    sitemap: smp === null ? null : { kind: smp.kind,
      urls: smp.entries?.length ?? 0 },
    llmsTxt: l === null ? null : { title: l.title,
      sections: l.sections.length, problems: l.problems.length },
    llmsFull: llmsFull.status === 200 && !/<html/i.test(llmsFull.text),
    readinessScore: marketingReadinessScore(ai).score,
    aiFindings: ai.map((f) => f.id).filter((v, i, a) => a.indexOf(v) === i),
    aiCrawlerBlocks: ai.filter((f) => f.id.startsWith("ai-crawler"))
      .map((f) => f.text.split(" is ")[0]),
  };
}
