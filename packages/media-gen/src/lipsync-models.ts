// The mouth-moving models we can reach, as data, for the talking-head
// route (G08, G20). Facts come from free reads dated 2026-12-10 (the
// Higgsfield model list, sync.so docs, `docs/benchmarks/routes/`).
// `holdsSeconds` is the longest single clip the model is known to
// hold; null means not found, and the plan refuses a clip for it.
// Nothing here is bought: no call is made from this file.
export const LIPSYNC_READ_ON = "2026-12-10";

export type LipsyncKind = "audio-to-video" | "video-to-video";

export type LipsyncModel = {
  id: string;
  name: string;
  kind: LipsyncKind;
  holdsSeconds: number | null;
  /** USD per second of output where a page quotes it, else null. */
  usdPerSecond: number | null;
  /** True when a page names Arabic or a language-free waveform. */
  arabicListed: boolean;
  /** Evidence a person can follow, or "not found". */
  evidence: string;
};

export const LIPSYNC_MODELS: readonly LipsyncModel[] = [
  { id: "sync_so/lipsync-3", name: "Sync Lipsync 3",
    kind: "video-to-video", holdsSeconds: null, usdPerSecond: 0.12,
    arabicListed: true,
    evidence: "sync.so docs: follows the audio waveform, Arabic listed,"
      + " USD 0.107 to 0.133 a second; no length limit read" },
  { id: "happy_wan", name: "Happy Wan", kind: "audio-to-video",
    holdsSeconds: 45, usdPerSecond: 0.1, arabicListed: false,
    evidence: "audio_references (up to 10 clips, 2 to 45 s each) on the"
      + " connector, read 2026-12-18; no talking-head proof, no Arabic"
      + " page found" },
  { id: "muse_video_2_0", name: "Muse Video 2.0", kind: "audio-to-video",
    holdsSeconds: 30, usdPerSecond: 0.05, arabicListed: false,
    evidence: "audio_references (up to 5 clips) on the connector, read"
      + " 2026-12-18; no talking-head proof, no Arabic page found" },
];

/** A score for each candidate from what the proof showed: set only
 * after a paid test. Until then every model is unscored. */
export type Evidence = { modelId: string; mouth: number; teeth: number;
  hands: number; transcriptMatch: boolean };

const PASS = 4;

/** Rank candidates on evidence: a model is eligible only if mouth,
 * teeth and hands each score PASS or more (out of 5) and its
 * transcript matched. Ties go to the cheaper known price. Returns
 * model ids, best first; empty when nothing has passed. */
export function rankByEvidence(ev: readonly Evidence[]): string[] {
  const ok = ev.filter((e) => e.transcriptMatch && e.mouth >= PASS
    && e.teeth >= PASS && e.hands >= PASS);
  const price = (id: string) => LIPSYNC_MODELS.find((m) => m.id === id)
    ?.usdPerSecond ?? Infinity;
  return ok.sort((a, b) => (b.mouth + b.teeth + b.hands)
    - (a.mouth + a.teeth + a.hands) || price(a.modelId) - price(b.modelId))
    .map((e) => e.modelId);
}

export function lipsyncModel(id: string): LipsyncModel | undefined {
  return LIPSYNC_MODELS.find((m) => m.id === id);
}
