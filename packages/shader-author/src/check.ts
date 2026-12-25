// The static checks on what the model wrote, before anything is
// compiled: only the contract's words, the controls kept, light enough.
import { CODE_WHY } from "../../../tools/lib/code-look.mjs";
import { shaderFaults } from "../../../tools/lib/shader-look.mjs";
import { CONTROL_KEY, RESERVED, controlUniform } from "./glsl";
import { checkCost, stripComments } from "./cost";
import type { Pass, Refusal, ShaderControl } from "./types";

export const MAX_BODY = 6000;
const FORBIDDEN: [RegExp, string][] = [
  [/#\s*(version|extension)/, "#version and #extension"],
  [/\bgl_FragColor\b|\btexture2D\b|\bvarying\b|\battribute\b/,
    "GLSL ES 1.00 words (gl_FragColor, texture2D, varying, attribute)"],
  [/\b(uniform|layout|precision)\b/, "uniform, layout and precision"],
  [/^\s*(in|out)\s+\w+/m, "in and out declarations"],
  [/\bmain\s*\(/, "your own main()"],
  [/\bdiscard\b/, "discard"],
  [/\bsampler\w*\b/, "samplers (use prev() for the last pass)"],
];

function words(body: string, name: string): Refusal | null {
  for (const [re, what] of FORBIDDEN)
    if (re.test(body)) return { code: "forbidden", message:
      `${name}: ${what} are not allowed; remove them` };
  const [solid] = shaderFaults(body);
  return solid ? { code: "forbidden", message:
    `${name}: it draws ${solid}; ${CODE_WHY}` } : null;
}

function uniforms(body: string, name: string, keys: string[])
  : Refusal | null {
  const ok = new Set([...RESERVED.map((r) => `u_${r}`), ...keys]);
  for (const m of body.matchAll(/\bu_\w+/g))
    if (!ok.has(m[0])) return { code: "forbidden", message:
      `${name}: ${m[0]} is not a uniform you were given` };
  return null;
}

export function checkControls(controls: ShaderControl[]): string | null {
  const seen = new Set<string>();
  for (const c of controls) {
    if (!CONTROL_KEY.test(c.key) || RESERVED.includes(c.key)
      || seen.has(c.key)) return `control key "${c.key}" is not usable`;
    seen.add(c.key);
  }
  return null;
}

export function checkPasses(passes: Pass[], controls: ShaderControl[])
  : Refusal[] {
  const keys = controls.map(controlUniform);
  const out: Refusal[] = [];
  const clean = passes.map((p) => ({ ...p,
    body: stripComments(p.body) }));
  for (const [i, p] of clean.entries()) {
    if (passes[i]!.body.length > MAX_BODY) out.push({ code: "too-long",
      message: `${p.name}: over ${MAX_BODY} characters` });
    const found = words(p.body, p.name) ?? uniforms(p.body, p.name, keys)
      ?? (i === 0 && /\bprev\s*\(/.test(p.body) ? { code: "forbidden",
        message: `${p.name}: prev() reads a pass before it; this is the first`
      } as Refusal : null) ?? checkCost(p.body, p.name);
    if (found) out.push(found);
  }
  for (const k of keys) if (!clean.some((p) =>
    new RegExp(`\\b${k}\\b`).test(p.body))) out.push({ code:
    "control-dropped", message: `${k} was asked for and is never read` });
  return out;
}
