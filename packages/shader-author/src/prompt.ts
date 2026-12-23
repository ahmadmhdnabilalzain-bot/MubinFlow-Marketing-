// The brief to the model: the contract in plain words, the sliders
// the maker asked for, and (on a second try) what was refused.
import { COLOUR_COUNT, LOOP_SECONDS, MAX_PASSES, controlUniform }
  from "./glsl";
import type { Refusal, ShaderBrief } from "./types";

const CONTRACT = `You write GLSL ES 3.00 fragment code for a full-frame
background that loops every ${LOOP_SECONDS} seconds.
Write only the body of the shader, never #version, precision, uniform,
in, out, main or discard: the host adds them.
Define \`vec3 shade(vec2 p)\`: p is the pixel with the centre at 0 and
the short side from -1 to 1; return the colour, 0 to 1.
Helpers you may call: hs(vec2) hash, vn(vec2) value noise, fbm(vec2)
five-octave noise, rot(float) 2x2 rotation, lp(float r) a point on a
circle of radius r that comes back to its start, ramp(float t) the
${COLOUR_COUNT}-colour palette at t in 0..1.
Uniforms: u_a is the loop angle, 0 to 2 pi over the loop. Use it only
inside sin, cos or lp with whole-number multiples, so the last frame
meets the first. u_res is the size in pixels, u_i is intensity.
Rules: every for loop has literal bounds and at most 64 steps; no
while or do; keep the whole thing light enough for a phone.
Draw light, colour, grain, fluid, fabric, particles, cloud, fog, water
or terrain. Never an object, a building, a plant or a person: no box,
sphere or other solid primitives.`;

const MULTI = `A pass may be split in up to ${MAX_PASSES} passes. Give each
pass in its own \`\`\`glsl block, first line \`// pass: name\`, each with
its own vec3 shade(vec2 p). From the second pass on, prev(vec2 uv)
reads the previous pass; use prev(UV + offset / u_res) for a blur.`;

function controlLines(brief: ShaderBrief): string {
  if (!brief.controls.length) return "No sliders.";
  return "Sliders you must read, each at least once:\n" + brief.controls
    .map((c) => `- ${controlUniform(c)} (${c.label}): float from `
      + `${c.min} to ${c.max}, default ${c.default}`).join("\n");
}

export function buildPrompt(brief: ShaderBrief, refused: Refusal[] = [])
  : string {
  const parts = [CONTRACT, MULTI, controlLines(brief),
    `The brief: ${brief.text}`];
  if (refused.length) parts.push("Your last answer was refused:\n"
    + refused.map((r) => `- ${r.code}: ${r.message}`).join("\n")
    + "\nAnswer again with the full shader, fixed.");
  return parts.join("\n\n");
}
