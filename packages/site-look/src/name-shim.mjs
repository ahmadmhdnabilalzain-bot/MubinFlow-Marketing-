// tsx and vitest (esbuild keepNames) wrap every named function in a
// `__name(fn, "x")` call, and number the helper when names clash:
// `__name`, `__name2` ... `__name22`. A function passed to
// page.evaluate is serialised and run in the browser, where no such
// helper exists (paid run 3, am-38). This script defines the helper
// under every name it can get, so no page function can fail on it.
const SPAN = 1000;
// layers of the loader in one long process
const DEEP = 60;

/** The init script of every browser window the capture opens. */
export const NAME_SHIM = "(() => { const id = (f) => f; "
  + "window.__name = id; "
  + `for (let i = 1; i <= ${SPAN}; i++) window["__name" + i] = id; `
  + `for (let i = 1; i <= ${DEEP}; i++) window["__name" + "2".repeat(i)] `
  + `= id; })();`;
