// Who may read which document. The agency's working papers (the study
// of rivals above all, `LEDGER.md` 4ba) are the operator's alone: a
// client's person sees only the documents the product's screens name
// for the client, and never the ones marked internal here.
import product from "../../../../org/product.json";

/** The agency's own papers: never shown to a client, whatever else
 * names them. */
export const INTERNAL_ARTIFACTS: readonly string[] = [
  "research-dossier", "competitor-watch", "agency-scorecard",
  "account-plan", "win-plan",
];

type Screens = Record<string, { documents?: { artifact: string }[] }>;

const SHOWN: ReadonlySet<string> = new Set(
  Object.values(product.screens as unknown as Screens)
    .flatMap((s) => (s.documents ?? []).map((d) => d.artifact))
    .filter((a) => !INTERNAL_ARTIFACTS.includes(a)));

export type Reader = "operator" | "client";

/** Whether this kind of reader may open this document. */
export function mayRead(reader: Reader, artifact: string): boolean {
  if (reader === "operator") return true;
  return SHOWN.has(artifact) && !INTERNAL_ARTIFACTS.includes(artifact);
}

/** The pictures of a look at a page: a rival's are the operator's. */
export function mayLook(reader: Reader, whose: string): boolean {
  return reader === "operator" || whose === "client";
}
