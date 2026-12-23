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
  "minimax", "mini max", "hailuo", "alibaba", "happy wan", "happy-wan",
  "happywan", "bria", "wan 3.0", "wan-3.0", "wan 3", "wan3",
  "wan 3.0 prime", "muse video", "muse video 2.0", "muse_video_2_0",
  "happy_wan", "falcon", "muse image", "muse-image",
  "muse_image_2",
];

/** The tools' own names, as written with their underscore and nothing
 * else: `learning_note` is a tool, "learning note" and `learning-note`
 * are words and a document's name. A tool whose name is one plain word
 * ("escalate") is left out: it is ordinary English. */
const TOOLS = Object.keys(MARKETING_TOOLS).filter((t) => t.includes("_"));

/** Every name a client must not read. */
export const MARKETING_HIDDEN_NAMES: readonly string[] = [
  ...MARKETING_HIDDEN_MODELS, ...TOOLS,
];

const escapeRe = (n: string) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  .replace(/[ _-]+/g, "[\\s_-]+");

const exact = (n: string) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const WHOLE = MARKETING_HIDDEN_NAMES.map((n) => TOOLS.includes(n)
  ? { n, re: new RegExp(`(?<![\\p{L}\\p{N}_])${exact(n)}(?![\\p{L}\\p{N}_])`,
    "iu") }
  : { n, re: new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(n)}(?![\\p{L}\\p{N}])`,
    "iu") });

/** The first hidden name the text holds as a whole name, or null. */
export function marketingHiddenNameIn(text: string): string | null {
  for (const w of WHOLE) if (w.re.test(text)) return w.n;
  return null;
}

const NUM = "(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten"
  + "|eleven|twelve|several|many|dozens of)";
const MADE = "(?:worked|ran|made|produced|were used|spent)";
const SOURCES: readonly string[] = [
  "\\bai\\s+agents?\\b",
  "\\b(?:our|the agency'?s|specialist)\\s+agents\\b",
  "\\b(?:how many|number of|count of)\\s+(?:ai\\s+)?(?:agents|runs)\\b",
  `\\b${NUM}\\s+(?:agents?|runs?)\\s+${MADE}\\b`,
  `\\bagents?\\s+${MADE}\\b`,
  "\\bagent[- ]?(?:count|hours|time|runs?)\\b",
  "\\b(?:machine|compute|gpu|model|processing|rendering)[- ]"
    + "(?:time|hours|minutes|seconds)\\b",
  "\\bcost(?:s|ed)?\\s+(?:us|the agency)\\b",
  "\\bwhat it cost\\s+(?:us|the agency)\\b",
  "\\b(?:the agency'?s|api|model|token|compute|generation|agent|run)"
    + "\\s+costs?\\b",
  "\\bcosts?\\s+(?:of|per)\\s+(?:generation|generating|a run|each run)\\b",
  "\\btokens?\\s+(?:used|spent|count)\\b",
  // agents said to be machines; a business's own agents are its own
  "(?:وكلاء|وكلاؤ\\p{L}*|وكيل)\\s+(?:ال)?"
    + "(?:ذكاء|ذكي\\p{L}*|آلي\\p{L}*|أتمتة|افتراضي\\p{L}*)",
  // agents said to have done the work, before or after the verb
  "وكلاء\\s+(?:الذين\\s+)?(?:عملوا|أنجزوا|نفذوا|كتبوا|أنتجوا)",
  "(?:عمل|أنجز\\p{L}{0,3}|نفذ\\p{L}{0,3}|كتب\\p{L}{0,3})\\s+"
    + "(?:ال)?وكلاء(?!\\s+(?:ال)?(?:عقار|سفر|توزيع|تأمين))",
  "وقت (?:الآلة|المعالجة|الحوسبة)|تكلفة (?:التوليد|التشغيل)",
];
/** How the work was made, which is the agency's own: how many agents
 * or runs, what it cost the agency, the time the machines took (4bn).
 * A figure the client knows ("cost per click") is no part of it. The
 * words are fixed; what a document says is the agent's own. */
export const MARKETING_MAKING_WORDS: readonly RegExp[] =
  SOURCES.map((x) => new RegExp(x, "iu"));

/** The first thing in the text a client must not read: a model, a
 * provider or a tool by name, or how the work was made; or null. */
export function marketingClientWordIn(text: string): string | null {
  const n = marketingHiddenNameIn(text);
  if (n !== null) return n;
  for (const re of MARKETING_MAKING_WORDS) {
    const m = re.exec(text);
    if (m) return m[0];
  }
  return null;
}
