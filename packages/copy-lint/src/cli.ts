import { readFileSync } from "node:fs";
import { lintCopy } from "./lint";
import type { Kind } from "./types";
import { loadVoice } from "./voice";

function flag(args: string[], name: string): string | undefined {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
}

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  // Every option but --json takes the word after it as its value.
  const file = args.find((a, i) => !a.startsWith("--")
    && (args[i - 1] === "--json"
      || args[i - 1]?.startsWith("--") !== true));
  if (!file) {
    console.error("usage: lint <file> [--voice v.json] "
      + "[--proven 'a;b'] [--kind headline|hook|caption|body] [--json]");
    return 2;
  }
  const voicePath = flag(args, "--voice");
  const proven = flag(args, "--proven")?.split(";") ?? [];
  const kind = (flag(args, "--kind") ?? "caption") as Kind;
  const r = await lintCopy(readFileSync(file, "utf8"), {
    format: file.endsWith(".md") ? "markdown" : "text",
    proven, kind, ...(voicePath ? { voice: loadVoice(voicePath) } : {}),
  });
  if (args.includes("--json")) console.log(JSON.stringify(r, null, 2));
  else {
    for (const f of r.findings) {
      console.log(`${f.severity} | ${f.rule} | ${f.line}:${f.column} | `
        + `"${f.words}"`);
    }
    console.log(`verdict: ${r.verdict.result} ${r.verdict.reasons
      .join("; ")}`);
  }
  return r.pass ? 0 : 1;
}

main().then((c) => process.exit(c));
