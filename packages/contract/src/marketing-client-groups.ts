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
  "../../../org/client-arabic/groups/guide-ae.json";
import g9 from
  "../../../org/client-arabic/groups/guide-check.json";
import g10 from
  "../../../org/client-arabic/groups/guide-cloudflare-pages.json";
import g11 from
  "../../../org/client-arabic/groups/guide-cloudflare.json";
import g12 from
  "../../../org/client-arabic/groups/guide-cpanel.json";
import g13 from
  "../../../org/client-arabic/groups/guide-dns.json";
import g14 from
  "../../../org/client-arabic/groups/guide-github-pages.json";
import g15 from
  "../../../org/client-arabic/groups/guide-godaddy.json";
import g16 from
  "../../../org/client-arabic/groups/guide-hostinger.json";
import g17 from
  "../../../org/client-arabic/groups/guide-https.json";
import g18 from
  "../../../org/client-arabic/groups/guide-namecheap.json";
import g19 from
  "../../../org/client-arabic/groups/guide-netlify.json";
import g20 from
  "../../../org/client-arabic/groups/guide-porkbun.json";
import g21 from
  "../../../org/client-arabic/groups/guide-squarespace.json";
import g22 from
  "../../../org/client-arabic/groups/guide-start.json";
import g23 from
  "../../../org/client-arabic/groups/guide-vercel.json";
import g24 from
  "../../../org/client-arabic/groups/marketing-expectation.json";
import g25 from
  "../../../org/client-arabic/groups/marketing-gulf-calendar-data.json";
import g26 from
  "../../../org/client-arabic/groups/notify-words.json";
import g27 from
  "../../../org/client-arabic/groups/page-templates-copy-ai.json";
import g28 from
  "../../../org/client-arabic/groups/page-templates-copy-clinic.json";
import g29 from
  "../../../org/client-arabic/groups/page-templates-copy-heads.json";
import g30 from
  "../../../org/client-arabic/groups/page-templates-copy-shop.json";
import g31 from
  "../../../org/client-arabic/groups/page-templates-copy-trade.json";
import g32 from
  "../../../org/client-arabic/groups/proof-cafe-content.json";
import g33 from
  "../../../org/client-arabic/groups/proof-clinic-content-core.json";
import g34 from
  "../../../org/client-arabic/groups/proof-clinic-content-data.json";
import g35 from
  "../../../org/client-arabic/groups/proof-clinic-content-form.json";
import g36 from
  "../../../org/client-arabic/groups/proof-clinic-content-home.json";
import g37 from
  "../../../org/client-arabic/groups/proof-clinic-content-pages.json";
import g38 from
  "../../../org/client-arabic/groups/proof-clinic-layout.json";
import g39 from
  "../../../org/client-arabic/groups/proof-gpu-content.json";
import g40 from
  "../../../org/client-arabic/groups/proof-gpu-page.json";
import g41 from
  "../../../org/client-arabic/groups/proof-law-content-article.json";
import g42 from
  "../../../org/client-arabic/groups/proof-law-content-common.json";
import g43 from
  "../../../org/client-arabic/groups/proof-law-content-expertise.json";
import g44 from
  "../../../org/client-arabic/groups/proof-law-content-home.json";
import g45 from
  "../../../org/client-arabic/groups/proof-law-content-redline.json";
import g46 from
  "../../../org/client-arabic/groups/proof-scroll-copy.json";
import g47 from
  "../../../org/client-arabic/groups/services-support-answer.json";
import g48 from
  "../../../org/client-arabic/groups/services-support-entry.json";
import g49 from
  "../../../org/client-arabic/groups/signup-invoice.json";
import g50 from
  "../../../org/client-arabic/groups/signup-terms-plain.json";
import g51 from
  "../../../org/client-arabic/groups/site-deploy-scheduler-words.json";
import g52 from
  "../../../org/client-arabic/groups/site-editor-i18n.json";
import g53 from
  "../../../org/client-arabic/groups/tools-client-questions.json";
import g54 from
  "../../../org/client-arabic/groups/tools-watermark.json";
import g55 from
  "../../../org/client-arabic/groups/ui-library-samples-ar.json";
import g56 from
  "../../../org/client-arabic/groups/ui-library-strings.json";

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
  "guide-ae": g8,
  "guide-check": g9,
  "guide-cloudflare-pages": g10,
  "guide-cloudflare": g11,
  "guide-cpanel": g12,
  "guide-dns": g13,
  "guide-github-pages": g14,
  "guide-godaddy": g15,
  "guide-hostinger": g16,
  "guide-https": g17,
  "guide-namecheap": g18,
  "guide-netlify": g19,
  "guide-porkbun": g20,
  "guide-squarespace": g21,
  "guide-start": g22,
  "guide-vercel": g23,
  "marketing-expectation": g24,
  "marketing-gulf-calendar-data": g25,
  "notify-words": g26,
  "page-templates-copy-ai": g27,
  "page-templates-copy-clinic": g28,
  "page-templates-copy-heads": g29,
  "page-templates-copy-shop": g30,
  "page-templates-copy-trade": g31,
  "proof-cafe-content": g32,
  "proof-clinic-content-core": g33,
  "proof-clinic-content-data": g34,
  "proof-clinic-content-form": g35,
  "proof-clinic-content-home": g36,
  "proof-clinic-content-pages": g37,
  "proof-clinic-layout": g38,
  "proof-gpu-content": g39,
  "proof-gpu-page": g40,
  "proof-law-content-article": g41,
  "proof-law-content-common": g42,
  "proof-law-content-expertise": g43,
  "proof-law-content-home": g44,
  "proof-law-content-redline": g45,
  "proof-scroll-copy": g46,
  "services-support-answer": g47,
  "services-support-entry": g48,
  "signup-invoice": g49,
  "signup-terms-plain": g50,
  "site-deploy-scheduler-words": g51,
  "site-editor-i18n": g52,
  "tools-client-questions": g53,
  "tools-watermark": g54,
  "ui-library-samples-ar": g55,
  "ui-library-strings": g56,
};

/** The groups held as files, in one language. */
export const marketingClientGroupFiles = (lang: "en" | "ar"):
  Readonly<Record<string, Group>> => Object.fromEntries(
  Object.entries(FILES).map(([g, f]) => [g, f[lang]]));
