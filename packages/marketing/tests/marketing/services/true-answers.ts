// The true way in for a made-up client, in one place for every stand-in
// walk (web and journeys alike): a licence with its number, and a logo
// file attached in the chat that the agent names on the logo line.

export const LICENCE = "DED licence 100200";
export const PERMIT = "DM food permit 22, ends 2027";

const LOGO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 10">'
  + '<rect width="40" height="10" fill="#0E3A53"/></svg>';

export const logoFile = () =>
  ({ name: "logo.svg", bytes: new TextEncoder().encode(LOGO) });

type Lines = { field: string }[];

type Brand = { brandSource?: unknown };
const isNone = (b: unknown) =>
  (b as { kind?: string } | undefined)?.kind === "none";

/** The turn's brand follows its logo file, as the seat's must: with a
 * file of theirs on the logo line, "none" is the brand that file is. */
export function branded<T extends object>(
  state: { uploads: { ref: string }[]; brandSource?: unknown;
    floor: Record<string, { file?: string | undefined }> }, turn: T): T {
  const line = (turn as { floor?: { field: string;
    file?: string | undefined }[] }).floor
    ?.find((f) => f.field === "logoFiles") ?? state.floor["logoFiles"];
  const file = line?.file;
  const said = (turn as Brand).brandSource ?? state.brandSource;
  if (!isNone(said) || !state.uploads.some((u) => u.ref === file)) {
    return turn;
  }
  return { ...turn, brandSource: { kind: "existing",
    logo: { file, from: "client-upload" },
    // as the file holds them
    colours: [{ hex: "0E3A53", from: "client-upload" }], fonts: [],
    tone: [], confirmedByClient: true } };
}

/** The agent's turn with the attached file named on its logo line, as
 * the seat must. With no file yet the line stays as it is, or is left
 * out where `unfiled` says "leave". */
export function named<T extends { floor?: Lines | undefined }>(
  uploads: { ref: string }[], turn: T, unfiled: "keep" | "leave" = "keep"):
  T {
  const file = uploads.at(-1)?.ref;
  if (!turn.floor || !file && unfiled === "keep") return turn;
  return branded({ uploads, floor: {} }, { ...turn,
    floor: turn.floor.flatMap((f) => f.field !== "logoFiles" ? [f]
      : file ? [{ ...f, file }] : []) });
}
