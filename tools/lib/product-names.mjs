// LEDGER 4sv, 4sw: one way to name every product, "MubinFlow - <Name>",
// one shared official logo, and only Marketing self-serve. Pure rules:
// each takes a text (and the list) and returns faults; no file is read
// here. The scan of files is in tools/check-product-names.mjs.
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The rules' words from the list (org/product-names.json). */
export function listOf(cfg) {
  const names = cfg.products.map((p) => `${cfg.brand}${cfg.separator}${p}`);
  const alt = [...cfg.products].sort((a, b) => b.length - a.length)
    .map(esc).join('|');
  return { cfg, names, alt };
}

const fault = (line, rule, hit) => ({ line, rule, hit });

/** Faults of the name forms in one text. */
export function nameFaults(text, list) {
  const { cfg, alt } = list;
  const out = [];
  const forms = [
    [new RegExp(`${cfg.brand} for (?:${alt})`, 'gi'), 'for-form'],
    [new RegExp(`${cfg.brand}(?! - )\\s+(?:${alt})\\b`, 'gi'), 'no-dash'],
    [new RegExp(`${cfg.brand}\\s*[–—]\\s*[A-Za-z]`, 'g'), 'wrong-dash'],
    // "MubinFlow-Marketing" alone is the repository's name, not a form
    [new RegExp(`${cfg.brand}(?: -|- |-(?!Marketing\\b))(?:${alt})`,
      'gi'), 'spacing'],
    [new RegExp(`${cfg.brand} - (?:${cfg.arabicForms.map(esc).join('|')})`,
      'g'), 'arabic-name'],
    [new RegExp(`${cfg.brand} (?:${cfg.arabicForms.map(esc).join('|')})`,
      'g'), 'arabic-name']];
  text.split('\n').forEach((l, i) => {
    for (const [re, rule] of forms) {
      for (const m of l.matchAll(re)) out.push(fault(i + 1, rule, m[0]));
    }
    out.push(...caseFaults(l, i + 1, list));
  });
  return out;
}

/** "MubinFlow - X" where X is not exactly a listed product. */
function caseFaults(l, n, { cfg, alt, names }) {
  const out = [];
  const re = new RegExp(`${cfg.brand} - ([A-Za-z][A-Za-z&]*(?: [A-Za-z&]+)*)`,
    'g');
  for (const m of l.matchAll(re)) {
    const rest = m[1];
    const hit = cfg.products.find((p) => rest.startsWith(p)
      && !/^[A-Za-z]/.test(rest.slice(p.length)));
    if (hit) continue;
    const near = cfg.products.find((p) => rest.toLowerCase()
      .startsWith(p.toLowerCase()));
    if (near) out.push(fault(n, 'wrong-case', m[0]));
    else if (/^[A-Z]/.test(rest) && !/^(?:is|and|or)\b/.test(rest)) {
      out.push(fault(n, 'unlisted-product', m[0]));
    }
  }
  return out;
}

const SELF = new RegExp('sign[- ]?up|register now|start (?:free|now|a '
  + 'trial|today)|free trial|subscribe|buy now|\\bAED ?\\d|\\$ ?\\d|'
  + '\\bprice|\\bpricing', 'i');

/** A sign-up, price or self-serve start on a line naming a product
 * other than the self-serve one (LEDGER 4sw). */
export function selfServeFaults(text, list) {
  const { cfg } = list;
  const others = cfg.products.filter((p) => p !== cfg.selfServe);
  const out = [];
  text.split('\n').forEach((l, i) => {
    const named = others.find((p) => l.includes(
      `${cfg.brand}${cfg.separator}${p}`));
    const marketing = l.includes(`${cfg.brand}${cfg.separator}${
      cfg.selfServe}`);
    if (named && !marketing && SELF.test(l)) {
      out.push(fault(i + 1, 'self-serve', named));
    }
  });
  return out;
}

/** A per-product logo or icon file name (LEDGER 4sv): any shipped
 * logo, icon or mark file whose name carries a product's name. */
export function logoFaults(paths, list) {
  const slugs = list.cfg.products.map((p) => p.toLowerCase()
    .replace(/&/g, '').replace(/\s+/g, '-').replace(/-+/g, '-'))
    .concat(['fnb', 'f-b', 'insurance', 'brokers']);
  return paths.filter((p) => {
    const f = p.toLowerCase();
    return /(?:^|[/_.-])(?:logo|icon|mark|favicon)(?:[._-]|$)/.test(f)
      && slugs.some((s) => f.includes(s));
  }).map((p) => fault(0, 'product-logo', p));
}

const NOT_LIVE = new RegExp('\\b(?:not (?:yet )?live|next|coming soon)\\b'
  + '|غير متاح|التالي|قريباً', 'i');
const TO_CONTACT = new RegExp('\\bStart\\b[^.;\\n]*\\bContact\\b|'
  + 'ابدأ[^.;\\n]*التواصل|زر البدء[^.;\\n]*التواصل', 'i');

/** LEDGER 4sx, 5bk: MubinFlow - Marketing is ready and its Start links
 * to the client app, never to Contact. A sentence naming it that calls it
 * not live, next or coming soon, or sends its Start to Contact. */
export function marketingFaults(text, list) {
  const name = `${list.cfg.brand}${list.cfg.separator}${list.cfg.selfServe}`;
  const out = [];
  text.split('\n').forEach((l, i) => {
    for (const seg of l.split(/[.;]\s|[.;]$/)) {
      if (!seg.includes(name)) continue;
      if (NOT_LIVE.test(seg)) out.push(fault(i + 1, 'marketing-not-live',
        seg.trim().slice(0, 60)));
      if (TO_CONTACT.test(seg)) out.push(fault(i + 1,
        'marketing-start-contact', seg.trim().slice(0, 60)));
    }
    if (/Marketing[^.;\n]*preselected/i.test(l) && /Start/.test(l)
      && /Contact/.test(l)) out.push(fault(i + 1,
      'marketing-start-contact', l.trim().slice(0, 60)));
  });
  return out;
}

const ACTION_AR = /ابدأ|زر |بطاقة|التطبيق|يفتح|متاح/;

/** A product named by its Arabic word in a sentence about the product
 * (an action, the brand or a status): the name stays in Latin letters
 * there. Page names (a list of pages) are not touched. */
export function arabicNameFaults(text, list) {
  const out = [];
  const forms = list.cfg.arabicForms;
  text.split('\n').forEach((l, i) => {
    if (/^\s*(?:الصفحات|Pages)/.test(l)) return;
    const hit = forms.find((f) => l.includes(f));
    if (hit && /[\u0600-\u06FF]/.test(l) && ACTION_AR.test(l)
      && !/^\s*\S*(?:count|label):/.test(l)) {
      out.push(fault(i + 1, 'arabic-bare-name', hit));
    }
  });
  return out;
}
