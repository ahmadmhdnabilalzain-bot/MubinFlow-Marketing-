// Words over a photograph that fall just short of being readable are not
// sent back to a designer: a soft shade is laid under them, from the
// nearest edge of the picture, a step stronger each time, until they
// read. What a shade cannot mend is still a fault.
export interface Unread { why: string; y: number; h: number;
  light: boolean }

/** A scrim ends where its words end: left at its full length it would
 * dim the face or the thing the picture is about. Lengthens nothing. */
export const FIT_SCRIM = `(() => {
  const s = document.querySelector(".scrim.top,.scrim.bottom");
  const lines = [...document.querySelectorAll(".stack .t")];
  if (!s || !lines.length) return;
  const box = s.getBoundingClientRect(), top = s.classList.contains("top");
  const at = lines.map((e) => e.getBoundingClientRect());
  const reach = Math.ceil(top
    ? Math.max(...at.map((r) => r.bottom)) - box.top
    : box.bottom - Math.min(...at.map((r) => r.top)));
  if (reach <= 0 || reach + 130 > box.height * 0.68) return;
  const mix = (n) => "color-mix(in srgb,var(--sc) " + n + "%,transparent)";
  s.style.background = "linear-gradient(to " + (top ? "bottom" : "top")
    + "," + mix(94) + " 0," + mix(80) + " " + Math.round(reach * 0.75)
    + "px," + mix(58) + " " + reach + "px,transparent " + (reach + 130)
    + "px)";
})()`;

/** How strong the shade is at the edge, weakest first. */
export const SHADES = [0.35, 0.55, 0.75, 0.9];

/** Lays the shade in the page. Returns false where the frame has no
 * photograph to shade (a flat ground, a product screen). */
export const LAY_SHADE = `({ unread, strength, dark, light }) => {
  const pic = document.querySelector(".pic:not(.screen)");
  if (!pic) return false;
  for (const e of pic.querySelectorAll(".shade")) e.remove();
  const box = pic.getBoundingClientRect(), mid = box.top + box.height / 2;
  const lay = (side, reach, colour) => {
    const e = document.createElement("div");
    e.className = "shade";
    const mix = (n) => "color-mix(in srgb," + colour + " " + n
      + "%,transparent)";
    const full = Math.round(strength * 100);
    // held to the far side of the words, then let go over 180 px
    e.style.cssText = "position:absolute;left:0;right:0;" + side + ":0;"
      + "height:" + (reach + 180) + "px;background:linear-gradient(to "
      + (side === "top" ? "bottom" : "top") + "," + mix(full) + " "
      + reach + "px,transparent)";
    pic.append(e);
  };
  const over = unread.filter((r) => r.y + r.h > box.top
    && r.y < box.bottom);
  for (const side of ["top", "bottom"]) {
    const here = over.filter((r) => (r.y + r.h / 2 < mid)
      === (side === "top"));
    if (!here.length) continue;
    const reach = Math.max(...here.map((r) => side === "top"
      ? r.y + r.h - box.top : box.bottom - r.y));
    lay(side, Math.ceil(reach), here[0].light ? dark : light);
  }
  return over.length > 0;
}`;
