// The live proof: each case in three forms, `node run.mjs <case> <n>`;
// every call passes the usage gateway and the message sent is filed.
import fs from "node:fs";
import path from "node:path";
import { spawnClaude } from "../../tools/lib/claude-spawn.mjs";
import { gatedCommand, withUsage } from "../../tools/lib/usage.mjs";
import { claudeUnits } from "../../tools/lib/prompt-cache.mjs";
import { takeFollowed } from "../../tools/lib/actions.mjs";
import { loopConfig, loopModels } from "../../tools/lib/gen-loop-config.mjs";
import { CASES } from "./cases.mjs";
import { formsOf } from "./forms.mjs";

export const WORK = process.env.PROOF_DIR;
const aliasOf = (m) => /opus/.test(m) ? "opus" : "sonnet";

function cli(model, system, message) {
  return new Promise((resolve, reject) => {
    const p = spawnClaude(["-p", "--model", aliasOf(model),
      "--input-format", "stream-json", "--output-format", "stream-json",
      "--verbose", "--tools", "", "--no-session-persistence",
      "--system-prompt", system]);
    let out = "", err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => {
      const line = out.split("\n").filter((l) => l.includes('"result"'))
        .map((l) => { try { return JSON.parse(l); } catch { return null; } })
        .findLast((j) => j?.type === "result");
      if (line && !line.is_error) return resolve(line);
      reject(new Error(`claude ${code}: ${(line?.result ?? err)
        .slice(-300)}`));
    });
    p.stdin.end(`${JSON.stringify({ type: "user", message: { role: "user",
      content: [{ type: "text", text: message }] } })}\n`);
  });
}

/** One metered call; a code ban the answer breaks is kept, not lost. */
export async function ask({ role, service, step, system, message, model }) {
  let got;
  const meta = { model, followed: null, breaches: [] };
  const ctx = { job: "INT-w-pool-use", step, role, service,
    root: path.join(WORK, "jobs") };
  try {
    await withUsage(ctx, () => gatedCommand({ provider: "anthropic", model,
      estimateUsd: 1 }, async () => {
      const j = await cli(model, system, message);
      const t = takeFollowed(j.result);
      got = t.text; meta.followed = t.followed;
      meta.costUsd = j.total_cost_usd;
      meta.units = claudeUnits(j.usage);
      return { text: t.text, costUsd: j.total_cost_usd, units: meta.units,
        requestId: j.session_id };
    }));
  } catch (e) {
    if (got === undefined) throw e;
    meta.breaches = e.faults ?? [e.message];
  }
  return { text: got, ...meta };
}

if (process.argv[1].endsWith("run.mjs")) {
  const [id, n = "1", only = "abc"] = process.argv.slice(2);
  const c = CASES.find((x) => x.id === id);
  const f = formsOf(c);
  const model = loopModels(loopConfig()).draft;
  for (const form of only.split("")) {
    const r = await ask({ role: c.role, service: c.service,
      step: `${id}-${form}-${n}`, model, ...f[form] });
    fs.writeFileSync(path.join(WORK, `${id}-${form}${n}.json`),
      JSON.stringify({ ...r, systemChars: f[form].system.length,
        messageChars: f[form].message.length }, null, 1));
    fs.writeFileSync(path.join(WORK, `${id}-${form}.sent.txt`),
      `=== SYSTEM ===\n${f[form].system}\n=== MESSAGE ===\n`
      + f[form].message);
    console.log(id, form, n, r.costUsd, JSON.stringify(r.units),
      r.breaches.length);
  }
}
