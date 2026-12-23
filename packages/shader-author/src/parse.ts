// Reads the model's reply: one or more ```glsl blocks, each a pass.
import { MAX_PASSES } from "./glsl";
import type { Pass, Refusal } from "./types";

const FENCE = /```(?:glsl|c|cpp)?[ \t]*\n([\s\S]*?)```/g;
const NAME = /^\s*\/\/\s*pass:\s*([\w -]{1,24})\s*$/;

export type Parsed = { passes: Pass[]; refusal: null }
  | { passes: []; refusal: Refusal };

const fail = (code: Refusal["code"], message: string): Parsed =>
  ({ passes: [], refusal: { code, message } });

function toPass(block: string, i: number): Pass {
  const lines = block.replace(/\s+$/, "").split("\n");
  const named = NAME.exec(lines[0] ?? "");
  const body = (named ? lines.slice(1) : lines).join("\n");
  return { name: named ? named[1]!.trim() : `pass${i + 1}`, body };
}

export function parseReply(reply: string): Parsed {
  const blocks = [...reply.matchAll(FENCE)].map((m) => m[1]!);
  const found = blocks.length ? blocks
    : /vec3\s+shade\s*\(/.test(reply) ? [reply] : [];
  if (!found.length) return fail("no-code",
    "no ```glsl block with vec3 shade(vec2 p) in the reply");
  if (found.length > MAX_PASSES) return fail("too-many-passes",
    `${found.length} passes; the most allowed is ${MAX_PASSES}`);
  const passes = found.map(toPass);
  const bad = passes.find((p) => !/vec3\s+shade\s*\(\s*vec2\s+\w+\s*\)/
    .test(p.body));
  if (bad) return fail("no-code",
    `pass "${bad.name}" does not define vec3 shade(vec2 p)`);
  return { passes, refusal: null };
}
