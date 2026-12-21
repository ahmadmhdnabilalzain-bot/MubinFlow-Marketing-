// The AR viewer inside the page's own script. A page may carry one
// script only, so the viewer library is bundled into it and run when
// the block asks, not when the page loads: the import below becomes a
// lazy wrapper in the bundle. Importing this file defines the
// <model-viewer> element once.
export const loadBundledViewer = (): Promise<unknown> =>
  import("@google/model-viewer");
