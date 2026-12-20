/** A code-safe name (PascalCase) from a scene name; "Embed" if empty. */
export const pascal = (s: string): string => {
  const n = s.split(/[^a-z0-9]+/i).filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("");
  return /^[A-Z]/.test(n) ? n : n ? `Embed${n}` : "Embed";
};

/** A lower-case id for an attribute or a file. */
export const slug = (s: string): string =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
    || "embed";

export const indent = (s: string, pad: string): string =>
  s.replace(/^(?=.)/gm, pad);
