// Default geography list: the seven emirates, then the GCC countries.
// Codes follow ISO 3166. `near` marks markets whose people cross over
// each day, which leaks a test into its control (a judgement, not data).

export interface Geo {
  id: string;
  name: string;
  level: "emirate" | "country";
  near: string[];
}

const E = (id: string, name: string, near: string[]): Geo =>
  ({ id, name, level: "emirate", near });
const C = (id: string, name: string): Geo =>
  ({ id, name, level: "country", near: [] });

export const UAE_EMIRATES: readonly Geo[] = [
  E("AE-AZ", "Abu Dhabi", ["AE-DU"]),
  E("AE-DU", "Dubai", ["AE-AZ", "AE-SH", "AE-AJ"]),
  E("AE-SH", "Sharjah", ["AE-DU", "AE-AJ", "AE-UQ"]),
  E("AE-AJ", "Ajman", ["AE-DU", "AE-SH", "AE-UQ"]),
  E("AE-UQ", "Umm Al Quwain", ["AE-SH", "AE-AJ", "AE-RK"]),
  E("AE-RK", "Ras Al Khaimah", ["AE-UQ", "AE-FU"]),
  E("AE-FU", "Fujairah", ["AE-RK", "AE-SH"]),
];

export const GCC_COUNTRIES: readonly Geo[] = [
  C("AE", "United Arab Emirates"),
  C("SA", "Saudi Arabia"),
  C("QA", "Qatar"),
  C("KW", "Kuwait"),
  C("BH", "Bahrain"),
  C("OM", "Oman"),
];

export const DEFAULT_GEOGRAPHIES: readonly Geo[] =
  [...UAE_EMIRATES, ...GCC_COUNTRIES];

export function geoName(id: string): string {
  return DEFAULT_GEOGRAPHIES.find((g) => g.id === id)?.name ?? id;
}

/** Treated and control pairs likely to leak into each other. */
export function spilloverPairs(treated: readonly string[],
  controls: readonly string[]): [string, string][] {
  const out: [string, string][] = [];
  for (const t of treated) {
    const near = DEFAULT_GEOGRAPHIES.find((g) => g.id === t)?.near ?? [];
    for (const c of controls) if (near.includes(c)) out.push([t, c]);
  }
  return out;
}
