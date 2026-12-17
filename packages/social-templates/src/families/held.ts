// Families held back (LEDGER 4nt): a family is offered to clients only
// while its social-floor verdict, the median of three judge runs, passes
// in English and in Arabic (tests/held.test.ts reads the verdict files in
// lab/claude-w-social-templates/floor-social). Until it does it is listed
// here with the reason, and is neither picked for a client nor accepted by
// name. Studio proofs reach it with `proof`.
const R = "below the social floor in the median of three judge runs";
const SINGLE = "below the social floor in a single judge run; not yet "
  + "judged as a median of three";
export const HELD: Record<string, string> = {
  hearth: `${R} (imagery, originality)`,
  crumb: `${R} (English: imagery, originality)`,
  menu: `${R} (originality)`,
  poster: SINGLE, collage: SINGLE, billboard: SINGLE,
  ledger: `${R} (imagery, originality)`,
  statement: `${R} (originality, imagery)`,
  panel: `${R} (imagery, originality)`,
  blueprint: `${R} (imagery)`,
  arch: "new; not yet judged as a median of three",
  mirror: "new; not yet judged as a median of three",
};
