// A fixed prompt set per client, in English and Arabic: five forms of
// each intent (see skills/ai-search/arabic-prompt-sets.md). Plain,
// Modern Standard Arabic and mixed forms come from templates. Gulf
// colloquial and Arabizi are never machine-converted: they must be
// supplied by a writer who has passed the attested-usage check, and
// the set says which are missing.
import { Prompt, type Client, type Form } from "./types";

export type Kind = "best" | "price" | "open-now" | "near";

export interface Intent {
  id: string; kind: Kind; placeIndex?: number;
  /** Writer-supplied text for a form, which wins over a template. */
  forms?: Partial<Record<Form, string>>;
}

export interface PromptSet { prompts: Prompt[];
  /** Forms an intent has no text for yet: "intent-id:gulf". */
  missing: string[] }

type Say = (cat: string, place: string) => string;
const EN: Record<Kind, Say> = {
  best: (c, p) => `best ${c}${p ? ` in ${p}` : ""}`,
  price: (c, p) => `how much does ${c} cost${p ? ` in ${p}` : ""}`,
  "open-now": (c, p) => `${c} open now${p ? ` in ${p}` : ""}`,
  near: (c, p) => `${c} near ${p || "me"}`,
};
const AR: Record<Kind, Say> = {
  best: (c, p) => `أفضل ${c}${p ? ` في ${p}` : ""}`,
  price: (c, p) => `كم سعر ${c}${p ? ` في ${p}` : ""}`,
  "open-now": (c, p) => `${c} مفتوح الآن${p ? ` في ${p}` : ""}`,
  near: (c, p) => `${c} قريب من ${p || "موقعي"}`,
};

const FORMS: Form[] = ["plain", "msa", "gulf", "arabizi", "mixed"];

function text(client: Client, i: Intent, form: Form): string | null {
  const given = i.forms?.[form];
  if (given !== undefined && given.trim() !== "") return given.trim();
  const place = client.places[i.placeIndex ?? 0];
  if (form === "plain") return EN[i.kind](client.category.en,
    place?.en ?? "");
  if (form === "msa") return AR[i.kind](client.category.ar,
    place?.ar ?? "");
  if (form === "mixed") return AR[i.kind](client.category.en,
    place?.ar ?? "");
  return null;
}

/** Builds the set. Arabic forms are scored apart from English ones. */
export function buildPromptSet(client: Client, intents: Intent[]):
  PromptSet {
  const prompts: Prompt[] = [];
  const missing: string[] = [];
  for (const i of intents) {
    for (const form of FORMS) {
      const t = text(client, i, form);
      if (t === null) { missing.push(`${i.id}:${form}`); continue; }
      prompts.push(Prompt.parse({ id: `${i.id}:${form}`, intent: i.id,
        lang: form === "plain" ? "en" : "ar", form, text: t }));
    }
  }
  return { prompts, missing };
}
