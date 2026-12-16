// A judgement from Gemini 4 Carbon, for a role of the agency.
//   node --import tsx tools/gemini-review.mjs --role creative-director
//     --task task.md [--kit route|picture|render|film|sound|web]
//     [--business read.md] [--frameworks a.md,b.md] [--media f1 f2 ...]
//     --out review.md
// The system text is the role's SKILL.md plus, in this order: the
// business read (--business), the files of a kit (--kit; the lists
// are in skills/<role>/review-kits.md, paths relative to skills/)
// and the named framework files (a bare name is looked up in
// skills/<role>/frameworks/). A kit or file that is missing refuses
// the call. The output file holds the answer verbatim, then the
// files sent, the model, the token counts and the cost (a line over
// 80 characters is broken at a space; no word changes). No key is
// read: the relay holds it. Behind a proxy that injects the key, run
// with NODE_USE_ENV_PROXY=1 so that Node's fetch goes through it.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_RELAY = "https://mf-gemini-relay.mubinflow.workers.dev";

export function parseArgs(argv) {
  const a = { media: [], frameworks: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--media") {
      while (i + 1 < argv.length && !argv[i + 1].startsWith("--")) {
        a.media.push(argv[++i]);
      }
    } else if (k === "--frameworks") {
      a.frameworks = (argv[++i] ?? "").split(",").filter(Boolean);
    } else if (["--role", "--task", "--out", "--kit", "--business"]
      .includes(k)) {
      a[k.slice(2)] = argv[++i];
    } else throw new Error(`unknown argument ${k}`);
  }
  for (const k of ["role", "task", "out"]) {
    if (!a[k]) throw new Error(`--${k} is required`);
  }
  return a;
}

function frameworkPath(role, name) {
  if (fs.existsSync(name)) return name;
  const p = path.join(ROOT, "skills", role, "frameworks", name);
  if (fs.existsSync(p)) return p;
  throw new Error(`framework not found: ${name}`);
}

/** The files of a kit, from skills/<role>/review-kits.md: the `- path`
 * lines under the `## <name>` heading. Paths are relative to skills/. */
export function kitFiles(role, name) {
  const list = path.join(ROOT, "skills", role, "review-kits.md");
  if (!fs.existsSync(list)) throw new Error(`no review kits for ${role}`);
  const kits = {};
  let cur = null;
  for (const line of fs.readFileSync(list, "utf8").split("\n")) {
    const h = /^## (\S+)\s*$/.exec(line);
    if (h) { cur = kits[h[1]] = []; continue; }
    const f = /^- (\S+\.md)\s*$/.exec(line);
    if (f && cur) cur.push(f[1]);
  }
  if (!kits[name]?.length) {
    const known = Object.keys(kits).filter((k) => kits[k].length);
    throw new Error(`unknown kit ${name} (known: ${known.join(", ")})`);
  }
  return kits[name];
}

/** The system text and the list of files in it. The role's SKILL.md
 * comes first, then the business read, the kit and the frameworks;
 * a file named twice is sent once. */
export function buildSystem(role, { frameworks = [], kit, business } = {}) {
  const skill = path.join(ROOT, "skills", role, "SKILL.md");
  if (!fs.existsSync(skill)) throw new Error(`no pack for role ${role}`);
  const items = [{ head: "", file: skill }];
  if (business) {
    if (!fs.existsSync(business)) {
      throw new Error(`business read not found: ${business}`);
    }
    items.push({ head: "Business read", file: business });
  }
  for (const rel of kit ? kitFiles(role, kit) : []) {
    const p = path.join(ROOT, "skills", rel);
    if (!fs.existsSync(p)) throw new Error(`kit file missing: ${rel}`);
    items.push({ head: "File", file: p });
  }
  for (const f of frameworks) {
    const file = frameworkPath(role, f);
    items.push({ head: `Framework: ${path.basename(file)}`, file });
  }
  const seen = new Set();
  const parts = [];
  const sent = [];
  for (const { head, file } of items) {
    const abs = path.resolve(file);
    if (seen.has(abs)) continue;
    seen.add(abs);
    const shown = path.relative(ROOT, abs);
    sent.push(shown);
    const text = fs.readFileSync(abs, "utf8");
    const title = head.startsWith("Framework") ? head
      : `${head}: ${shown}`;
    parts.push(head ? `\n\n# ${title}\n\n${text}` : text);
  }
  return { text: parts.join(""), sent };
}

/** The role's SKILL.md and the frameworks, as one system text. */
export function systemText(role, frameworks, extra = {}) {
  return buildSystem(role, { frameworks, ...extra }).text;
}

// Appended to every task: the repository keeps lines to 80 characters.
export const FORMAT_NOTE = "\n\n---\nFormat of your answer: plain "
  + "Markdown, no tables, every line at most 80 characters (break long "
  + "lines at a space; indent a list item's next line by two spaces).\n";

/** Breaks a line over 80 characters at spaces. The words, and their
 * order, are untouched; only a safety for a line the model ran long. */
export function wrapLong(text) {
  return text.split("\n").map((line) => {
    if (line.length <= 80) return line;
    const lead = /^(\s*(?:[-*]|\d+\.)?\s*)/.exec(line)[1];
    const pad = " ".repeat(lead.length);
    const out = [];
    let cur = "";
    for (const w of line.slice(lead.length).trim().split(/\s+/)) {
      const next = cur ? `${cur} ${w}` : w;
      const full = (out.length ? pad : lead) + next;
      if (cur && full.length > 80) { out.push(cur); cur = w; }
      else cur = next;
    }
    out.push(cur);
    return out.map((c, i) => (i ? pad : lead) + c).join("\n");
  }).join("\n");
}

export function reviewFile(r, model, usd, sent = []) {
  const files = sent.length
    ? `Files sent (${sent.length}):\n${sent.map((f) => `- ${f}`)
      .join("\n")}\n` : "";
  return `${wrapLong(r.text.trimEnd())}\n\n---\n\n${files}`
    + `Model: ${model}\n`
    + `Tokens: ${r.inputTokens} in, ${r.outputTokens} out, `
    + `${r.thoughtTokens} thinking\nCost: USD ${usd}\n`;
}

async function main() {
  // Loaded here so the pure parts above run without tsx (tests).
  const { fetchHttp, geminiRelay, geminiReview } = await import(
    "../packages/media-gen/src/index.ts");
  const a = parseArgs(process.argv.slice(2));
  const { text: system, sent } = buildSystem(a.role, {
    frameworks: a.frameworks, kit: a.kit, business: a.business });
  console.log(`system text: ${sent.length} files, about `
    + `${Math.round(system.length / 4)} tokens (characters / 4)`);
  const task = fs.readFileSync(a.task, "utf8") + FORMAT_NOTE;
  const files = a.media.map((f) => ({ name: path.basename(f),
    bytes: new Uint8Array(fs.readFileSync(f)) }));
  const relay = geminiRelay() ?? DEFAULT_RELAY;
  const r = await geminiReview({ http: fetchHttp, key: "", relay },
    { system, task, files });
  if (!r.ok) {
    console.error(`refused: ${r.message}`
      + (r.chargeUnknown ? " (cost unknown)" : ""));
    process.exit(1);
  }
  const usd = r.costUsd.toFixed(4);
  fs.mkdirSync(path.dirname(path.resolve(a.out)), { recursive: true });
  fs.writeFileSync(a.out, reviewFile(r, r.model, usd, sent));
  console.log(`wrote ${a.out}; cost USD ${usd} (${r.inputTokens} in, `
    + `${r.outputTokens + r.thoughtTokens} out)`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
