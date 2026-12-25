// The people we invent and generate are adults. The rule and its words
// are tools/lib/people-age.mjs; this only turns its refusal into ours.
// The same for Emirati dress and dialect (tools/lib/national-dress.mjs).
import { adultsOnly, MIN_AGE, removalOnly }
  from "../../../tools/lib/people-age.mjs";
import { emiratiFault }
  from "../../../tools/lib/national-dress.mjs";
import { refuse } from "./answer";
import type { Failure } from "./types";

/** The refusal of the first text that asks for someone young. With a
 * picture to edit, words that only remove a person are not asking. */
export function refuseYoung(texts: readonly string[],
  editing = false): Failure | null {
  try {
    for (const t of texts) {
      if (!(editing && removalOnly(t))) adultsOnly(t);
    }
    return null;
  } catch (e) {
    return refuse((e as Error).message);
  }
}

/** A script character: `age` is what stands in the brackets. */
export function refuseYoungPerson(name: string, age: string | undefined,
  bio: string): Failure | null {
  const years = /^\s*(\d{1,3})\s*$/.exec(age ?? "")?.[1];
  if (years !== undefined && Number(years) < MIN_AGE) {
    return refuse(`refused: ${name} is ${years}; adults only`);
  }
  return refuseYoung([`${name}, ${bio}`]);
}

/** The refusal of the first text of a picture or film that dresses or
 * voices a generated person as Emirati. */
export function refuseEmirati(texts: readonly string[]): Failure | null {
  const why = texts.map(emiratiFault).find(Boolean);
  return why ? refuse(`refused: ${why}`) : null;
}
