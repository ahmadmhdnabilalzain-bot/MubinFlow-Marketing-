// True while the visitor has pressed Pause on a built page. Blocks that
// move on a timer of their own wait while it is so: the frame hold in
// the page runtime only reaches requestAnimationFrame.
export const held = (): boolean => typeof document !== "undefined"
  && document.documentElement?.hasAttribute("data-mf-paused") === true;
