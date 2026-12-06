import type { City, FieldStudy, Leader } from "./types";

/** Kinds of content a strategist may look for, to see what is missing. */
export const KINDS: Record<string, string> = {
  "behind-the-scenes": "the making, the people and the place behind it",
  "customer-voice": "customers' own stories, shown with consent",
  "education": "teaching something useful without selling",
  "arabic-first": "Arabic written for Arabic readers, not translated",
  "local-community": "the neighbourhood and its occasions",
  "short-film": "short film with a story, not a slideshow",
  "live-or-reply": "live sessions and answers to questions",
  "seasonal": "the calendar of the city's real occasions",
};

const MIN_STUDIED = 3;

function kindsOf(l: Leader): Set<string> {
  return new Set(l.study?.content.map((c) => c.kind) ?? []);
}

/** What all five do, what none does, three ways to be better. */
export function fieldStudy(leaders: Leader[], city: City): FieldStudy | null {
  const studied = leaders.filter((l) => l.study);
  if (studied.length < MIN_STUDIED) return null;
  const sets = studied.map(kindsOf);
  const all = Object.keys(KINDS).filter((k) => sets.every((s) => s.has(k)));
  const seen = new Set(sets.flatMap((s) => [...s]));
  const none = Object.keys(KINDS).filter((k) => !seen.has(k));
  const common = [...new Set(sets.flatMap((s) => [...s]))]
    .filter((k) => sets.every((s) => s.has(k)) && !(k in KINDS));
  return {
    allDo: [...all, ...common],
    noneDo: none,
    betterQuestions: questions(none, studied, city),
  };
}

function questions(none: string[], studied: Leader[], city: City): string[] {
  const out = none.slice(0, 3).map((k) =>
    `What would ${KINDS[k]} look like for this client in ${city.en}, ` +
    "given what it truly has to show?");
  const gaps = studied.flatMap((l) => l.study?.doesNot ?? []);
  for (const g of gaps) {
    if (out.length >= 3) break;
    out.push(`Where the leaders miss "${g.text}", what is the client's ` +
      "honest answer?");
  }
  while (out.length < 3) {
    out.push("What does this client know about its own customers that " +
      "no leader here shows?");
  }
  return out;
}
