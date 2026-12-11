import type { ClientBrief } from "./types";

/** Arabic words for the common baby-furniture lines. */
const AR: Record<string, string> = {
  cribs: "اسرة اطفال", cots: "سرير اطفال", crib: "سرير اطفال",
  cot: "سرير اطفال", "changing tables": "طاولة تغيير",
  "nursery furniture": "اثاث غرف الاطفال",
  furniture: "اثاث اطفال", bedding: "مفارش اطفال",
  wardrobes: "دولاب اطفال", chairs: "كراسي اطفال",
};

const dedupe = (xs: string[]) => [...new Set(xs)];

/** Queries from the client's categories: English, Arabic, place
 * words and Instagram site searches. */
export function buildQueries(b: ClientBrief): string[] {
  const terms = dedupe([...b.categories, ...b.productWords]
    .map((t) => t.trim().toLowerCase()).filter(Boolean));
  const out: string[] = [];
  for (const t of terms) {
    out.push(`${t} Dubai`, `${t} UAE`, `buy ${t} online UAE`);
    out.push(`site:instagram.com ${t} Dubai`);
    const ar = AR[t];
    if (ar) out.push(`${ar} دبي`, `${ar} الامارات`);
  }
  return dedupe(out);
}
