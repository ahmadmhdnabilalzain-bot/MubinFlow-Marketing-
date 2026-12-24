// `node --import tsx tools/step-tools.mjs [--write]`: the table of what
// every step asks and the tool that does it, and the check that fails
// when a step asks for something no reachable tool does.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { stepFaults, stepRows, stepTable } from "./lib/step-tools.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const TABLE = "docs/step-tools.md";

export async function loadStepData(root = path.resolve(HERE, "..")) {
  const json = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
  const load = (f) => import(pathToFileURL(path.join(root, f)).href);
  const { toolNamesFor } = await load("packages/runner/src/subsets.ts");
  const { RULES } = await load("packages/runner/src/tool-rules.ts");
  const c = await load("packages/contract/src/index.ts");
  // who the tool host lets call a tool, where a loop shows it to a role
  // the step rules leave out
  const host = { web_capture: c.MARKETING_WEB_CAPTURE_CALLERS,
    order_pictures: c.MARKETING_MATERIAL_CALLERS };
  return { root, needs: json("org/step-needs.json"),
    artifacts: json("org/artifacts.json").artifacts,
    services: json("org/services.json"), contractTools: Object.keys(RULES),
    // a loop shows its tools to any role: the host still refuses a role
    // a tool's rule does not list
    toolNames: (agent, t) => toolNamesFor(root, agent, t).filter((n) =>
      !RULES[n].roles || (host[n] ?? RULES[n].roles).includes(agent)
      || (RULES[n].also ?? []).some((x) => x.roles.includes(agent))) };
}

export async function main(argv) {
  const d = await loadStepData();
  const rows = stepRows(d);
  const table = stepTable(d, rows);
  const file = path.join(d.root, TABLE);
  if (argv.includes("--write")) fs.writeFileSync(file, table);
  const faults = stepFaults(d, rows);
  if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== table) {
    faults.push(`${TABLE} is stale: run with --write`);
  }
  for (const f of faults) console.log(`FAULT ${f}`);
  console.log(faults.length ? `step-tools: ${faults.length} fault(s)`
    : `step-tools: ${rows.length} rows, ${d.needs.gaps.length} known gaps`);
  return faults.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  process.exitCode = await main(process.argv.slice(2));
}
