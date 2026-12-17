import { marketingReadFloorStudy } from "../../packages/marketing/src/marketing/index.ts";
import { floorBatches } from "../../packages/marketing/src/marketing/services/floor-guide-parts.ts";
import * as pr from "../../packages/marketing/src/marketing/services/floor-guide-prompts.ts";
import { reviewConfig } from "../../packages/media-gen/src/review-config.ts";
const s = marketingReadFloorStudy(process.cwd());
const bs = floorBatches(s);
const calls: { name: string; prompt: string }[] = [
  { name: "general", prompt: pr.floorGeneralPrompt(s) },
  ...bs.map((b, i) => ({ name: `batch${i + 1} (${b.sectors.length} sectors, ${b.files.reduce((n, f) => n + f.text.length, 0)} chars)`, prompt: pr.floorSectorsPrompt(b, []) })),
  { name: "revision", prompt: pr.floorWriterPrompt(s, { draft: "{}", why: ["x"], base: { general: [], sectors: [] } as any }) },
];
const recent: any[] = []; let t = 0;
for (const c of calls) {
  const parts = [{ text: c.prompt }];
  const r = reviewConfig("gemini-4-neon", pr.FLOOR_WRITER_SYSTEM, parts, recent, t);
  console.log(c.name.padEnd(44), "in~", Math.round(c.prompt.length / 4), r.why, "prefix", r.prefixTokens);
  recent.push({ at: t, model: "gemini-4-neon", system: pr.FLOOR_WRITER_SYSTEM, parts });
  t += 60_000;
}
