import { checkBeats, type BeatInput } from "./check";
import { FILM_SECONDS, planMix, SLIDES } from "./mix";
import { KINDS, type PackageId, type PieceKind, type PieceSpec,
  type StudyFindings, type Writer } from "./types";

export class BeatsRefused extends Error {
  constructor(public id: string, public faults: string[]) {
    super(`beats refused for ${id}: ${faults.join("; ")}`);
  }
}

const durationOf = (k: PieceKind) =>
  k === "reel" || k === "motion" ? FILM_SECONDS : null;
const slidesOf = (k: PieceKind) => (k === "carousel" ? SLIDES : null);

/** Language and voice rotate so the month has both, and both voices. */
function dress(kind: PieceKind, n: number) {
  const film = kind === "reel" || kind === "motion";
  const lang = n % 2 === 0 ? "en" : "ar";
  return {
    languages: ["ar", "en"] as ("ar" | "en")[],
    voice: film ? { gender: n % 3 === 0 ? "male" as const
      : "female" as const, lang: lang as "ar" | "en" } : null,
    music: film, lang: lang as "ar" | "en",
  };
}

export async function planPackage(
  pkg: PackageId, writer: Writer, findings: StudyFindings = {},
  topics: string[] = ["the range"],
): Promise<PieceSpec[]> {
  const mix = planMix(pkg, findings);
  const out: PieceSpec[] = [];
  let n = 0;
  for (const kind of KINDS) {
    for (let i = 0; i < mix[kind]; i++, n++) {
      const id = `${pkg}-${String(n + 1).padStart(2, "0")}-${kind}`;
      const d = dress(kind, n);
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
