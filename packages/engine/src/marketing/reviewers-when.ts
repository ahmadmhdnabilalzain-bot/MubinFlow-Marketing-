// Reviewers a row lists that a document does not ask: the sound
// designer reviews a generation plan only where the plan has voice,
// effects or music rows (the condition `plan-has-sound`, read from the
// plan's own body, never declared by hand).

/** The kinds of asset that are sound. */
const SOUND = ["voice", "effects", "music"];

/** Whether a generation plan's body has a sound asset. */
export function marketingPlanHasSound(body: unknown): boolean {
  const assets = (body as { assets?: unknown } | null | undefined)?.assets;
  return Array.isArray(assets) && assets.some((a) => SOUND.includes(
    (a as { kind?: string } | null)?.kind ?? ""));
}

/** The reviewers of a document's row that it does not ask. */
export function marketingReviewersNotAsked(artifact: string, body: unknown):
  string[] {
  return artifact === "generation-plan" && !marketingPlanHasSound(body)
    ? ["sound-designer"] : [];
}
