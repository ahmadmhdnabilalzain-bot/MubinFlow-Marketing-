// What a browser run opens (a browser, a server) is kept here so that it
// can be closed whatever happens to the run. The live scripts use this
// file; the tests use web-browser-testkit.mjs, which closes for them.
const open = new Set();

/** Keeps anything with close() for closeKept(). */
export function keep(thing) {
  open.add(thing);
  return thing;
}

export const launch = async (chromium, options) => keep(
  await chromium.launch(options));

export async function closeKept() {
  for (const x of open) {
    try {
      x.closeAllConnections?.();
      await x.close();
    } catch { /* already closed by the run itself */ }
  }
  open.clear();
}
