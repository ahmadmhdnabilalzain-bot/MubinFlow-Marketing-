// One lock for the page, shared by every modal over it.
type Root = { style: { overflow: string } };
const locks = new WeakMap<Root, { count: number; before: string }>();

/** Holds the page behind a modal still; call the result to let go. The
 * page gets its own value back when the last holder lets go. */
export function lockScroll(root: Root): () => void {
  const held = locks.get(root) ?? { count: 0, before: root.style.overflow };
  locks.set(root, held);
  held.count++;
  root.style.overflow = "hidden";
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--held.count) return;
    locks.delete(root);
    root.style.overflow = held.before;
  };
}
