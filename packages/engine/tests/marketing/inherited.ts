/** The names every plain object inherits. A lookup by a string that is
 * not an own key must treat them as it treats any unknown name. */
export const INHERITED = ["toString", "constructor", "__proto__",
  "hasOwnProperty", "valueOf"] as const;
