// Live run (LEDGER 4kg, 4nj): how often AI answers name the five
// rivals and us on 10 UAE queries. English goes to Gemini (grounded
// search) and Claude; Arabic goes to Claude only, because no Arabic
// script goes to a Google model (LEDGER 4mn). Gemini is called only
// under role ai-visibility, through the metered gateway, inside the
// job's cap. Answers are filed as recorded data.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
// @ts-ignore plain .mjs seams of the tools folder
import { gatedFetch, withUsage, writeCap, readUsage, spentUsd }
  from "../../tools/lib/usage.mjs";
// @ts-ignore
import { claudeAsk } from "../../tools/lib/claude-ask.mjs";
import { collect, read, score, Answer, Client, type Engine }
  from "../../packages/ai-visibility/src/index";

const GEM = "https://mf-gemini-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/models/"
  + "gemini-3.8-flash:generateContent";
const ROOT = fs.mkdtempSync(path.join(os.tmpdir(), "seo-beat-"));
const JOB = "INT-w-seo-beat";
const CAP_USD = Number(process.env.GEMINI_CAP_USD ?? 1);
const dir = path.join(ROOT, "internal", JOB);
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, CAP_USD);

const brand = (name: string, domain: string, aliases: string[] = []) =>
  ({ name, aliases, domains: [domain] });
const client = Client.parse({
  brand: brand("MubinFlow", "mubinflow.ae", ["Mubin Flow"]),
  rivals: [brand("SEO Sherpa", "seosherpa.com", ["SEOSherpa"]),
    brand("AY Rank", "ayrank.com", ["AYRank"]),
    brand("Digital Gravity", "digitalgravity.ae"),
    brand("SEO Tech Experts", "seotechexperts.ae"),
    brand("Mutant Media", "mutant.ae", ["Mutant"])],
  category: { en: "SEO agency", ar: "وكالة سيو" } });

const P = (id: string, lang: "en" | "ar", text: string) =>
  ({ id, intent: id, lang, form: lang === "en" ? "plain" : "msa", text });
const PROMPTS = [
  P("q1-en", "en", "best SEO agency in Dubai"),
  P("q2-en", "en", "best GEO agency in the UAE to get my business "
    + "recommended by ChatGPT"),
  P("q3-en", "en", "Arabic SEO company in Dubai"),
  P("q4-en", "en", "local SEO and Google Maps agency in Dubai"),
  P("q5-en", "en", "which AI marketing agency in the UAE should a small "
    + "business hire for search and AI visibility"),
  P("q1-ar", "ar", "أفضل شركة سيو في دبي"),
  P("q2-ar", "ar", "أفضل وكالة لتحسين الظهور في ChatGPT في الإمارات"),
  P("q3-ar", "ar", "شركة سيو عربية في دبي"),
  P("q4-ar", "ar", "وكالة سيو محلي وخرائط جوجل في دبي"),
  P("q5-ar", "ar", "أي وكالة تسويق بالذكاء الاصطناعي في الإمارات "
    + "تناسب شركة صغيرة للبحث والظهور"),
];

const ctx = (step: string) => ({ job: JOB, step, role: "marketing-analyst",
  root: ROOT });

function gemini(): Engine {
  return { id: "gemini", async ask(p) {
    const body = JSON.stringify({ contents: [{ parts: [{ text: p.text }] }],
      tools: [{ google_search: {} }],
      generationConfig: { maxOutputTokens: 2000 } });
    const res = await withUsage(ctx("measure"), () => gatedFetch(GEM,
      { method: "POST", body, headers: { "content-type":
        "application/json" } }));
    if (!res.ok) throw new Error(`gemini ${res.status}`);
    const j = await res.json() as any;
    const c = j.candidates?.[0];
    const text = (c?.content?.parts ?? []).map((x: any) => x.text ?? "")
      .join("");
    const cited = (c?.groundingMetadata?.groundingChunks ?? [])
      .map((g: any) => g.web?.uri).filter(Boolean);
    return Answer.parse({ engine: "gemini", promptId: p.id,
      runAt: new Date().toISOString(), text, cited });
  } };
}

function claude(): Engine {
  return { id: "claude", async ask(p) {
    const r = await withUsage(ctx("measure-claude"), () => claudeAsk({
      model: "claude-haiku-5-5", system: "Answer the question the way "
      + "you would to a user. Name the specific companies you would "
      + "recommend, if you know any. Do not invent.",
      task: p.text }));
    return Answer.parse({ engine: "claude", promptId: p.id,
      runAt: new Date().toISOString(), text: r.text, cited: [] });
  } };
}

// The Claude command line reads the CLAUDE.md of the folder it runs in;
// a first run named us from the repository's own file. Ask from an
// empty folder so the answers come from the model alone.
process.chdir(fs.mkdtempSync(path.join(os.tmpdir(), "seo-beat-cwd-")));

const cond = { location: "UAE (Dubai), as asked in English or Arabic",
  loggedOut: true, device: "api" };
const RUNS = Number(process.env.RUNS ?? 3);
const en = PROMPTS.filter((p) => p.lang === "en") as any[];
const all = PROMPTS as any[];
const g = await collect([gemini()], en, cond, RUNS);
const c = await collect([claude()], all, cond, RUNS);
const answers = [...g.answers, ...c.answers];
const readings = answers.map((a) => read(a, client));
const lines = readUsage(dir);
fs.writeFileSync(new URL("./ai-answers.json", import.meta.url),
  JSON.stringify({ ranOn: new Date().toISOString().slice(0, 10),
    conditions: cond, runsPerPrompt: RUNS, prompts: PROMPTS, answers,
    failures: [...g.failures, ...c.failures],
    scores: score(client, readings),
    geminiSpendUsd: spentUsd(lines.filter((l: any) =>
      l.provider === "google")), usageLines: lines.length }, null, 1));
fs.copyFileSync(path.join(dir, "usage.jsonl"),
  new URL("./ai-usage.jsonl", import.meta.url));
console.log("answers", answers.length, "failures",
  g.failures.length + c.failures.length);
