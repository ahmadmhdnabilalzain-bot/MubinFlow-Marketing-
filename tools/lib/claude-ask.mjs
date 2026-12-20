// One metered Claude call that may carry pictures (LEDGER 4na, 4nb):
// the seat of every judge and reader that once sat on Gemini. The call
// is the Claude command line with stream-json input, so a picture goes
// as an image block; it passes the usage gateway (`gatedCommand`): a
// job and a step, refused past the job's cap, one usage line with the
// model and the cost the command reports. A film is never sent, and
// never read as stills (LEDGER 4or): the judge is given its motion note
// and measured figures (tools/lib/motion-notes.mjs); a film with no
// valid note is a gap and the call is not made. The one picture a film
// may add (4ox, 4na): a crop of each Arabic caption Gemini marked.
import path from "node:path";
import { spawnClaude } from "./claude-spawn.mjs";
import { arabicCrops, isFilmName } from "./motion-crops.mjs";
import { judgeText, noteFor } from "./motion-notes.mjs";
import { withKnowledge } from "./model-door.mjs";
import { gatedCommand } from "./usage.mjs";
import { isWarm, markWarm } from "./prefix-warmth.mjs";
import { callCapUsd, estimateSeatUsd, seatCostProblem } from
  "./seat-cost.mjs";

/** What one call is held at against the cap, by model (the first runs:
 * Opus 0.065, Sonnet 0.03 a call, doubled; pictures add to it). */
export const ESTIMATE_USD = { opus: 0.3, sonnet: 0.12, haiku: 0.04 };
export const aliasOf = (m) => /opus/.test(m) ? "opus"
  : /haiku/.test(m) ? "haiku" : "sonnet";
const KINDS = { ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif" };

/** The content blocks of one message: each file named, then shown. A
 * film is given as its note and figures; no note throws a gap. */
export function contentOf(task, files = [], notesRoot) {
  const blocks = [];
  const show = (f, type) => {
    blocks.push({ type: "text", text: `[${f.name}]` }, { type: "image",
      source: { type: "base64", media_type: type,
        data: Buffer.from(f.bytes).toString("base64") } });
  };
  for (const f of files) {
    const type = f.type ?? KINDS[path.extname(f.name).toLowerCase()];
    if (type) show(f, type);
    else if (isFilmName(f.name)) {
      const note = noteFor(f.bytes, f.name, notesRoot);
      blocks.push({ type: "text", text: judgeText(f.name, note) });
      for (const c of arabicCrops(f.bytes, f.name, note)) show(c, c.type);
    } else throw new Error(`${f.name}: not a picture or a film`);
  }
  return [...blocks, { type: "text", text: task }];
}

function run(alias, system, content) {
  return new Promise((resolve, reject) => {
    const args = ["-p", "--model", alias, "--input-format", "stream-json",
      "--output-format", "stream-json", "--verbose", "--tools", "",
      "--no-session-persistence",
      // the judge reads what it is sent, not the machine's plugins
      // (they added about 300 thousand tokens to every call)
      "--disable-slash-commands", "--strict-mcp-config"];
    if (system) args.push("--system-prompt", system);
    const p = spawnClaude(args);
    let out = ""; let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (c) => {
      const line = out.split("\n").filter((l) => l.includes('"result"'))
        .map((l) => { try { return JSON.parse(l); } catch { return null; } })
        .findLast((j) => j?.type === "result");
      if (line) return resolve(line);
      reject(new Error(`claude exited ${c}: ${(err || out).slice(-300)}`));
    });
    p.stdin.end(`${JSON.stringify({ type: "user", message: { role: "user",
      content } })}\n`);
  });
}

/** The door's prefix and whether the API's cache holds it now. */
const warmth = (k) => ({ prefix: k.prefix, warm: isWarm(k.prefix) });

/** One call: { text, costUsd, model }. Throws when the model that
 * answered is not the one asked for. Needs `withUsage` around it. */
export async function claudeAsk({ model, system = "", task, files = [],
  step }) {
  const alias = aliasOf(model);
  const content = contentOf(task, files);
  return gatedCommand({ provider: "anthropic", model, query: task,
    stepKind: step === "review" ? "review" : "make",
    estimateUsd: (k) => estimateSeatUsd(alias, withKnowledge(system, k),
      task, files.length, warmth(k)) }, async (k) => {
    const full = withKnowledge(system, k);
    // the cap of a call, held before it is made (LEDGER 4td)
    const over = seatCostProblem(alias, full, task, callCapUsd(),
      files.length, warmth(k));
    if (over) throw new Error(`seat spend refused: ${over}`);
    const j = await run(alias, full, content);
    if (j.is_error) throw new Error(`claude failed: ${j.result}`);
    markWarm(k.prefix);
    const served = Object.keys(j.modelUsage ?? {});
    const at = served.find((m) => m.startsWith(model.replace(/\[.*$/, "")));
    if (!at) throw new Error(`asked for ${model}, served by ${served}`);
    const u = j.usage ?? {};
    return { text: j.result, costUsd: j.total_cost_usd ?? 0, model: at,
      requestId: j.session_id, units: { tokensIn: (u.input_tokens ?? 0)
        + (u.cache_creation_input_tokens ?? 0)
        + (u.cache_read_input_tokens ?? 0),
      tokensOut: u.output_tokens ?? 0,
      cacheRead: u.cache_read_input_tokens ?? 0,
      cacheWrite: u.cache_creation_input_tokens ?? 0 } };
  });
}
