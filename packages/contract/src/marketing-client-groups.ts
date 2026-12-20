// LEDGER 4me: client-facing text kept in the Arabic store
// as one group file per source (org/client-arabic/groups/<group>.json,
// each holding `en` and `ar`), merged into the store by
// marketing-client-arabic.ts so each group is gated on its own.
// Written by tools/arabic-move.mjs (the import list).

import g0 from
  "../../../org/client-arabic/groups/brand-kit-guide-ar.json";
import g1 from
  "../../../org/client-arabic/groups/business-kit-forms-labels.json";
import g2 from
  "../../../org/client-arabic/groups/business-kit-labels.json";
import g3 from
  "../../../org/client-arabic/groups/consent-texts.json";
import g4 from
  "../../../org/client-arabic/groups/contract-marketing-product-client.json";
import g5 from
  "../../../org/client-arabic/groups/email-build-footer.json";
import g6 from
  "../../../org/client-arabic/groups/guide-ae.json";
import g7 from
  "../../../org/client-arabic/groups/guide-check.json";
import g8 from
  "../../../org/client-arabic/groups/guide-cloudflare-pages.json";
import g9 from
  "../../../org/client-arabic/groups/guide-cloudflare.json";
import g10 from
  "../../../org/client-arabic/groups/guide-cpanel.json";
import g11 from
  "../../../org/client-arabic/groups/guide-dns.json";
import g12 from
  "../../../org/client-arabic/groups/guide-github-pages.json";
import g13 from
  "../../../org/client-arabic/groups/guide-godaddy.json";
import g14 from
  "../../../org/client-arabic/groups/guide-hostinger.json";
import g15 from
  "../../../org/client-arabic/groups/guide-https.json";
import g16 from
  "../../../org/client-arabic/groups/guide-namecheap.json";
import g17 from
  "../../../org/client-arabic/groups/guide-netlify.json";
import g18 from
  "../../../org/client-arabic/groups/guide-porkbun.json";
import g19 from
  "../../../org/client-arabic/groups/guide-squarespace.json";
import g20 from
  "../../../org/client-arabic/groups/guide-start.json";
import g21 from
  "../../../org/client-arabic/groups/guide-vercel.json";
import g22 from
  "../../../org/client-arabic/groups/lib-notify-words.json";
import g23 from
  "../../../org/client-arabic/groups/marketing-expectation.json";
import g24 from
  "../../../org/client-arabic/groups/marketing-gulf-calendar-data.json";
import g25 from
  "../../../org/client-arabic/groups/page-templates-copy-ai.json";
import g26 from
  "../../../org/client-arabic/groups/page-templates-copy-clinic.json";
import g27 from
  "../../../org/client-arabic/groups/page-templates-copy-heads.json";
import g28 from
  "../../../org/client-arabic/groups/page-templates-copy-shop.json";
import g29 from
  "../../../org/client-arabic/groups/page-templates-copy-trade.json";
import g30 from
  "../../../org/client-arabic/groups/proof-cafe-content.json";
import g31 from
  "../../../org/client-arabic/groups/proof-clinic-content-core.json";
import g32 from
  "../../../org/client-arabic/groups/proof-clinic-content-data.json";
import g33 from
  "../../../org/client-arabic/groups/proof-clinic-content-form.json";
import g34 from
  "../../../org/client-arabic/groups/proof-clinic-content-home.json";
import g35 from
  "../../../org/client-arabic/groups/proof-clinic-content-pages.json";
import g36 from
  "../../../org/client-arabic/groups/proof-clinic-layout.json";
import g37 from
  "../../../org/client-arabic/groups/proof-gpu-content.json";
import g38 from
  "../../../org/client-arabic/groups/proof-gpu-page.json";
import g39 from
  "../../../org/client-arabic/groups/proof-law-content-article.json";
import g40 from
  "../../../org/client-arabic/groups/proof-law-content-common.json";
import g41 from
  "../../../org/client-arabic/groups/proof-law-content-expertise.json";
import g42 from
  "../../../org/client-arabic/groups/proof-law-content-home.json";
import g43 from
  "../../../org/client-arabic/groups/proof-law-content-redline.json";
import g44 from
  "../../../org/client-arabic/groups/proof-scroll-copy.json";
import g45 from
  "../../../org/client-arabic/groups/signup-invoice.json";
import g46 from
  "../../../org/client-arabic/groups/signup-terms-plain.json";
import g47 from
  "../../../org/client-arabic/groups/site-deploy-scheduler-words.json";
import g48 from
  "../../../org/client-arabic/groups/site-editor-i18n.json";
import g49 from
  "../../../org/client-arabic/groups/ui-library-samples-ar.json";
import g50 from
  "../../../org/client-arabic/groups/ui-library-strings.json";
import g51 from
  "../../../org/client-arabic/groups/worker-service-order-texts.json";

type Group = Readonly<Record<string, string | readonly string[]>>;
type File = { readonly en: Group; readonly ar: Group };

const FILES: Readonly<Record<string, File>> = {
  "brand-kit-guide-ar": g0,
  "business-kit-forms-labels": g1,
  "business-kit-labels": g2,
  "consent-texts": g3,
  "contract-marketing-product-client": g4,
  "email-build-footer": g5,
  "guide-ae": g6,
  "guide-check": g7,
  "guide-cloudflare-pages": g8,
  "guide-cloudflare": g9,
  "guide-cpanel": g10,
  "guide-dns": g11,
  "guide-github-pages": g12,
  "guide-godaddy": g13,
  "guide-hostinger": g14,
  "guide-https": g15,
  "guide-namecheap": g16,
  "guide-netlify": g17,
  "guide-porkbun": g18,
  "guide-squarespace": g19,
  "guide-start": g20,
  "guide-vercel": g21,
  "lib-notify-words": g22,
  "marketing-expectation": g23,
  "marketing-gulf-calendar-data": g24,
  "page-templates-copy-ai": g25,
  "page-templates-copy-clinic": g26,
  "page-templates-copy-heads": g27,
  "page-templates-copy-shop": g28,
  "page-templates-copy-trade": g29,
  "proof-cafe-content": g30,
  "proof-clinic-content-core": g31,
  "proof-clinic-content-data": g32,
  "proof-clinic-content-form": g33,
  "proof-clinic-content-home": g34,
  "proof-clinic-content-pages": g35,
  "proof-clinic-layout": g36,
  "proof-gpu-content": g37,
  "proof-gpu-page": g38,
  "proof-law-content-article": g39,
  "proof-law-content-common": g40,
  "proof-law-content-expertise": g41,
  "proof-law-content-home": g42,
  "proof-law-content-redline": g43,
  "proof-scroll-copy": g44,
  "signup-invoice": g45,
  "signup-terms-plain": g46,
  "site-deploy-scheduler-words": g47,
  "site-editor-i18n": g48,
  "ui-library-samples-ar": g49,
  "ui-library-strings": g50,
  "worker-service-order-texts": g51,
};

/** The groups held as files, in one language. */
export const marketingClientGroupFiles = (lang: "en" | "ar"):
  Readonly<Record<string, Group>> => Object.fromEntries(
  Object.entries(FILES).map(([g, f]) => [g, f[lang]]));
