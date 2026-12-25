// A sink that writes a run to a folder the caller names: one JSON
// lines file and one readable page. Used by the proof, never by the
// runner itself, and never inside the repository.
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { RunEvent, RunSink } from "../src/types";

/** A sink for one run, written under `dir` as `name`. */
export function fileSink(dir: string, name: string): RunSink {
  mkdirSync(dir, { recursive: true });
  const jsonl = path.join(dir, `${name}.jsonl`);
  const page = path.join(dir, `${name}.md`);
  writeFileSync(jsonl, ""); writeFileSync(page, "");
  const put = (s: string) => appendFileSync(page, `${s}\n`);
  return { event(e: RunEvent) {
    appendFileSync(jsonl, `${JSON.stringify(e)}\n`);
    if (e.kind === "start") {
      put(`# Run ${name}\n\nmodel: ${e.model}\nlimits: ${
        JSON.stringify(e.limits)}\ntools: ${e.tools.join(", ")}\n`);
      put(`## Task\n\n${e.task}\n\n## System prompt (as sent)\n\n`
        + `\`\`\`\n${e.system}\n\`\`\`\n`);
    } else if (e.kind === "message") put(`### Model\n\n${e.text}\n`);
    else if (e.kind === "tool") {
      put(`### Tool ${e.name} (${e.accepted ? "accepted" : "refused"})\n`);
      put(`input: \`${JSON.stringify(e.input).slice(0, 3000)}\`\n`);
      put(`answer: ${e.answer.slice(0, 3000)}\n`);
    } else if (e.kind === "end") {
      put(`## End: ${e.state} (${e.reason})\n\nturns ${e.turns}, `
      + `usage ${JSON.stringify(e.usage)}, cost ${e.costMicros / 1e6} USD, `
      + `${e.seconds.toFixed(1)} s\n\nfiles read:\n${
        e.packFilesRead.map((f) => `- ${f}`).join("\n")}\n`);
    }
  } };
}
