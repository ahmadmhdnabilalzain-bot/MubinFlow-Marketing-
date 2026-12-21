// Forms on a built page (review round 2): every form is bound to the
// site's own form endpoint, the handler of packages/site-forms that
// hands an enquiry to the client's CRM or inbox. A form with no usable
// action gets `/api/forms/<id>` (a path on the site, so the page's
// form-action 'self' holds) and data-handler="site-forms". The page
// then has no unbound form; the QA gate is told the handler.
export const FORM_HANDLER = 'site-forms';
export const FORM_PATH = '/api/forms/';
const FORM = /<form\b([^>]*)>/gi;
const VAL = '("([^"]*)"|\'([^\']*)\'|([^\\s>"\']+))';
const attr = (tag, n) => new RegExp(`\\s${n}\\s*=\\s*${VAL}`, 'i')
  .exec(tag);
const BOUND = /^(\/(?!\/)|https:\/\/)/;

/** The page with each unbound form bound; { html, bound: [ids] }. */
export function bindForms(html) {
  const bound = [];
  let n = 0;
  const out = html.replace(FORM, (all, rest) => {
    n += 1;
    const act = attr(rest, 'action');
    const have = (act?.[2] ?? act?.[3] ?? act?.[4] ?? '').trim();
    if (BOUND.test(have)) return all;
    const id = (() => { const a = attr(rest, 'id');
      return a?.[2] ?? a?.[3] ?? a?.[4] ?? `form-${n}`; })();
    const slug = id.toLowerCase().replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '') || `form-${n}`;
    const clean = rest.replace(new RegExp(
      `\\s(action|method|data-handler)\\s*=\\s*${VAL}`, 'gi'), '');
    const own = bound.includes(slug) ? `${slug}-${n}` : slug;
    bound.push(own);
    return `<form${clean} action="${FORM_PATH}${own}" method="post" `
      + `data-handler="${FORM_HANDLER}">`;
  });
  return { html: out, bound };
}
