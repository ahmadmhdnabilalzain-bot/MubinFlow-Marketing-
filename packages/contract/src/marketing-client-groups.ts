// LEDGER 4me: client-facing text kept in the Arabic store
// as one group file per source (org/client-arabic/groups/<group>.json,
// each holding `en` and `ar`), merged into the store by
// marketing-client-arabic.ts so each group is gated on its own.
// Written by tools/arabic-move.mjs (the import list).

import g0 from
  "../../../org/client-arabic/groups/brand-kit-guide-ar.json";
import g1 from
  "../../../org/client-arabic/groups/business-kit-forms-commercial.json";
import g2 from
  "../../../org/client-arabic/groups/business-kit-forms-labels.json";
import g3 from
  "../../../org/client-arabic/groups/business-kit-forms-letter.json";
import g4 from
  "../../../org/client-arabic/groups/business-kit-labels.json";
import g5 from
  "../../../org/client-arabic/groups/consent-texts.json";
import g6 from
  "../../../org/client-arabic/groups/contract-marketing-product-client.json";
import g7 from
  "../../../org/client-arabic/groups/email-build-footer.json";
import g8 from
  "../../../org/client-arabic/groups/forms-words.json";
import g9 from
  "../../../org/client-arabic/groups/guide-ae.json";
import g10 from
  "../../../org/client-arabic/groups/guide-check.json";
import g11 from
  "../../../org/client-arabic/groups/guide-cloudflare-pages.json";
import g12 from
  "../../../org/client-arabic/groups/guide-cloudflare.json";
import g13 from
  "../../../org/client-arabic/groups/guide-cpanel.json";
import g14 from
  "../../../org/client-arabic/groups/guide-dns.json";
import g15 from
  "../../../org/client-arabic/groups/guide-github-pages.json";
import g16 from
  "../../../org/client-arabic/groups/guide-godaddy.json";
import g17 from
  "../../../org/client-arabic/groups/guide-hostinger.json";
import g18 from
  "../../../org/client-arabic/groups/guide-https.json";
import g19 from
  "../../../org/client-arabic/groups/guide-namecheap.json";
import g20 from
  "../../../org/client-arabic/groups/guide-netlify.json";
import g21 from
  "../../../org/client-arabic/groups/guide-porkbun.json";
import g22 from
  "../../../org/client-arabic/groups/guide-squarespace.json";
import g23 from
  "../../../org/client-arabic/groups/guide-start.json";
import g24 from
  "../../../org/client-arabic/groups/guide-vercel.json";
import g25 from
  "../../../org/client-arabic/groups/lib-logo-guide.json";
import g26 from
  "../../../org/client-arabic/groups/marketing-expectation.json";
import g27 from
  "../../../org/client-arabic/groups/marketing-gulf-calendar-data.json";
import g28 from
  "../../../org/client-arabic/groups/notify-words.json";
import g29 from
  "../../../org/client-arabic/groups/page-templates-copy-ai.json";
import g30 from
  "../../../org/client-arabic/groups/page-templates-copy-clinic.json";
import g31 from
  "../../../org/client-arabic/groups/page-templates-copy-heads.json";
import g32 from
  "../../../org/client-arabic/groups/page-templates-copy-shop.json";
import g33 from
  "../../../org/client-arabic/groups/page-templates-copy-trade.json";
import g34 from
  "../../../org/client-arabic/groups/proof-cafe-content.json";
import g35 from
  "../../../org/client-arabic/groups/proof-clinic-content-core.json";
import g36 from
  "../../../org/client-arabic/groups/proof-clinic-content-data.json";
import g37 from
  "../../../org/client-arabic/groups/proof-clinic-content-form.json";
import g38 from
  "../../../org/client-arabic/groups/proof-clinic-content-home.json";
import g39 from
  "../../../org/client-arabic/groups/proof-clinic-content-pages.json";
import g40 from
  "../../../org/client-arabic/groups/proof-clinic-layout.json";
import g41 from
  "../../../org/client-arabic/groups/proof-gpu-content.json";
import g42 from
  "../../../org/client-arabic/groups/proof-gpu-page.json";
import g43 from
  "../../../org/client-arabic/groups/proof-law-content-article.json";
import g44 from
  "../../../org/client-arabic/groups/proof-law-content-common.json";
import g45 from
  "../../../org/client-arabic/groups/proof-law-content-expertise.json";
import g46 from
  "../../../org/client-arabic/groups/proof-law-content-home.json";
import g47 from
  "../../../org/client-arabic/groups/proof-law-content-redline.json";
import g48 from
  "../../../org/client-arabic/groups/proof-scroll-copy.json";
import g49 from
  "../../../org/client-arabic/groups/services-support-answer.json";
import g50 from
  "../../../org/client-arabic/groups/services-support-decide.json";
import g51 from
  "../../../org/client-arabic/groups/services-support-entry.json";
import g52 from
  "../../../org/client-arabic/groups/signup-invoice.json";
import g53 from
  "../../../org/client-arabic/groups/signup-terms-plain.json";
import g54 from
  "../../../org/client-arabic/groups/site-deploy-scheduler-words.json";
import g55 from
  "../../../org/client-arabic/groups/site-editor-i18n.json";
import g56 from
  "../../../org/client-arabic/groups/tools-client-questions.json";
import g57 from
  "../../../org/client-arabic/groups/tools-watermark.json";
import g58 from
  "../../../org/client-arabic/groups/ui-library-samples-ar.json";
import g59 from
  "../../../org/client-arabic/groups/ui-library-strings.json";
import g60 from
  "../../../org/client-arabic/groups/worker-service-logo-watch.json";
import g61 from
  "../../../org/client-arabic/groups/worker-service-schedule-order-texts.json";

type Group = Readonly<Record<string, string | readonly string[]>>;
type File = { readonly en: Group; readonly ar: Group };

const FILES: Readonly<Record<string, File>> = {
  "brand-kit-guide-ar": g0,
  "business-kit-forms-commercial": g1,
  "business-kit-forms-labels": g2,
  "business-kit-forms-letter": g3,
  "business-kit-labels": g4,
  "consent-texts": g5,
  "contract-marketing-product-client": g6,
  "email-build-footer": g7,
  "forms-words": g8,
  "guide-ae": g9,
  "guide-check": g10,
  "guide-cloudflare-pages": g11,
  "guide-cloudflare": g12,
  "guide-cpanel": g13,
  "guide-dns": g14,
  "guide-github-pages": g15,
  "guide-godaddy": g16,
  "guide-hostinger": g17,
  "guide-https": g18,
  "guide-namecheap": g19,
  "guide-netlify": g20,
  "guide-porkbun": g21,
  "guide-squarespace": g22,
  "guide-start": g23,
  "guide-vercel": g24,
  "lib-logo-guide": g25,
  "marketing-expectation": g26,
  "marketing-gulf-calendar-data": g27,
  "notify-words": g28,
  "page-templates-copy-ai": g29,
  "page-templates-copy-clinic": g30,
  "page-templates-copy-heads": g31,
  "page-templates-copy-shop": g32,
  "page-templates-copy-trade": g33,
  "proof-cafe-content": g34,
  "proof-clinic-content-core": g35,
  "proof-clinic-content-data": g36,
  "proof-clinic-content-form": g37,
  "proof-clinic-content-home": g38,
  "proof-clinic-content-pages": g39,
  "proof-clinic-layout": g40,
  "proof-gpu-content": g41,
  "proof-gpu-page": g42,
  "proof-law-content-article": g43,
  "proof-law-content-common": g44,
  "proof-law-content-expertise": g45,
  "proof-law-content-home": g46,
  "proof-law-content-redline": g47,
  "proof-scroll-copy": g48,
  "services-support-answer": g49,
  "services-support-decide": g50,
  "services-support-entry": g51,
  "signup-invoice": g52,
  "signup-terms-plain": g53,
  "site-deploy-scheduler-words": g54,
  "site-editor-i18n": g55,
  "tools-client-questions": g56,
  "tools-watermark": g57,
  "ui-library-samples-ar": g58,
  "ui-library-strings": g59,
  "worker-service-logo-watch": g60,
  "worker-service-schedule-order-texts": g61,
};

/** The groups held as files, in one language. */
export const marketingClientGroupFiles = (lang: "en" | "ar"):
  Readonly<Record<string, Group>> => Object.fromEntries(
  Object.entries(FILES).map(([g, f]) => [g, f[lang]]));
