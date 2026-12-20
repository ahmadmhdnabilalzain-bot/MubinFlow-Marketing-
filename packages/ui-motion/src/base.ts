// The shared base: tokens, direction, and the reduced-motion rule.
// Every piece is drawn in its END state; the animation only plays from
// a start state towards it, so reduced motion (or `still`) shows the
// finished picture and never a half-drawn one.
export const BASE_CSS = `
.mfu{--mfu-accent:#3b82f6;--mfu-ink:#0f172a;--mfu-soft:#e2e8f0;
--mfu-dir:1;box-sizing:border-box;display:inline-flex;align-items:center;
gap:.6em;font:500 15px/1.4 system-ui,"Noto Sans Arabic",sans-serif;
color:var(--mfu-ink)}
.mfu[dir=rtl]{--mfu-dir:-1}
.mfu *,.mfu *::before,.mfu *::after{box-sizing:border-box}
.mfu-still,.mfu-still::before,.mfu-still::after,.mfu-still *,
.mfu-still *::before,.mfu-still *::after{animation:none!important}
@media (prefers-reduced-motion:reduce){
.mfu,.mfu::before,.mfu::after,.mfu *,.mfu *::before,.mfu *::after{
animation:none!important}}
`.trim();

export const ESCAPE: Record<string, string> = { "&": "&amp;", "<": "&lt;",
  ">": "&gt;", '"': "&quot;" };
export const esc = (s: string): string =>
  s.replace(/[&<>"]/g, (c) => ESCAPE[c] ?? c);

const COLOUR = new RegExp("^(#[0-9a-f]{3,8}|[a-z]{3,20}|"
  + "rgba?\\([\\d\\s.,%]+\\)|hsla?\\([\\d\\s.,%deg]+\\))$", "i");

/** A CSS colour is allowed only as a plain token, never as markup. */
export const safeColour = (c: string | undefined, fallback: string): string =>
  c !== undefined && COLOUR.test(c.trim()) ? c.trim() : fallback;
