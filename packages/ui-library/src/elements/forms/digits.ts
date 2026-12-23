/** Arabic-Indic and Persian digits, as an Arabic keyboard types them,
 * read as 0 to 9; everything else is dropped. */
export const digits = (s: string): string =>
  s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
    (d) => String(d.charCodeAt(0) & 15)).replace(/\D/g, "");

/** A UAE number without the country code or the leading zero, however
 * it was typed or pasted: nine digits at most. */
export function localNumber(s: string): string {
  let d = digits(s);
  const coded = /^\s*(\+|00)/.test(s) || d.length > 9;
  if (coded) d = d.replace(/^(00)?971/, "");
  return d.replace(/^0+/, "").slice(0, 9);
}
