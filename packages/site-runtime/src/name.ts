// A name read out in place of changing or split text. `aria-label` is
// passed over on a plain element (a div, a span, a paragraph), so such
// an element is also given the role that can carry it.
const NAMEABLE = "[role],a[href],button,input,select,textarea,img," +
  "summary,nav,main,form,section,aside,dialog,table,ul,ol,fieldset," +
  "h1,h2,h3,h4,h5,h6";

/** Names `el`; the returned function puts its own attributes back. */
export function nameAs(el: Element, text: string): () => void {
  const label = el.getAttribute("aria-label");
  const plain = !el.matches(NAMEABLE);
  if (plain) el.setAttribute("role", "img");
  el.setAttribute("aria-label", text);
  return () => {
    if (plain) el.removeAttribute("role");
    if (label === null) el.removeAttribute("aria-label");
    else el.setAttribute("aria-label", label);
  };
}
