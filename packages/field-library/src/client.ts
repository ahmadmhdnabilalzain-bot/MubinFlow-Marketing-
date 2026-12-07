import { clientGrade } from "./grade";
import { leafById } from "./map";
import { matchLicence } from "./match";
import type { CityId, Form, Grade } from "./types";

export interface ClientInput {
  activities: string[];
  place: string;
  /** The client's own words: its profile, bio, site text. */
  profile?: string;
  /** A typical price in AED where the client gives one. */
  price?: number | null;
}

export interface Fixed {
  leafId: string | null;
  cityId: CityId | null;
  grade: Grade | "not known";
  form: Form | null;
  scale: "chain" | "single site" | "not known";
  marks: Record<string, string>;
  confidence: number;
  reasons: { leaf: string[]; city: string[]; grade: string;
    form: string; scale: string };
}

const FORM_WORDS: [Form, string[]][] = [
  ["delivery-first", ["delivery only", "cloud kitchen", "delivery-first",
    "delivery first", "ghost kitchen"]],
  ["online", ["online only", "online store", "e-commerce", "website only"]],
  ["hospital", ["hospital"]],
  ["clinic", ["clinic", "medical centre", "medical center"]],
  ["showroom", ["showroom"]],
  ["dine-in", ["dine-in", "dine in", "seating", "table service"]],
];

const MARKS: [string, string, string[]][] = [
  ["condition", "new", ["brand new", "new cars", "new vehicles"]],
  ["condition", "used", ["pre-owned", "used cars", "second hand"]],
  ["origin", "japanese", ["japanese brand", "japanese cars"]],
  ["origin", "german", ["german brand", "german cars"]],
  ["origin", "american", ["american brand", "american cars"]],
  ["origin", "chinese", ["chinese brand", "chinese cars"]],
  ["origin", "european", ["european brand", "european cars"]],
];

function formOf(text: string, allowed: Form[] | undefined):
  { form: Form | null; reason: string } {
  for (const [f, words] of FORM_WORDS) {
    const hit = words.find((w) => text.includes(w));
    if (hit && (!allowed || allowed.includes(f))) {
      return { form: f, reason: `profile says "${hit}"` };
    }
  }
  return { form: null, reason: "no word shows the form; asked of the client" };
}

function scaleOf(text: string): [Fixed["scale"], string] {
  const chain = ["branches", "chain", "outlets", "franchise"]
    .find((w) => text.includes(w));
  if (chain) return ["chain", `profile says "${chain}"`];
  const one = ["single branch", "one branch", "our only", "family-owned"]
    .find((w) => text.includes(w));
  return one ? ["single site", `profile says "${one}"`] :
    ["not known", "no word shows chain or single site"];
}

/** A client -> kind, grade, form and city, each with its reason. */
export function fixClient(input: ClientInput): Fixed {
  const base = matchLicence(input.activities, input.place);
  const text = `${input.profile ?? ""} ${input.activities.join(" ")}`
    .toLowerCase();
  const leaf = base.leafId ? leafById(base.leafId) : undefined;
  const grade = clientGrade(text, input.price ?? null, leaf);
  const form = formOf(text, leaf?.forms);
  const [scale, scaleWhy] = scaleOf(text);
  const marks: Record<string, string> = {};
  for (const [k, v, words] of MARKS) {
    if (!(k in marks) && words.some((w) => text.includes(w))) marks[k] = v;
  }
  return { leafId: base.leafId, cityId: base.cityId, grade: grade.grade,
    form: form.form, scale, marks, confidence: base.confidence,
    reasons: { leaf: base.reasons, city: base.reasons.slice(1),
      grade: grade.reason, form: form.reason, scale: scaleWhy } };
}
