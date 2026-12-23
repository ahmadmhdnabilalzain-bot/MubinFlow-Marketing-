// The pause control an exported look carries: motion that runs past five
// seconds must be stoppable, by pointer or keyboard. One hairline icon,
// no coloured box; it sits at the inline end, so it follows right-to-left
// pages. Its words are held in English (org/client-arabic/held.json).
// Nothing is declared outside the function, so two exports on one page
// do not clash.

const ICON = (d: string): string =>
  `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" `
  + `stroke="currentColor" stroke-width="1.25"><path d="${d}"/></svg>`;

const BODY = `  const PAUSE = '${ICON("M5.5 3v10M10.5 3v10")}';
  const PLAY = '${ICON("M5 3l8 5-8 5z")}';
  const b = document.createElement("button");
  let held = false;
  const show = () => { b.innerHTML = held ? PLAY : PAUSE;
    b.setAttribute("aria-label", held ? "Play motion" : "Pause motion");
    b.setAttribute("aria-pressed", String(held)); };
  b.type = "button";
  b.style.cssText = "position:absolute;bottom:12px;inset-inline-end:12px;"
    + "width:44px;height:44px;display:grid;place-items:center;border:0;"
    + "border-radius:50%;cursor:pointer;color:rgba(244,246,248,.95);"
    + "background:rgba(10,12,16,.45);z-index:1";
  b.onclick = () => { held = !held; show(); flip(held); };
  show(); box.appendChild(b);
  return b;
}`;

export const PAUSE_JS = `function mfPause(box, flip) {
${BODY}`;

export const PAUSE_TS = `function mfPause(box: HTMLElement,
  flip: (held: boolean) => void): HTMLButtonElement {
${BODY}`;
