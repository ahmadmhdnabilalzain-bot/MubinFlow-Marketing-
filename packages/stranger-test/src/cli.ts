// pnpm --filter ./packages/stranger-test check <mark.svg>
//   --brief brief.json --out dir [--recorded answers.json]
// The machine checks always run. Viewers and the guide task run only
// from recorded answers until a live model session is wired.
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { writeReport } from "./report";
import { RecordedSession, type Recorded } from "./recorded";
import { strangerTest, type Options } from "./run";
import type { Brief } from "./types";

type Extra = { guide?: Options["guide"]; script?: Recorded[];
  model?: string };

async function main(): Promise<number> {
  const { values, positionals } = parseArgs({ allowPositionals: true,
    options: { brief: { type: "string" }, out: { type: "string" },
      recorded: { type: "string" } } });
  const svgPath = positionals[1] ?? positionals[0];
  if (!svgPath || !values.brief || !values.out) {
    process.stderr.write("usage: check <mark.svg> --brief brief.json "
      + "--out dir [--recorded answers.json]\n");
    return 2;
  }
  const brief = JSON.parse(readFileSync(values.brief, "utf8")) as Brief;
  const rec = values.recorded ? JSON.parse(readFileSync(values.recorded,
    "utf8")) as Extra : {};
  const result = await strangerTest({ svg: readFileSync(svgPath, "utf8"),
    brief, ...(rec.script ? { session: new RecordedSession(rec.script),
      model: rec.model ?? "recorded" } : {}),
    ...(rec.guide ? { guide: rec.guide } : {}) });
  const f = writeReport(result, values.out);
  process.stdout.write(`${result.verdict}: ${f.json}\n`);
  return result.verdict === "passed" ? 0 : 1;
}

main().then((c) => { process.exitCode = c; });
