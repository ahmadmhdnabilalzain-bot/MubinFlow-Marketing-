// What a client is never shown: the name of a model, a provider or a
// tool. The list is data. It holds every provider and model named in
// the adapters' catalogues and price tables, and the names of the
// tools the agents call. A name matches only as a whole name, in any
// case; "Google" alone is a platform a client knows and is not here.
import { MARKETING_TOOLS } from "./marketing-tools";

/** Providers and models of the adapters (see the media-gen package). */
export const MARKETING_HIDDEN_MODELS: readonly string[] = [
  "openai", "gpt image", "gpt-image", "elevenlabs", "eleven labs",
  "eleven v4", "eleven_v4", "eleven v4 turbo", "eleven_v4_turbo",
  "eleven_text_to_sound_v3", "eleven text to sound",
  "eleven music", "fal", "fal.ai", "gemini", "nano banana",
  "nano-banana", "omni", "omni flash", "seedance", "bytedance",
  "kling", "veo", "sora", "runway", "midjourney", "imagen", "flux",
  "stable diffusion", "anthropic", "claude", "higgsfield", "openart",
];

/** The tools' own names, as written and with spaces for underscores.
 * A tool whose name is one plain word ("escalate") is left out: it is
 * ordinary English and would refuse honest prose. */
const TOOLS = Object.keys(MARKETING_TOOLS).filter((t) => t.includes("_"));

/** Every name a client must not read. */
export const MARKETING_HIDDEN_NAMES: readonly string[] = [
  ...MARKETING_HIDDEN_MODELS, ...TOOLS,
  ...TOOLS.map((t) => t.replace(/_/g, " ")),
];

const escapeRe = (n: string) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  .replace(/[ _-]+/g, "[\\s_-]+");

const WHOLE = MARKETING_HIDDEN_NAMES.map((n) => ({ n,
  re: new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(n)}(?![\\p{L}\\p{N}])`,
    "iu") }));

/** The first hidden name the text holds as a whole name, or null. */
export function marketingHiddenNameIn(text: string): string | null {
  for (const w of WHOLE) if (w.re.test(text)) return w.n;
  return null;
}
