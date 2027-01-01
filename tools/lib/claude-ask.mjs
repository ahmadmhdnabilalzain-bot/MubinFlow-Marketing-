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
import { noteHanded } from './handed-files.mjs';
import path from "node:path";
import { spawnClaude } from "./claude-spawn.mjs";
import { faultOf, noAnswer, quietLimit } from "./seat-silence.mjs";
import { killOnStop, turnBeat } from "./turn-stop.mjs";
import { takenFrom } from "./claude-pair.mjs";
import { arabicCrops, isFilmName } from "./motion-crops.mjs";
import { judgeText, noteFor } from "./motion-notes.mjs";
import { withKnowledge } from "./model-door.mjs";
import { asDecided, chatFirst } from "./ruling-case.mjs";
import { deciding } from "./ruling-model.mjs";
import { accepts, answered, doorIn } from "./paid-answers.mjs";
import { gatedCommand, usageContext } from "./usage.mjs";
import { askedIn, openAsk } from "./open-talk.mjs";
import { pointed } from "./talk-door.mjs";
import { unnamedProblem } from "./call-name.mjs";
import { findingsOnly, isBlindRead, isRuleRead } from "./rule-door.mjs";
import { isWarm } from "./prefix-warmth.mjs";
import { leadCache } from "./cache-lead.mjs";
import { guidesText } from "./stable-guides.mjs";
import { unstable } from "./stable-mark.mjs";
import { claudeUnits } from "./prompt-cache.mjs";
import { estimateSeatTokens, estimateSeatUsd } from
  "./seat-cost.mjs";

/** [major, minor] of a model id; a date suffix is not a minor. */
const release = (m) => /^claude-[a-z]+-(\d+)(?:-(\d{1,2})(?!\d))?/.exec(m)
  ?.slice(1).map((n) => Number(n ?? 0));
const notOlder = (a, b) => !!a && !!b && (a[0] - b[0] || a[1] - b[1]) >= 0;

// a release id: family, version, maybe a date and a window suffix
const RELEASE = /^claude-[a-z]+-\d+(-\d{1,2})?(-\d{8})?(\[[^\]]*\])?$/;
const sameId = (m, want) => {
  const id = m.replace(/\[[^\]]*\]$/, '');
  return id === want || id.replace(/-\d{8}$/, '') === want;
};

/** For reading a FILED record only: does the model it names count for a
 * seat asked as `model`: the same id (maybe dated or with a window
 * suffix) or a newer release of the family. A live answer is held to the
 * exact model (claude-pair takenFrom), never to this. */
export function servedAs(model, served) {
  const want = String(model).replace(/\[.*$/, '');
  const exact = served.find((m) => sameId(m, want));
  if (exact) return exact;
  const fam = /^(claude-[a-z]+)-/.exec(want)?.[1];
  return fam ? served.find((m) => m.startsWith(`${fam}-`) && RELEASE.test(m)
    && notOlder(release(m), release(want))) : undefined;
}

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

function run(model, system, content, started = () => {}) {
  return new Promise((resolve, reject) => {
    const args = ["-p", "--model", model, "--input-format", "stream-json",
      "--output-format", "stream-json", "--verbose", "--tools", "",
      "--no-session-persistence",
      // the judge reads what it is sent, not the machine's plugins
      // (they added about 300 thousand tokens to every call)
      "--disable-slash-commands", "--strict-mcp-config",
      "--setting-sources", "local"];
    if (system) args.push("--system-prompt", system);
    // its own process group: a hung seat is killed with all it started
    const p = spawnClaude(args, { group: true });
    killOnStop(p);
    const limit = quietLimit(p, reject);
    const beat = turnBeat();
    let out = ""; let err = "";
    p.stdout.on("data", (d) => {
      out += d;
      beat();
      limit.heard();
      if (out.includes('"type":"assistant"')) started();
    });
    p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => {
      limit.off();
      reject(e);
    });
    p.on("close", (c) => {
      limit.off();
      const lines = out.split("\n").map((l) => {
        try { return JSON.parse(l); } catch { return null; }
      });
      const line = lines.findLast((j) => j?.type === "result");
      if (!line) {
        return reject(new Error(
          `claude exited ${c}: ${(err || out).slice(-300)}`));
      }
      if (!line.is_error) return resolve(line);
      reject(faultOf(`claude failed: ${line.result}`, {
        status: line.api_error_status,
        type: lines.findLast((j) => j?.type === "assistant")?.error }));
    });
    // a seat that ended before reading leaves the pipe broken: its close
    // says what happened, and nothing else here ends with it
    p.stdin.on("error", () => {});
    p.stdin.end(`${JSON.stringify({ type: "user", message: { role: "user",
      content } })}\n`);
  });
}

/** The text of this call the API's cache holds now: the whole system
 * text, or the rules prefix alone, or nothing. */
function warmth(k, system, model) {
  const at = (text) => isWarm(text, Date.now(), model);
  return at(system) ? { prefix: system, warm: true }
    : { prefix: k.prefix, warm: at(k.prefix) };
}

/** One seat call: { text, costUsd, model }. `read(text)` is the caller's
 * reading of the answer: the paid door files the answer only when it
 * returns well (not false or nothing, no throw). Throws when the model that
 * answered is not the one asked for. Needs `withUsage` around it. The
 * seat may ask colleagues first (open-talk.mjs).
 * `guides`: repository files every call of this step reads whole; they
 * go in the cached system text, once. Stable text given in `system`
 * after stable-mark.mjs's mark is cached the same way, and is not read
 * for the call's actions. */
export function claudeAsk(o) {
  noteHanded(o.files);
  const why = unnamedProblem(o);
  if (why) return Promise.reject(new Error(why));
  const send = () => openAsk(asDecided(o), pointed(askOnce,
    () => usageContext().role));
  // a ruling is sent after the app's chat is written again (5dp)
  return deciding() ? chatFirst(send) : send();
}

/** The one metered call; `invite` tells the seat it may ask. */
async function askOnce({ model, system = "", task, files = [],
  step, actions, actionText, notesRoot, guides = [], maker, queries,
  cardWrite, invite, channel, work, read }) {
  doorIn();
  const alias = aliasOf(model);
  // a rule read goes with its own rules only, a blind read with
  // nothing but its line (rule-door.mjs)
  const shape = { system, task, files, guides };
  const rules = isRuleRead(shape);
  const ruleRead = rules || isBlindRead(shape) ? shape : undefined;
  // a maker's write carries its own guides only (maker-write.mjs)
  const makerWrite = maker ? { system, task, files, guides, maker }
    : undefined;
  const own = ruleRead ?? makerWrite;
  // the invite is the same bytes for a role: it stays in the cache
  const told = invite ? `${invite}\n\n${system}` : system;
  const systemOf = (k) => {
    if (!own) return withKnowledge(told, k, guidesText(guides, k));
    return k.prefix ? `${k.prefix}\n${told}` : told;
  };
  const passages = (k) => (own ? task : task);
  // a run of several pages reads one text for its actions, so each of
  // its calls is given the same guides and passages
  const acted = queries ? queries.join("\n") : task;
  let accept = () => {};
  let reject = () => {};
  let returned = () => {};
  const out = await gatedCommand({ provider: "anthropic", model,
    query: task, queries,
    named: { channel, work },
    ...(cardWrite ? { cardWrite: { system, files, guides } } : {}),
    actions, actionText: actionText ?? `${unstable(system)}
${acted}`,
    stepKind: ["review", "rank"].includes(step) ? "review" : "make",
    askStep: step, ruleRead, makerWrite,
    estimateUsd: (k) => { const full = systemOf(k);
      return estimateSeatUsd(alias, full, passages(k),
        files.length, warmth(k, full, model)); },
    expectTokensIn: (k) => estimateSeatTokens(systemOf(k),
      passages(k), files.length) }, async (k) => {
    const full = systemOf(k);
    // no cap holds a call (LEDGER 4ui): its cost is logged against the
    // estimate and a call over it is flagged
    const content = contentOf(passages(k), files,
      notesRoot);
    // the request is whole here: an accepted answer to it is not rebought
    const door = await answered({ model, task, system: full, content,
      channel, work, step }, () => leadCache([k.prefix, full], model,
      (started) => run(model, full, content, started)),
    (got) => Boolean(takenFrom(model, Object.keys(got.modelUsage ?? {}))));
    const j = door.got;
    ({ accept, reject, returned } = door);
    const served = Object.keys(j.modelUsage ?? {});
    const at = takenFrom(model, served);
    // nothing but space is no answer
    if (!String(j.result ?? "").trim()) {
      throw noAnswer("claude gave an empty answer");
    }
    const text = rules ? findingsOnly(j.result) : j.result;
    return { text, costUsd: j.total_cost_usd ?? null, model: at,
      requestId: j.session_id, units: { ...claudeUnits(j.usage),
        // the pictures the call carried, for the usage line (fix-seat-sees)
        images: content.filter((b) => b.type === 'image').length } };
  });
  // filed only now: the door's own checks of the answer have passed too.
  // A seat's question to a colleague is read by the open talk itself
  if ((invite && askedIn(out.text))
    || await accepts(read, out.text)) accept();
  else if (read) reject();
  returned();
  return out;
}
