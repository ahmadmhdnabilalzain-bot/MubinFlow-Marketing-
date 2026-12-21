// Structural styles only. Colour comes from custom properties the page
// sets (--mt-ink, --mt-fill, --mt-track), with a safe default for each.
const CSS = `
.mt-hold,.mt-slide,.mt-switch,.mt-scrub{font:inherit;
 color:var(--mt-ink,#14213d)}
.mt-hold{position:relative;overflow:hidden;min-inline-size:11rem;
 min-block-size:3rem;padding:0 1.25rem;border:2px solid var(--mt-ink,#14213d);
 border-radius:.75rem;background:var(--mt-track,#fff);cursor:pointer;
 touch-action:none;user-select:none}
.mt-hold>.mt-fill{position:absolute;inset:0;background:var(--mt-fill,#c8a24a);
 transform:scaleX(var(--p,0));transform-origin:left center;opacity:.55}
.mt-hold:dir(rtl)>.mt-fill,[dir=rtl] .mt-hold>.mt-fill{
 transform-origin:right center}
.mt-hold>.mt-label{position:relative}
.mt-slide{position:relative;min-inline-size:15rem;block-size:3rem;
 border-radius:1.5rem;background:var(--mt-track,#e9edf3);touch-action:none;
 user-select:none}
.mt-slide>.mt-handle{position:absolute;inset-block:.25rem;
 inset-inline-start:.25rem;
 inline-size:2.5rem;border-radius:1.25rem;background:var(--mt-ink,#14213d);
 transform:translateX(var(--x,0px));cursor:grab}
[dir=rtl] .mt-slide>.mt-handle{transform:translateX(calc(var(--x,0px)*-1))}
.mt-slide>.mt-text{position:absolute;inset:0;display:grid;place-items:center;
 pointer-events:none}
.mt-switch{inline-size:4rem;block-size:2.25rem;border:0;border-radius:1.125rem;
 background:var(--mt-track,#b9c0cc);position:relative;cursor:pointer;padding:0}
.mt-switch[aria-checked=true]{background:var(--mt-fill,#c8a24a)}
.mt-switch>.mt-thumb{position:absolute;inset-block:.25rem;
 inset-inline-start:.25rem;
 inline-size:1.75rem;border-radius:.875rem;background:#fff;
 transform:translateX(var(--tx,0px)) scale(var(--sx,1),var(--sy,1))}
.mt-scrub{display:inline-block;min-inline-size:6rem;padding:.5rem 1rem;
 border:2px solid var(--mt-ink,#14213d);border-radius:.5rem;text-align:center;
 cursor:ew-resize;touch-action:pan-y;user-select:none;
 font-variant-numeric:tabular-nums}
.mt-hold:focus-visible,.mt-switch:focus-visible,.mt-scrub:focus-visible,
.mt-handle:focus-visible{outline:3px solid var(--mt-fill,#c8a24a);
 outline-offset:3px}
`;

export function injectStyle(doc: Document = document): void {
  if (doc.querySelector("style[data-mt-style]")) return;
  const s = doc.createElement("style");
  s.dataset["mtStyle"] = "";
  s.textContent = CSS;
  doc.head.append(s);
}
