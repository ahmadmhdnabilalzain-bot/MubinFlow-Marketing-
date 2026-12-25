/** Puts each value into its `{name}` place in a held line. */
export const fill = (s: string, v: Record<string, string | number>) =>
  Object.entries(v).reduce((t, [k, x]) => t.replace(`{${k}}`, String(x)), s);
