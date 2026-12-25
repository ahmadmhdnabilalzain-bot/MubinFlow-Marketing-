// The requests a page starts, as the site check counts them
// (W-RED-TOOLS-2). A request the page cancels is not proof that its
// file is bad: the file is fetched once more and judged by what comes
// back. A request still on its way is waited for, up to a limit,
// before the check leaves the page.

/** How long a file of the site's own may take to arrive. */
export const ARRIVE_MS = 30_000;

/** Watches `page`; a failed request of the site's own goes on `out`.
 * The answer is `settle(ctx)`, to call before the page is left. */
export function requestWatch(page, base, out) {
  const here = (u) => u.startsWith(`${base}/`);
  const name = (u) => u.slice(base.length);
  const due = new Set();
  const cut = new Set();
  page.on('request', (r) => {
    // a film or a sound streams on for as long as it plays
    if (here(r.url()) && r.resourceType() !== 'media') due.add(r);
  });
  page.on('requestfinished', (r) => due.delete(r));
  page.on('requestfailed', (r) => {
    due.delete(r);
    if (!here(r.url())) return;
    const why = r.failure()?.errorText;
    if (why === 'net::ERR_ABORTED' && /^(GET|HEAD)$/.test(r.method())) {
      cut.add(r.url());
    } else out.push(`request failed: ${name(r.url())} (${why})`);
  });
  return async function settle(ctx, limit = ARRIVE_MS) {
    const end = Date.now() + limit;
    while (due.size && Date.now() < end) await page.waitForTimeout(50);
    for (const r of due) {
      out.push(`request failed: ${name(r.url())} never arrived within `
        + `${limit / 1000} s`);
    }
    for (const url of cut) {
      const got = await ctx.request.get(url, { timeout: limit })
        .catch(() => null);
      if (!got || got.status() >= 400) {
        out.push(`request failed: ${name(url)} (cancelled, and the file `
          + `answers ${got?.status() ?? 'nothing in time'})`);
      }
    }
  };
}
