// A brand from their own logo file takes its colours from that file,
// as code counted them when it came in: never an empty list (4lu).
import type { MarketingIntakeChatState } from "@payroll/contract";

type Said = { kind?: unknown; colours?: unknown;
  logo?: { file?: unknown; from?: unknown } };

/** The turn's brand with the file's colours, where it gave none. */
export function marketingLogoColoured(st: MarketingIntakeChatState,
  brand: unknown): unknown {
  const b = brand as Said | undefined;
  if (b?.kind !== "existing" || b.logo?.from !== "client-upload"
    || !Array.isArray(b.colours) || b.colours.length > 0) return brand;
  const files = new Set([b.logo.file].flat());
  const found = st.uploads.filter((u) => files.has(u.ref)
    || files.has(u.name)).flatMap((u) => u.colours ?? []);
  return { ...b, colours: [...new Set(found)].map((hex) =>
    ({ hex, from: "client-upload" })) };
}

/** An existing brand still with no colour: ask them for theirs. */
export function marketingColourless(brand: unknown): boolean {
  const b = brand as Said | undefined;
  return b?.kind === "existing" && Array.isArray(b.colours)
    && b.colours.length === 0;
}
