// Keyboard shortcuts for a page: single keys that jump or open things.
// They never capture a key typed into a field, a select, an editable
// element or with a modifier held, so they cannot get in the way of
// typing or of the browser's and screen readers' own shortcuts.
export type KeyMap = Record<string, (e: KeyboardEvent) => void>;

const FIELD = new Set(["INPUT", "TEXTAREA", "SELECT"]);
const TYPING_ROLES = new Set(["textbox", "searchbox", "combobox",
  "spinbutton"]);

/** True when a key press at this element is somebody typing. */
export function isTyping(t: EventTarget | null): boolean {
  const el = t as (Element & { isContentEditable?: boolean }) | null;
  if (!el || !el.tagName) return false;
  if (FIELD.has(el.tagName)) return true;
  if (el.isContentEditable) return true;
  const ce = el.getAttribute?.("contenteditable");
  if (ce !== null && ce !== undefined && ce !== "false") return true;
  return TYPING_ROLES.has(el.getAttribute?.("role") ?? "");
}

/** The map key a press stands for, or null when it must be left alone. */
export function shortcutOf(e: Pick<KeyboardEvent, "key" | "ctrlKey" |
  "metaKey" | "altKey" | "isComposing" | "target"> &
  Partial<Pick<KeyboardEvent, "code" | "shiftKey">>): string | null {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return null;
  if (isTyping(e.target)) return null;
  return physical(e) ?? (e.key.length === 1 ? e.key.toLowerCase() : e.key);
}

// On an Arabic keyboard the J key types an Arabic letter, so a map keyed
// by "j" would never fire. A press that gives a non-Latin letter on a
// letter key (or the slash key) stands for the key itself.
function physical(e: { key: string; code?: string | undefined;
  shiftKey?: boolean | undefined }): string | null {
  if (e.key.length === 0 || /^[\x00-\x7f]/.test(e.key)) return null;
  if (!e.code) return null;
  const letter = /^Key([A-Z])$/.exec(e.code);
  if (letter) return letter[1]!.toLowerCase();
  return e.code === "Slash" && !e.shiftKey ? "/" : null;
}

export interface Shortcuts { dispose: () => void }

export function mountShortcuts(doc: Document, map: KeyMap): Shortcuts {
  const on = (e: KeyboardEvent): void => {
    if (e.defaultPrevented) return;
    // The real target: inside a shadow root `e.target` is the host.
    const inner = e.composedPath?.()[0];
    const k = shortcutOf({ key: e.key, code: e.code, shiftKey: e.shiftKey,
      ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey,
      isComposing: e.isComposing, target: inner ?? e.target });
    const fn = k === null ? undefined : map[k];
    if (fn) { e.preventDefault(); fn(e); }
  };
  doc.addEventListener("keydown", on);
  return { dispose: () => doc.removeEventListener("keydown", on) };
}
