// The usage report (LEDGER 4la), the operations manager's own reading
// of a job's usage.jsonl: totals by step, role, provider and model,
// the calls whose cost is unknown, and a check against the balance a
// provider shows, where it shows one. Prints the body of the artifact
// `usage-report` in the order of its template.
//   node tools/usage-report.mjs --job C-0001-J001 [--root jobs-root]
//     [--at step|delivery] [--step artifact] [--balance] [--out file]
import 'tsx';
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  gatedFetch, heldUsd, jobDir, mayBeCharged, readCap, readUsage,
} from "./lib/usage.mjs";

const num = (n) => Number(n.toFixed(6)).toString();

/** Calls, known cost and unknown calls, grouped by a field. */
export function groupBy(lines, key) {
  const by = new Map();
  for (const l of lines) {
    const k = typeof key === "function" ? key(l) : l[key];
    const g = by.get(k) ?? { name: k, calls: 0, costUsd: 0, unknown: 0 };
    g.calls++;
    if (typeof l.costUsd === "number") g.costUsd += l.costUsd;
    else g.unknown++;
    by.set(k, g);
  }
  return [...by.values()].sort((a, b) => (a.name < b.name ? -1 : 1));
}

/** The figures of a report, from the lines of a job's usage file. */
export function summarise(lines, capUsd) {
  const unknown = lines.filter((l) => l.costUsd === "unknown");
  const costUsd = lines.reduce((a, l) => a + (typeof l.costUsd
    === "number" ? l.costUsd : 0), 0);
  return { calls: lines.length, costUsd, unknown, capUsd,
    held: heldUsd(lines),
    byStep: groupBy(lines, "step"), byRole: groupBy(lines, "role"),
    byProvider: groupBy(lines, "provider"),
    byModel: groupBy(lines, "model") };
}

const table = (title, rows) => [`## ${title}`, "",
  "| Name | Calls | Cost (USD) | Unknown calls |",
  "|------|-------|------------|---------------|",
  ...rows.map((r) => `| ${r.name} | ${r.calls} | ${num(r.costUsd)} `
    + `| ${r.unknown} |`), ""];

function unknownTable(unknown) {
  return ["## Unknown cost", "",
    "| Request id | Step | Provider | Outcome | Reason |",
    "|------------|------|----------|---------|--------|",
    ...unknown.map((l) => `| ${l.requestId} | ${l.step} | ${l.provider} `
      + `| ${l.outcome} | status ${l.status ?? "none"}; ${mayBeCharged(l)
        ? "may be charged, the cap holds its estimate"
        : "turned away before any work, nothing held"} |`), ""];
}

/** What a provider shows of its balance: a reading or a reason. */
export async function readBalance(provider, units) {
  try {
    if (provider === "elevenlabs") {
      const r = await gatedFetch(
        "https://api.elevenlabs.io/v1/user/subscription");
      if (!r.ok) {
        return { reading: `HTTP ${r.status}: the key reads no account`,
          match: "not-exposed" };
      }
      const j = await r.json();
      const ours = units.characters ?? 0;
      return { reading: `${j.character_count} of ${j.character_limit} `
        + "characters used on the whole account",
      match: j.character_count === ours ? "matches" : "differs" };
    }
    if (provider === "runpod") {
      const r = await gatedFetch("https://api.runpod.io/graphql", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ query: "{ myself { clientBalance } }" }) });
      const j = await r.json();
      return { reading: `balance USD ${j.data?.myself?.clientBalance}`,
        match: "not-exposed" };
    }
  } catch (e) {
    return { reading: `not read: ${e.message}`, match: "not-exposed" };
  }
  return { reading: "the provider shows no balance to this tool",
    match: "not-exposed" };
}

async function balanceTable(s, lines, check) {
  const rows = [];
  for (const p of s.byProvider) {
    const units = lines.filter((l) => l.provider === p.name)
      .reduce((a, l) => ({ characters: (a.characters ?? 0)
        + (l.units?.characters ?? 0) }), {});
    const b = check ? await readBalance(p.name, units)
      : { reading: "not read (run with --balance)", match: "not-exposed" };
    rows.push(`| ${p.name} | ${num(p.costUsd)} | ${b.reading} | ${b.match} `
      + `| ${b.match === "differs" ? "the account total includes other "
        + "jobs" : "-"} |`);
  }
  return ["## Balance check", "",
    "| Provider | Our total (USD) | Provider reading | Match | Note |",
    "|----------|-----------------|------------------|-------|------|",
    ...rows, ""];
}

/** The report as Markdown, in the order of the template. */
export async function renderReport(a, lines, capUsd) {
  const s = summarise(lines, capUsd);
  const first = lines[0]?.at ?? "-", last = lines.at(-1)?.at ?? "-";
  const when = (t) => t.slice(0, 16).replace("T", " ");
  // no cap (4ys) is not a cap of nothing; a call that may have been
  // charged counts at its estimate
  const within = capUsd === null || s.held <= capUsd;
  return [
    "## Scope", "", `- Job: ${a.job}`, `- At: ${a.at}`,
    `- Step: ${a.at === "delivery" ? "delivery" : a.step}`,
    `- From: ${when(first)} (UAE time)`, `- To: ${when(last)} (UAE time)`,
    "", "## Totals", "", `- Calls: ${s.calls}`,
    `- Cost (USD): ${num(s.costUsd)}`,
    `- Unknown calls: ${s.unknown.length}`,
    `- Cap (USD): ${capUsd === null ? "none" : num(capUsd)}`, "",
    ...table("By step", s.byStep), ...table("By role", s.byRole),
    ...table("By provider", s.byProvider), ...table("By model", s.byModel),
    ...unknownTable(s.unknown), ...await balanceTable(s, lines, a.balance),
    "## Verdict", "", `- Within cap: ${within ? "yes" : "no"}`,
    `- Unknown to resolve: ${s.unknown.length}`,
    "- Note: written from the usage file; no line was left out.", "",
  ].join("\n");
}

function args(argv) {
  const a = { at: "step", balance: false };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--balance") a.balance = true;
    else if (["--job", "--root", "--at", "--step", "--out"].includes(k)) {
      a[k.slice(2)] = argv[++i];
    } else throw new Error(`unknown argument ${k}`);
  }
  if (!a.job) throw new Error("--job is required");
  a.root ??= process.env.MF_JOBS_ROOT;
  if (!a.root) throw new Error("--root or MF_JOBS_ROOT is required");
  return a;
}

async function main() {
  const a = args(process.argv.slice(2));
  const dir = jobDir(a.root, a.job);
  if (!dir || !fs.existsSync(dir)) throw new Error(`no folder for ${a.job}`);
  const text = await renderReport(a, readUsage(dir), readCap(dir));
  if (a.out) {
    fs.mkdirSync(path.dirname(path.resolve(a.out)), { recursive: true });
    fs.writeFileSync(a.out, text);
    console.log(`wrote ${a.out}`);
  } else console.log(text);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
