// Native scroll only: the page keeps its own scroll. Route changes reset it.
export function smooth() {
  return null;
}

/** Jump without easing: for new pages and back/forward restores. */
export function jump(y) {
  scrollTo({ top: y, left: 0, behavior: 'instant' });
}
