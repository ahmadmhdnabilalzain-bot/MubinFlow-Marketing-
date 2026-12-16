// Scores the draft brief of a stopped run against its hidden facts.
//   node --import tsx ../../lab/w-intake-chat/rescore.ts <profile-id>
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { sdkSession } from "../../packages/runner/src";
import { PROFILES } from "./profiles";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const p = PROFILES.find((x) => x.id === process.argv[2])!;
const dir = path.join(HERE, "live", p.id);
const st = JSON.parse(readFileSync(path.join(dir, "chat-state.json"),
  "utf8"));
const Sc = z.object({ facts: z.array(z.object({ id: z.string(),
  inBrief: z.boolean() })) });
let got: unknown;
const end = await sdkSession().run({ model: "claude-haiku-5-5",
  system: "You check whether facts are in a client brief. A fact counts "
    + "only if the brief states it (words may differ). Judge the brief "
    + "only.", first: JSON.stringify({ hiddenFacts: p.hidden, brief: {
    floor: st.floor, brief: st.brief,
    uploads: st.uploads.map((u: { name: string }) => u.name) } }),
  tools: [{ name: "score", description: "Your answer, once.",
    inputSchema: z.toJSONSchema(Sc) as Record<string, unknown> }],
  native: [], limits: { maxTurns: 4, maxSeconds: 60,
    maxCostMicros: 50_000 }, signal: new AbortController().signal,
  emit: () => {}, dispatch: async (n, i) => {
    if (n === "score" && got === undefined) got = i;
    return { text: "Received.", images: [] };
  } });
const s = Sc.parse(got);
const found = s.facts.filter((f) => f.inBrief).map((f) => f.id);
const out = { of: "draft brief", found, missed: p.hidden.map((h) => h.id)
  .filter((i) => !found.includes(i)), costMicros: end.costMicros };
writeFileSync(path.join(dir, "rescore.json"), JSON.stringify(out, null, 1)
  + "\n");
console.log(JSON.stringify(out));
