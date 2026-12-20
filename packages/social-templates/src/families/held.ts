// Families held back (LEDGER 4nt): a family is offered to clients only
// while its social-floor verdict, the median of three judge runs, passes
// in English and in Arabic (tests/held.test.ts reads the verdict files in
// lab/claude-w-social-templates/floor-social). Until it does it is listed
// here with the reason, and is neither picked for a client nor accepted by
// name. Studio proofs reach it with `proof`.
const R = "below the social floor in the median of three judge runs";
const SINGLE = "below the social floor in a single judge run; not yet "
  + "judged as a median of three";
// LEDGER 4op: the owner ruled every earlier judging score invalid, so a
// pass made before the cut (org/verdict-void.json) no longer offers a
// family. These four held their pass; they wait to be judged again.
const VOID = "not judged (4op): the earlier social-floor pass is void "
  + "(the owner's ruling); held until judged again";
// New families wait for their first social-floor judging (4nt).
const NEW = "not yet judged: a new family waits for the social floor";
export const HELD: Record<string, string> = {
  atelier: VOID, monolith: VOID, arch: VOID, leaf: VOID,
  hearth: `${R} (imagery, originality)`,
  crumb: `${R} (English: imagery, originality)`,
  menu: `${R} (originality)`,
  poster: SINGLE, collage: SINGLE, billboard: SINGLE,
  ledger: `${R} (imagery, originality)`,
  statement: `${R} (originality, imagery)`,
  panel: `${R} (imagery, originality)`,
  blueprint: `${R} (imagery)`,
  mirror: `${R} (imagery, originality)`,
  keepsake: NEW, listing: NEW,
};
