import { checkBeats, type BeatInput } from "./check";
import { BeatsRefused } from "./refused";
import { FILM_SECONDS, planMix, SLIDES, STORY_FRAMES } from "./mix";
import { KINDS, type PackageId, type PieceKind, type PieceSpec,
  type StudyFindings, type Writer } from "./types";

export { BeatsRefused };

const durationOf = (k: PieceKind) =>
  k === "reel" || k === "motion" ? FILM_SECONDS : null;
const slidesOf = (k: PieceKind) => (k === "carousel" ? SLIDES
  : k === "story" ? STORY_FRAMES : null);

type Lang = "ar" | "en";

/** Language and voice rotate over the languages allowed, so a month
 * that may use Arabic has both, and both voices. */
function dress(kind: PieceKind, n: number, allowed: readonly Lang[]) {
  const film = kind === "reel" || kind === "motion";
  const lang = allowed[n % allowed.length]!;
  return {
    languages: (["ar", "en"] as Lang[]).filter((l) => allowed.includes(l)),
    voice: film ? { gender: n % 3 === 0 ? "male" as const
      : "female" as const, lang: lang as "ar" | "en" } : null,
    music: film, lang: lang as "ar" | "en",
  };
}

/** The month's pieces. `languages` is what the client may have
 * (`LEDGER.md` 4bm): English only unless a ground for Arabic is
 * recorded, and then the caller passes both (from the engine's
 * `marketingPlanLanguages`). Arabic with no English is not a plan.
 * `stories` is the number sold beside the package's count (4nm). */
export async function planPackage(
  pkg: PackageId, writer: Writer, findings: StudyFindings = {},
  topics: string[] = ["the range"], languages: readonly Lang[] = ["en"],
  stories = 0,
): Promise<PieceSpec[]> {
  if (!languages.includes("en")) {
    throw new Error("a plan holds English; Arabic is added to it");
  }
  if (!Number.isInteger(stories) || stories < 0) {
    throw new Error(`stories must be a whole number, got ${stories}`);
  }
  const mix = planMix(pkg, findings);
  const kinds: PieceKind[] = KINDS.flatMap((k) =>
    Array<PieceKind>(mix[k]).fill(k));
  kinds.push(...Array<PieceKind>(stories).fill("story"));
  const out: PieceSpec[] = [];
  for (const [n, kind] of kinds.entries()) {
    const id = `${pkg}-${String(n + 1).padStart(2, "0")}-${kind}`;
    const d = dress(kind, n, languages);
    const req = { id, kind, durationS: durationOf(kind),
      slides: slidesOf(kind), language: d.lang,
      topic: topics[n % topics.length]! };
    const w = await writer.write(req);
    const spec: PieceSpec = { id, kind, durationS: req.durationS,
      slides: req.slides, hook: w.hook, cover: w.cover,
      languages: d.languages, voice: d.voice, music: d.music,
      beats: w.beats };
    const faults = checkBeats(spec as BeatInput);
    if (faults.length) throw new BeatsRefused(id, faults);
    out.push(spec);
  }
  return out;
}
