// Live checks of the domain guides (LEDGER 4kg, 4ne, 4nf). Claude only,
// through tools/lib/claude-ask.mjs (metered by tools/lib/usage.mjs).
//   node lab/w-guide-pdf/live.mjs read          every masked picture
//   node lab/w-guide-pdf/live.mjs walk <round>  a novice walks each PDF
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { claudeAsk } from "../../tools/lib/claude-ask.mjs";
import { withUsage, writeCap } from "../../tools/lib/usage.mjs";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const MASKED = path.join(HERE, "../../packages/domain-connect/screens/masked");
const PDFS = path.join(HERE, "pdf");
const OUT = path.join(HERE, "live");
const JOBS = path.join(os.tmpdir(), "guide-pdf-jobs");
const JOB = "INT-w-guide-pdf";
fs.mkdirSync(OUT, { recursive: true });
writeCap(path.join(JOBS, "internal", JOB), 6);
const ctx = (step) => ({ job: JOB, step, role: "operations-manager",
  root: JOBS });

async function readPictures() {
  const files = fs.readdirSync(MASKED).filter((f) => f.endsWith(".png"));
  const log = [];
  for (const f of files.sort()) {
    const r = await withUsage(ctx(`read-${f}`), () => claudeAsk({
      model: "claude-haiku-5-5", system: "You read pictures exactly.",
      task: "List every domain name (like name.com or name.ae) and every "
        + "calendar date you can read in this picture. Answer as two "
        + "lines: DOMAINS: a, b or none. DATES: a, b or none.",
      files: [{ name: f, bytes: fs.readFileSync(path.join(MASKED, f)) }] }));
    log.push({ file: f, answer: r.text.trim(), costUsd: r.costUsd,
      model: r.model });
    console.log(`${f}: ${r.text.trim().replace(/\n/g, " | ")}`);
  }
  fs.writeFileSync(path.join(OUT, "read-masked.json"),
    `${JSON.stringify(log, null, 1)}\n`);
}

const NOVICE = "You are a small-business owner who has never touched a "
  + "domain or DNS panel. You can read English and look at pictures. You "
  + "cannot ask anyone. You do exactly what the guide says and nothing "
  + "else.";

function pageFiles(pdf) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "walk-"));
  execFileSync("pdftoppm", ["-r", "80", "-png", pdf, path.join(dir, "p")]);
  const text = execFileSync("pdftotext", ["-layout", pdf, "-"],
    { encoding: "utf8" });
  const pages = fs.readdirSync(dir).sort().map((n, i) => ({
    name: `page ${i + 1}.png`, bytes: fs.readFileSync(path.join(dir, n)) }));
  return { text, pages };
}

async function walk(round) {
  const out = [];
  for (const id of ["cloudflare", "godaddy", "tasjeel"]) {
    const { text, pages } = pageFiles(path.join(PDFS, `${id}-en.pdf`));
    const r = await withUsage(ctx(`walk-${round}-${id}`), () => claudeAsk({
      model: "claude-sonnet-5-5", system: NOVICE, files: pages,
      task: `Here is the text of a guide, then its pages as pictures.\n\n`
        + `${text}\n\nWalk each numbered step in order. For each step say, in `
        + "one line, what you would do. If you would have to guess "
        + "anything (a word you do not know, a button or box you cannot "
        + "find in the picture, two things to do, or not knowing what "
        + "you should see), write a line GUESS: step N - the reason. At "
        + "the very end write GUESSES: none if you had no guess, or "
        + "GUESSES: n with the count." }));
    fs.writeFileSync(path.join(OUT, `walk-${round}-${id}.md`), r.text);
    out.push({ id, costUsd: r.costUsd, model: r.model,
      guesses: (r.text.match(/^GUESS:/gm) ?? []).length,
      final: /GUESSES:\s*(.*)$/m.exec(r.text)?.[1] ?? "missing" });
    console.log(id, JSON.stringify(out.at(-1)));
  }
  fs.writeFileSync(path.join(OUT, `walk-${round}.json`),
    `${JSON.stringify(out, null, 1)}\n`);
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === "read") await readPictures();
else if (cmd === "walk") await walk(arg ?? "1");
else throw new Error("usage: live.mjs read | walk <round>");
fs.copyFileSync(path.join(JOBS, "internal", JOB, "usage.jsonl"),
  path.join(OUT, `usage-${cmd}${arg ?? ""}.jsonl`));
