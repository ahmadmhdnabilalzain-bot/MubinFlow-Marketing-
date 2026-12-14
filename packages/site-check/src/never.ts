// Which item of the web never list each check serves. The ids are
// those of `skills/web-developer/checklists/anti-patterns*.md`; a test
// reads those files and fails if one named here is not there.

/** Bar check id (as `bar/checks.mjs` names it) to never-list items. */
export const BAR_NEVER: Readonly<Record<string, readonly string[]>> = {
  "voids": ["L7"],
  "covered controls": ["L7"],
  "overflow": ["L8"],
  "first frame": ["L8", "T5"],
  "timing": ["L8", "T5", "M6"],
  "states": ["M2", "T2"],
  "type ratio": ["S5"],
  "placeholders": ["I4"],
  "arabic": ["C6"],
  // The font-size count serves the minimum bar, not a never item.
  "font sizes": [],
};

/** The a11y checks of the site judge, grouped. */
export const KEYBOARD_IDS = new Set(["tab-order", "shift-tab-order",
  "focus-trap", "reachable", "focus-visible", "name-and-role",
  "task-complete"]);

export const A11Y_NEVER: Readonly<Record<string, readonly string[]>> = {
  "keyboard": ["T2"],
  "a11y": ["T2", "I4"],
  "reduced motion": ["M5"],
};

export const neverOf = (table: Readonly<Record<string, readonly string[]>>,
  id: string): string[] => [...table[id] ?? []];
