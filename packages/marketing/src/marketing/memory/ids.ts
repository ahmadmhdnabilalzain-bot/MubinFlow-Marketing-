// A source of ids that is the same in every run: tests compare them.
/** Makes UUID-shaped ids from a counter. */
export function marketingIds(start = 1): () => string {
  let n = start;
  return () => {
    const tail = (n++).toString(16).padStart(12, "0");
    return `00000000-0000-4000-8000-${tail}`;
  };
}
