// Sound: the sound of the picture clips (unless muted) and every
// item of the sound tracks, laid at their places with their levels,
// into one mix. The studio then mixes that as one bed and sets the
// film's loudness; nothing here claims a loudness target is met.
import { cleanChain } from "./clean";
import { ffmpeg } from "./ff";
import type { Placed } from "./layout";
import type { SourceInfo } from "./probe";
import type { Timeline } from "./timeline";

type Leg = { input: number; chain: string[] };

const ms = (s: number) => Math.round(s * 1000);
const f3 = (n: number) => n.toFixed(3);

/** atempo takes 0.5 to 2 a step: a chain for any ratio in 0.25 to 4. */
function tempo(r: number): string[] {
  if (r === 1) return [];
  const out: string[] = [];
  let x = r;
  while (x > 2) { out.push("atempo=2"); x /= 2; }
  while (x < 0.5) { out.push("atempo=0.5"); x /= 0.5; }
  return [...out, `atempo=${x.toFixed(5)}`];
}

function shape(chain: string[], o: { gainDb: number; fadeIn: number;
  fadeOut: number; length: number; start: number }) {
  chain.push(`volume=${o.gainDb}dB`);
  if (o.fadeIn > 0) chain.push(`afade=t=in:d=${f3(o.fadeIn)}`);
  if (o.fadeOut > 0) chain.push(`afade=t=out:st=${f3(Math.max(0,
    o.length - o.fadeOut))}:d=${f3(o.fadeOut)}`);
  chain.push(`adelay=${ms(o.start)}|${ms(o.start)}`,
    "aformat=sample_rates=48000:channel_layouts=stereo");
}

/** Writes the mix; false when no clip or item has sound. */
export async function mixSound(t: Timeline, placed: Placed[],
  files: Map<string, string>, infos: Map<string, SourceInfo>,
  out: string, seconds: number): Promise<boolean> {
  const fps = t.canvas.fps;
  const used: string[] = [];
  const legs: Leg[] = [];
  // one input for each leg: one input read by several legs of a graph
  // stalls FFmpeg (found when a source is cut into three clips)
  const input = (src: string) => used.push(src) - 1;
  for (const p of placed) {
    const c = p.clip;
    const heard = infos.get(c.source)?.audio && !c.audio.mute
      && !c.ramp && c.hold === undefined;
    if (!heard) continue;
    const len = (c.out - c.in);
    const chain = [`atrim=${f3(c.in)}:${f3(c.out)}`, "asetpts=PTS-STARTPTS",
      ...(c.audio.clean ? cleanChain(c.audio.clean) : []),
      ...(c.reverse ? ["areverse"] : []), ...tempo(c.speed / 100)];
    shape(chain, { ...c.audio, length: len * 100 / c.speed,
      start: p.start / fps });
    legs.push({ input: input(c.source), chain });
  }
  for (const tr of t.tracks) {
    if (tr.kind !== "audio") continue;
    for (const it of tr.items) {
      if (!infos.get(it.source)?.audio) continue;
      const end = it.out ?? infos.get(it.source)!.seconds;
      const chain = [`atrim=${f3(it.in)}:${f3(end)}`, "asetpts=PTS-STARTPTS"];
      shape(chain, { ...it, length: end - it.in, start: it.at });
      legs.push({ input: input(it.source), chain });
    }
  }
  if (legs.length === 0) return false;
  const lines = legs.map((l, i) => `[${l.input}:a]${l.chain.join(",")}`
    + `[x${i}]`);
  lines.push(`${legs.map((_, i) => `[x${i}]`).join("")}amix=inputs=`
    + `${legs.length}:normalize=0:duration=longest,apad,atrim=0:`
    + `${f3(seconds)}[m]`);
  await ffmpeg([...used.flatMap((s) => ["-i", files.get(s) as string]),
    "-filter_complex", lines.join(";"), "-map", "[m]", "-ar", "48000",
    "-c:a", "pcm_s16le", out]);
  return true;
}
