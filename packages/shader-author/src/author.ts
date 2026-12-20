// The brief to shader path: ask the model, parse, check statically,
// compile and render in the browser, judge; on a refusal ask once more
// with the reasons. A shader is accepted only if it compiled, moved and
// was not blank; nothing here calls any picture good.
import { assemble, logForBody } from "./glsl";
import { checkControls, checkPasses } from "./check";
import { judge } from "./judge";
import { parseReply } from "./parse";
import { buildPrompt } from "./prompt";
import type { Attempt, Authored, Checker, Refusal, ShaderBrief,
  ShaderModel } from "./types";

export type AuthorOptions = { checker: Checker; maxAttempts?: number };

async function once(brief: ShaderBrief, reply: string, checker: Checker) {
  const parsed = parseReply(reply);
  if (parsed.refusal) return { refusals: [parsed.refusal] };
  const stat = checkPasses(parsed.passes, brief.controls);
  if (stat.length) return { refusals: stat };
  const passes = assemble(parsed.passes, brief.controls);
  const res = await checker(passes, brief);
  if (!res.compiled) {
    const bad = passes[res.pass];
    const message = `${bad?.name ?? "pass"}: `
      + logForBody(res.log, bad?.headerLines ?? 0);
    return { refusals: [{ code: "compile", message } as Refusal] };
  }
  return { refusals: judge(res.inspect), passes, inspect: res.inspect };
}

export async function authorShader(brief: ShaderBrief,
  model: ShaderModel, opts: AuthorOptions): Promise<Authored> {
  const bad = checkControls(brief.controls);
  if (bad) throw new Error(bad);
  const attempts: Attempt[] = [];
  let refused: Refusal[] = [];
  for (let n = 1; n <= (opts.maxAttempts ?? 2); n++) {
    const reply = await model({ briefId: brief.id, attempt: n,
      prompt: buildPrompt(brief, refused) });
    const r = await once(brief, reply, opts.checker);
    attempts.push({ n, reply, refusals: r.refusals });
    if (!r.refusals.length && r.passes) return { ok: true,
      briefId: brief.id, attempts, passes: r.passes,
      inspect: r.inspect ?? null };
    refused = r.refusals;
  }
  return { ok: false, briefId: brief.id, attempts, passes: [],
    inspect: null };
}
