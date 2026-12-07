// `pilot run <folder>` drives the client in the folder as far as its
// decisions file allows, builds the page and says what waits.
// `pilot page <folder>` builds the page only.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readDecisions } from "./decisions";
import { drive } from "./driver";
import { openPilot } from "./host";
import { buildPage } from "./page";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");

async function run(folder: string) {
  const d = readDecisions(folder);
  if (!d.ok) return say(`The decisions file is not usable: ${d.message}`);
  const maxRuns = Number(process.env["MARKETING_PILOT_MAX_RUNS"] ?? "100");
  const fromEnv = Number(process.env["MARKETING_PILOT_PARALLEL"] ?? "");
  const parallel = d.decisions.parallel
    ?? (Number.isInteger(fromEnv) && fromEnv >= 1 ? fromEnv : undefined);
  const o = await openPilot({ folder, root: ROOT, maxRuns,
    sources: { ...(d.decisions.link ? { link: d.decisions.link } : {}),
      ...d.decisions.sources },
    ...(parallel === undefined ? {} : { parallel }),
    ...(process.env["MARKETING_PILOT_CLAUDE"] ? { claude:
      process.env["MARKETING_PILOT_CLAUDE"] } : {}) });
  if (!o.ok) return say(`The folder cannot be opened: ${o.message}`);
  const stop = await drive(o.pilot, d.decisions, { log: say });
  await o.pilot.close();
  say(`\nStopped: ${stop.state}.`);
  for (const l of stop.lines) say(`- ${l}`);
  await page(folder);
}

async function page(folder: string) {
  const p = await buildPage(folder);
  say(p.ok ? `Page: ${p.file}` : `No page: ${p.message}`);
}

function say(line: string) { process.stdout.write(`${line}\n`); }

const [cmd, folder] = process.argv.slice(2);
if (!folder || (cmd !== "run" && cmd !== "page")) {
  say("usage: pilot run|page <run folder outside the repository>");
  process.exit(2);
}
await (cmd === "run" ? run(folder) : page(folder));
