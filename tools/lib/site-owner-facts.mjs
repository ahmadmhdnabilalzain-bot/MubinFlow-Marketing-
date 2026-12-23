// What the built mubinflow.ae pages must hold by the owner's word
// (LEDGER 4xg form inbox, 4xh Start button, 4xi social accounts, 4xk
// Insurance Brokers page). `pages`: [{ file, html }] of a built site.
const hrefs = (html) => [...html.matchAll(/href="([^"]*)"/g)]
  .map((m) => m[1]);
const SOCIAL = new RegExp('^https?://(www\\.)?(instagram|linkedin|tiktok|'
  + 'youtube|facebook)\\.com/');
const CLAIM = new RegExp('compliant|compliance with|certified|'
  + 'regulator[- ]approved|متوافق مع|معتمد من', 'i');
const BROKERS = /(^|\/)insurance-brokers\.html$/;

/** 4xg: the inbox is a host setting; it never ships in a page. */
export const inboxFaults = (pages, inbox) => pages
  .filter((p) => (inbox && p.html.includes(inbox))
    || hrefs(p.html).some((h) => h.startsWith('mailto:')))
  .map((p) => `${p.file}: the form inbox or a mailto link is on the page`);

/** 4xh: Start opens the client app at the SITE_APP_URL setting. */
export function startFaults(pages, appUrl) {
  const some = pages.some((p) => hrefs(p.html).includes(appUrl));
  return some ? [] : [`no Start button opens ${appUrl}`];
}

/** 4xi: only the owner's confirmed accounts, and the footer has them. */
export function socialFaults(pages, confirmed) {
  return pages.flatMap((p) => {
    const found = hrefs(p.html).filter((h) => SOCIAL.test(h));
    const other = found.filter((h) => !confirmed.includes(h))
      .map((h) => `${p.file}: ${h} is not a confirmed account`);
    // a redirect or a not-found page has no footer to link them from
    const none = found.length === 0 && p.html.includes('<footer')
      ? [`${p.file}: the footer links no social account`] : [];
    return [...other, ...none];
  });
}

/** The page's own content: the menu and footer always link contact. */
const mainOf = (html) => /<main[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1]
  ?? '';

/** 4xk: the brokers page claims no compliance and asks for a
 * walkthrough through the site form. */
export function brokerFaults(pages) {
  const own = pages.filter((p) => BROKERS.test(p.file));
  if (own.length === 0) return ['no Insurance Brokers page was built'];
  return own.flatMap((p) => [
    ...(CLAIM.test(p.html) ? [`${p.file}: claims compliance`] : []),
    ...(hrefs(mainOf(p.html)).some((h) => h.includes('contact')) ? []
      : [`${p.file}: no walkthrough request through the site form`]),
  ]);
}
