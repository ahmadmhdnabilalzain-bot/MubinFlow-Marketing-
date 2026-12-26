// A field nobody gave us says so: it is never filled in with a guess.
export const MARKETING_NOT_SET = "not set" as const;

/** A field as words: a string as written, "not set" when it is empty
 * or marked so, anything else as its JSON. */
export const marketingFieldText = (v: unknown): string => {
  if (typeof v === "string") return v;
  if (v === null || v === undefined
    || (typeof v === "object" && "notSet" in v)) {
    return MARKETING_NOT_SET;
  }
  return JSON.stringify(v);
};
