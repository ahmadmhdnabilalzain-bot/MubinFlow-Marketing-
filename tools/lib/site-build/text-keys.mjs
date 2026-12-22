// The words the picked concept needs beyond the page texts. Each is
// website-copy's own; a missing one stops the build and is named.
import { kindOf } from './pages/kind.mjs';

const lines = (at, v, languages) => languages.filter((l) => !v?.[l])
  .map((l) => `website-copy: "${at}.${l}" is missing`);

function homeKeys(home, products, languages) {
  const own = products.flatMap((name) => lines(`home.products[${name}].line`,
    home?.products?.find((p) => p.product === name)?.line, languages));
  return [...lines('home.about.heading', home?.about?.heading, languages),
    ...lines('home.about.text', home?.about?.text, languages),
    ...lines('home.closing.heading', home?.closing?.heading, languages),
    ...own];
}

function faqKeys(page, languages) {
  const at = `pages[${page.path}].faq`;
  const faq = page.copy.faq ?? [];
  if (faq.length < 3 || faq.length > 4) {
    return [`website-copy: "${at}" needs 3 or 4 questions, has ${faq.length}`];
  }
  return faq.flatMap((f, i) => ['question', 'answer']
    .flatMap((k) => lines(`${at}[${i}].${k}`, f[k], languages)));
}

/** Faults for every missing key. `ctx`: the build's base context. */
export function keyFaults(copy, plan, ctx) {
  const body = copy.body ?? copy;
  const { languages, pages } = plan;
  const kinds = pages.map((page) => [page, kindOf(page, ctx)]);
  return [
    ...(ctx.first ? homeKeys(body.home,
      ctx.first.groups.map((g) => g.product.en), languages) : []),
    ...kinds.filter(([, k]) => k === 'product')
      .flatMap(([page]) => faqKeys(page, languages)),
    // "ar" labels the switch to Arabic, "en" the switch to English
    ...(languages.length > 1
      ? lines('languageSwitch', body.languageSwitch, languages) : []),
    ...(kinds.some(([, k]) => k === 'contact')
      ? lines('contactForm.product', body.contactForm?.product, languages)
      : []),
  ];
}
