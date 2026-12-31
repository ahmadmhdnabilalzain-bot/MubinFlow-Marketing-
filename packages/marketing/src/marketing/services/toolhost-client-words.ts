// A client reads no model, provider or tool, and nothing on how the
// work was made or what it cost the agency.
import {
  MARKETING_LIFECYCLE, MARKETING_SCREENS, MARKETING_SHOWN,
  marketingClientWordIn,
} from "@payroll/contract";

const strings = (v: unknown, out: string[] = []): string[] => {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") {
    Object.values(v).forEach((x) => strings(x, out));
  }
  return out;
};

/** What the product's screens list or show: the client may open it. */
const OPENED: ReadonlySet<string> = new Set([
  ...Object.values(MARKETING_SCREENS as unknown as
    Record<string, { documents?: readonly { artifact: string }[] }>)
    .flatMap((s) => (s.documents ?? []).map((d) => d.artifact)),
  ...MARKETING_SHOWN,
]);

/** The documents a client reads: the ones the client may open, and
 * those that wait for a client's approval. */
export const marketingClientDocument = (artifact: string): boolean => {
  const e = (MARKETING_LIFECYCLE as Record<string,
    { clientApproval?: string }>)[artifact];
  return OPENED.has(artifact) || e?.clientApproval === "always"
    || e?.clientApproval === "unless-standing";
};

/** The refusal for a client document that names a model, a provider
 * or a tool, or says how the work was made, or null. */
export function marketingNamesCheck(artifact: string, body: unknown):
  string | null {
  if (!marketingClientDocument(artifact)) return null;
  for (const s of strings(body)) {
    const n = marketingClientWordIn(s);
    if (n !== null) {
      return `a client reads this document and it says "${n}": say what `
        + "was made and how many, never a model, a provider, a tool, "
        + "how many agents worked, what it cost the agency or the time "
        + "the machines took";
    }
  }
  return null;
}
