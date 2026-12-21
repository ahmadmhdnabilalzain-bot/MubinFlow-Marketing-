// Keyboard shortcuts for a page: single keys that jump or open things.
// They never capture a key typed into a field, a select, an editable
// element or with a modifier held, so they cannot get in the way of
// typing or of the browser's and screen readers' own shortcuts.
export type KeyMap = Record<string, (e: KeyboardEvent) => void>;

const FIELD = new Set(["INPUT", "TEXTAREA", "SELECT"]);

/** True when a key press at this element is somebody typing. */
export function isTyping(t: EventTarget | null): boolean {
  const el = t as (Element & { isContentEditable?: boolean }) | null;
  if (!el || !el.tagName) return false;
  if (FIELD.has(el.tagName)) return true;
  if (el.isContentEditable) return true;
  const ce = el.getAttribute?.("contenteditable");
  if (ce !== null && ce !== undefined && ce !== "false") return true;
  return el.getAttribute?.("role") === "textbox";
}

/** The map key a press stands for, or null when it must be left alone. */
export function shortcutOf(e: Pick<KeyboardEvent, "key" | "ctrlKey" |
  "metaKey" | "altKey" | "isComposing" | "target">): string | null {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return null;
  if (isTyping(e.target)) return null;
  return e.key.length === 1 ? e.key.toLowerCase() : e.key;
}

export interface Shortcuts { dispose: () => void }

export function mountShortcuts(doc: Document, map: KeyMap): Shortcuts {
  const on = (e: KeyboardEvent): void => {
    if (e.defaultPrevented) return;
    const k = shortcutOf(e);
    const fn = k === null ? undefined : map[k];
    if (fn) { e.preventDefault(); fn(e); }
  };
  doc.addEventListener("keydown", on);
  return { dispose: () => doc.removeEventListener("keydown", on) };
}
