// The text of docs/verification/cap-shader-author.txt, from the run.
import { LIMITS, type Authored, type ShaderBrief } from "../src";

export type Row = { brief: ShaderBrief; a: Authored; video: {
  frames: number; size: string; codec: string; seconds: number } | null };

const f = (n: number, d = 3) => n.toFixed(d);

function rowText(r: Row): string {
  const lines = [`${r.brief.id}: ${r.a.ok ? "accepted" : "REFUSED"} in `
    + `${r.a.attempts.length} attempt(s), ${r.a.passes.length} pass(es)`];
  for (const t of r.a.attempts) lines.push(`  attempt ${t.n}: `
    + (t.refusals.length ? "refused: " + t.refusals.map((x) =>
      x.code).join(", ") : "accepted"));
  const i = r.a.inspect;
  if (i) lines.push(`  luminance spread ${f(i.spread)}, `
    + `loop change ${f(i.motion)},`,
  `  seam ${f(i.seam, 4)} against ${f(i.step, 4)} a step, `
    + `frame ${f(i.ms, 1)} ms at 320x180`);
  const v = r.video;
  if (v) lines.push(`  loop.mp4: ${v.codec} ${v.size}, ${v.frames} `
    + `frames, ${f(v.seconds, 2)} s (ffprobe)`);
  return lines.join("\n");
}

export function proofText(rows: Row[]): string {
  return `cap-shader-author: live proof, ${new Date().toISOString()
    .slice(0, 10)}

Unit: brief to GLSL ES 3.00 shaders with a model port (T36), in
packages/shader-author. Run: pnpm --filter @payroll/marketing-shader-author
live (tsx live/run.ts). Path: the real author path (authorShader: parse,
static check, compile, render, judge) in headless Chromium with software
WebGL2 (SwiftShader, CPU). The model step is the recorded stand-in
(recordings/replies.ts, written by hand to the prompt's contract; no
Anthropic key, 4us): this run proves our code, not a model.

Accepted only if it compiled, was not blank, moved and looped (limits:
spread at least ${LIMITS.blank}, loop change at least ${LIMITS.still}, a
seam within ${LIMITS.seamTimes}x a step, a frame under ${LIMITS.ms} ms).
Each accepted shader was then drawn as a 12 s loop (12 frames a second,
480x270), encoded to MP4 and probed. No picture is called good here.

${rows.map(rowText).join("\n\n")}

Spend: USD 0.00 (no picture, video or voice call; no model call).
Files: lab/cap-map/web-a/cap-shader-author/<brief>/ holds each pass's
full GLSL (pass1-<name>.frag), strip.jpg (six frames of the loop),
loop.mp4; run.json holds the numbers.
`;
}
