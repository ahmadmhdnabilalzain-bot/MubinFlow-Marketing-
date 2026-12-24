// The writer of `media_make`'s prompts (LEDGER 5bq, 4tz): the generation
// specialist's model, as one metered call in the task's own job, so the
// usage gateway can check the call a record names.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { PromptAsk } from "@payroll/marketing-media-gen";
import { REPO } from "./model-ask";

type Claude = { claudeAsk: (a: { model: string; system: string;
  task: string }) => Promise<{ text: string; costUsd: number | null;
  callId?: string }> };

export const promptAsk: PromptAsk = async ({ system, task }) => {
  const c = await import(pathToFileURL(path.join(REPO,
    "tools/lib/claude-ask.mjs")).href) as Claude;
  const { models } = JSON.parse(fs.readFileSync(path.join(REPO,
    "org/runtime.json"), "utf8")) as { models: Record<string, string> };
  const model = models["generation-specialist"];
  if (!model) throw new Error("org/runtime.json names no model for the "
    + "generation specialist");
  const r = await c.claudeAsk({ model, system, task });
  if (!r.callId) throw new Error("the writer's call left no usage line");
  return { text: r.text, costUsd: r.costUsd, callId: r.callId };
};
