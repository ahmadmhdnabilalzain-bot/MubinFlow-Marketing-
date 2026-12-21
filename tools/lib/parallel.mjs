// Runs `fn(item, index)` over `items` with at most `limit` at once
// (LEDGER 4wm: the pieces of a month are made in parallel). The
// results keep the order of the items; the first failure rejects, and
// no new item is started after it.
export async function inParallel(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  let failed = false;
  const worker = async () => {
    while (!failed && next < items.length) {
      const i = next++;
      try { out[i] = await fn(items[i], i); } catch (e) {
        failed = true; throw e;
      }
    }
  };
  const n = Math.min(Math.max(1, limit), items.length);
  await Promise.all(Array.from({ length: n }, worker));
  return out;
}
