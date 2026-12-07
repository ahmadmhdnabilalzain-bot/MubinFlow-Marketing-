// Reviewers a row lists that a document does not ask: the sound
// designer reviews a generation plan only where the plan has voice,
// effects or music rows (the condition `plan-has-sound`, read from the
// plan's own body, never declared by hand). A production plan is
// reviewed by the film editor only where the piece is a film, and by
// the generation specialist only where the plan declares the piece
// generated.

/** The kinds of asset that are sound. */
const SOUND = ["voice", "effects", "music"];

/** Whether a generation plan's body has a sound asset. */
export function marketingPlanHasSound(body: unknown): boolean {
  const assets = (body as { assets?: unknown } | null | undefined)?.assets;
  return Array.isArray(assets) && assets.some((a) => SOUND.includes(
    (a as { kind?: string } | null)?.kind ?? ""));
}

function planNotAsked(body: unknown): string[] {
  const piece = (body as { piece?: { kind?: string; declares?: unknown } }
    | null | undefined)?.piece;
  const out: string[] = [];
  if (!["video", "motion"].includes(piece?.kind ?? "")) {
    out.push("film-editor");
  }
  const said = Array.isArray(piece?.declares) ? piece.declares : [];
  if (!said.includes("piece-is-generated")) out.push("generation-specialist");
  return out;
}

/** The reviewers of a document's row that it does not ask. */
export function marketingReviewersNotAsked(artifact: string, body: unknown):
  string[] {
  if (artifact === "production-plan") return planNotAsked(body);
  return artifact === "generation-plan" && !marketingPlanHasSound(body)
    ? ["sound-designer"] : [];
}
