// What a screen clip is asked for, checked before any frame is made:
// a device that really has a screen, a pose it offers, a length and a
// rate the clip budget allows. Refusals say why, in plain words.
import { MARKETING_CLIP_BUDGET, marketingModel, marketingPose,
  type MarketingFrame, type MarketingModel,
  type MarketingMotion, type MarketingTimeline } from
  "@payroll/marketing-mockup-studio";
import { SCREEN_FITS, type ScreenFit } from "./fit";
import { SCREEN_ENDS, type ScreenEnd } from "./timing";

export type ScreenClipSpec = {
  /** A mockup-studio model id with a screen: phone, laptop, hand. */
  device: string;
  /** One of the model's own poses; the default is its first. */
  pose?: string;
  /** Light, backdrop, shadow and the rest of the studio controls. */
  settings?: Record<string, unknown>;
  /** A motion preset or a timeline of your own; none holds the pose. */
  motion?: MarketingMotion | MarketingTimeline;
  seconds: number;
  fps: 30 | 60;
  /** File name without the extension: lower-case letters and dashes. */
  name: string;
  fit?: ScreenFit;
  end?: ScreenEnd;
  /** 0.25 to 4; 1 plays the recording at its own pace. */
  speed?: number;
  /** The part of the recording to use, in seconds. */
  trim?: { start: number; seconds?: number };
  /** Long edge in pixels, 320 to 1920; the default is 1920. */
  longEdge?: number;
  maxBytes?: number;
};

export type ScreenPlan = {
  model: MarketingModel;
  settings: Record<string, unknown>;
  fit: ScreenFit; end: ScreenEnd; speed: number;
  trim: { start: number; seconds: number | undefined };
  longEdge: number; maxBytes: number;
};

/** The longest recording the screen takes, in seconds. */
export const SCREEN_MAX_SOURCE_SECONDS = 60;
export const SCREEN_FORMATS: readonly string[] = [".mp4", ".mov", ".m4v",
  ".webm", ".mkv"];

const fail = (m: string): never => {
  throw new Error(`mockup-screen: ${m}`);
};

/** The models that can play a recording: those with a lit screen. */
export function screenDevices(models: readonly MarketingModel[]):
  MarketingModel[] {
  return models.filter((m) => m.parts.some((p) => p.screen && p.art));
}

/** Frames a family is shot in unless the settings name one. */
export function screenDefaultFrame(m: MarketingModel): MarketingFrame {
  if (m.family === "phone" || m.family === "watch") return "9:16";
  return m.aspect >= 1 ? "16:9" : "4:5";
}

export function screenPlan(s: ScreenClipSpec): ScreenPlan {
  let model: MarketingModel;
  try { model = marketingModel(s.device); } catch {
    return fail(`no device called ${s.device}`);
  }
  if (screenDevices([model]).length === 0) {
    fail(`${s.device} has no screen to play a recording on`);
  }
  const pose = s.pose ?? model.poses[0]!;
  if (!model.poses.includes(pose)) {
    fail(`${s.device} has no pose ${pose}: ${model.poses.join(", ")}`);
  }
  const b = MARKETING_CLIP_BUDGET;
  if (!(s.seconds >= b.minSeconds && s.seconds <= b.maxSeconds)) {
    fail(`a clip runs ${b.minSeconds} to ${b.maxSeconds} seconds`);
  }
  if (!(b.fps as readonly number[]).includes(s.fps)) fail("30 or 60 fps");
  const speed = s.speed ?? 1;
  if (!(speed >= 0.25 && speed <= 4)) fail("speed is 0.25 to 4");
  const fit = s.fit ?? "cover", end = s.end ?? "loop";
  if (!SCREEN_FITS.includes(fit)) fail(`fit is ${SCREEN_FITS.join(", ")}`);
  if (!SCREEN_ENDS.includes(end)) fail(`end is ${SCREEN_ENDS.join(", ")}`);
  const longEdge = s.longEdge ?? 1920;
  if (!(longEdge >= 320 && longEdge <= 1920)) fail("long edge 320 to 1920");
  const maxBytes = s.maxBytes ?? b.maxBytes;
  if (!(maxBytes > 0 && maxBytes <= b.maxBytes)) {
    fail(`the size budget is at most ${b.maxBytes} bytes`);
  }
  const trim = s.trim ?? { start: 0 };
  if (!(trim.start >= 0) || (trim.seconds !== undefined
    && !(trim.seconds > 0))) fail("trim runs forward from 0 seconds");
  return { model, fit, end, speed, longEdge, maxBytes,
    trim: { start: trim.start, seconds: trim.seconds },
    settings: { frame: screenDefaultFrame(model), ...marketingPose(pose),
      ...(s.settings ?? {}) } };
}
