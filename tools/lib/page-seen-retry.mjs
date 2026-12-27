// A look is made again with a fresh browser where the browser failed, not a
// page. A page's own answer (no rest, will not open) is never asked again.
const BROKE = new RegExp('Protocol error|(page|context|browser) has been '
  + 'closed|Timeout|crash', 'i');
const TRIES = 3;

/** once(): one browser's look, a new browser on each call. */
export async function looked(once) {
  for (let n = 1; ; n += 1) {
    try {
      return await once();
    } catch (e) {
      const said = e.message.split('\n')[0];
      // a page that never comes to rest is the page's own answer
      if (e.unrested) return { cannot: said };
      if (e.unopened) return { cannot: `the browser did not open: ${said}` };
      if (!BROKE.test(said)) {
        return { cannot: `a page would not open: ${said}` };
      }
      if (n === TRIES) {
        return { cannot: `the browser failed ${TRIES} times: ${said}` };
      }
      console.log(`the browser failed (${n} of ${TRIES}), a new one: ${said}`);
    }
  }
}
