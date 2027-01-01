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

/** The agent's turn with the attached file named on its logo line, as
 * the seat must. With no file yet the line stays as it is, or is left
 * out where `unfiled` says "leave". */
export function named<T extends { floor?: Lines | undefined }>(
  uploads: { ref: string }[], turn: T, unfiled: "keep" | "leave" = "keep"):
  T {
  const file = uploads.at(-1)?.ref;
  if (!turn.floor || !file && unfiled === "keep") return turn;
  return { ...turn, floor: turn.floor.flatMap((f) =>
    f.field !== "logoFiles" ? [f] : file ? [{ ...f, file }] : []) };
}
