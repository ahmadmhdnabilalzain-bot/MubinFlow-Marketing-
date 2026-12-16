import { checkBeats, type BeatInput } from "./check";
import { BeatsRefused } from "./refused";
import { FILM_SECONDS, planMix, SLIDES } from "./mix";
import { KINDS, type PackageId, type PieceKind, type PieceSpec,
  type StudyFindings, type Writer } from "./types";

export { BeatsRefused };

const durationOf = (k: PieceKind) =>
  k === "reel" || k === "motion" ? FILM_SECONDS : null;
const slidesOf = (k: PieceKind) => (k === "carousel" ? SLIDES : null);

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
 * `marketingPlanLanguages`). Arabic with no English is not a plan. */
export async function planPackage(
  pkg: PackageId, writer: Writer, findings: StudyFindings = {},
  topics: string[] = ["the range"], languages: readonly Lang[] = ["en"],
): Promise<PieceSpec[]> {
  if (!languages.includes("en")) {
    throw new Error("a plan holds English; Arabic is added to it");
  }
  const mix = planMix(pkg, findings);
  const out: PieceSpec[] = [];
  let n = 0;
  for (const kind of KINDS) {
    for (let i = 0; i < mix[kind]; i++, n++) {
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
  }
  return out;
}
