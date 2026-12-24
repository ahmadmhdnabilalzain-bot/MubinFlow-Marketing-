// A dialogue shot with the character's own voice (cap map video-b,
// cm-vb-dialogue-shot). One locked character, one spoken line: the
// character's pictures and the line's voice file go into one
// reference-to-video call (`reference_image_urls`,
// `reference_audio_urls`). The take is fitted to the voice before any
// spend: the voice, plus a little room, must fall inside the model's
// take limits (read from its schema) or the line is refused in words.
// The prompt only says who speaks and that the mouth follows the
// sound; nothing here claims the result: dialogue-check.ts reads it.
import { emiratiVoiceFault }
  from "../../../tools/lib/national-dress.mjs";
import { refuse } from "./answer";
import type { NoteCheck } from "./copy-guard";
import { FAL_ENDPOINTS, falEndpoint } from "./fal-ops";
import { planFalOp, runFalOp, type FalOp } from "./fal-run";
import { makeUpload, type Upload } from "./fal-upload";
import { lockGate } from "./lock-gate";
import type { Registry } from "./lock-registry";
import { speechSeconds, type Pace } from "./speech-timing";
import type { CallContext, Failure } from "./types";

const FN = "reference-to-video";
export type DialogueModel = "muse_video_2_0" | "happy_wan";
const RESOLUTION: Record<DialogueModel, string> = {
  muse_video_2_0: "720p", happy_wan: "480p" };

/** The seconds one take takes, read from the model's own schema. */
export function dialogueLimits(model: DialogueModel = "muse_video_2_0"):
{ min: number; max: number } {
  const ep = FAL_ENDPOINTS[falEndpoint(model, FN) ?? ""];
  return { min: ep?.params.duration?.min ?? 4,
    max: ep?.params.duration?.max ?? 30 };
}

export type Fit = { seconds: number; voiceSeconds: number;
  /** Set when the take was lengthened to the minimum: the edit keeps
   * only this many seconds. */
  trim?: number };

/** The take for a line: the voice (measured, else the script's own
 * time) plus `padding`, rounded up to a whole second; refused when it
 * is over the model's longest take, lengthened when under its least. */
export function fitDialogue(text: string, o: { voiceSeconds?: number;
  pace?: Pace | number; padding?: number; model?: DialogueModel } = {}):
Fit | Failure {
  const { min, max } = dialogueLimits(o.model);
  const voice = o.voiceSeconds ?? speechSeconds(text, o.pace);
  if (!(voice > 0)) return refuse("the line has no words to say");
  if (!Number.isFinite(voice)) return refuse("the voice's length is "
    + "not a usable number of seconds");
  const pad = o.padding ?? 1;
  if (!Number.isFinite(pad) || pad < 0) return refuse("the padding "
    + "must be a number of seconds, none or more");
  const need = Math.ceil(voice + pad - 1e-9);
  if (need > max) return refuse(`the line runs ${voice.toFixed(1)} `
    + `seconds and the take needs ${need}; the model takes ${max} at `
    + "most: cut the line into parts and make a shot of each");
  return need < min ? { seconds: min, voiceSeconds: voice, trim: need }
    : { seconds: need, voiceSeconds: voice };
}

export type Speaker = { id: string; pictures: Uint8Array[];
  registry: Registry };
export type DialogueArgs = { scene: string; line: string;
  voice: Uint8Array; speaker: Speaker; check: NoteCheck;
  voiceSeconds?: number; model?: DialogueModel; ratio?: string;
  pace?: Pace | number; padding?: number };
export type DialoguePlan = FalOp & { fit: Fit };

/** The prompt: the scene, who speaks, and that the mouth follows the
 * sound of the audio reference. The words are in the audio, not here. */
export const dialoguePrompt = (scene: string) => `${scene.trim()} The `
  + "person in the reference pictures speaks to the camera, and the "
  + "mouth follows the words of the reference audio.";

/** The plan of the call, or why not. Nothing is sent. The speaker must
 * be locked (lock-gate); the pictures and the voice go in as uploads. */
export function planDialogueShot(a: DialogueArgs): DialoguePlan | Failure {
  const model = a.model ?? "muse_video_2_0";
  if (a.speaker.pictures.length === 0) return refuse("a dialogue shot "
    + "carries the speaker's pictures");
  const dialect = emiratiVoiceFault(a.line);
  if (dialect) return refuse(`refused: ${dialect}`);
  const fit = fitDialogue(a.line, { model,
    ...(a.voiceSeconds === undefined ? {}
      : { voiceSeconds: a.voiceSeconds }),
    ...(a.pace === undefined ? {} : { pace: a.pace }),
    ...(a.padding === undefined ? {} : { padding: a.padding }) });
  if ("ok" in fit) return fit;
  const gate = lockGate(a.speaker.registry, [{ id: "dialogue",
    prompt: a.scene, seconds: fit.seconds, characters: [a.speaker.id] }]);
  if (!gate.ok) return refuse(gate.message);
  const ups: Upload[] = [];
  for (const [i, p] of a.speaker.pictures.entries()) {
    const u = makeUpload("reference_image_urls", `speaker-${i + 1}`, p);
    if ("ok" in u) return u;
    ups.push(u);
  }
  const voice = makeUpload("reference_audio_urls", "voice", a.voice);
  if ("ok" in voice) return voice;
  const op = planFalOp(model, FN, { prompt: dialoguePrompt(a.scene),
    duration: fit.seconds, resolution: RESOLUTION[model],
    ...(a.ratio ? { aspect_ratio: a.ratio } : {}) },
  { check: a.check, facts: { inputSeconds: fit.seconds },
    uploads: [...ups, voice] });
  return "ok" in op ? op : { ...op, fit };
}

/** Plans, then sends the one call; returns the film's bytes. */
export async function runDialogueShot(c: CallContext, a: DialogueArgs) {
  const plan = planDialogueShot(a);
  if ("ok" in plan) return plan;
  const ran = await runFalOp(c, plan);
  return ran.ok ? { ...ran, fit: plan.fit } : ran;
}
