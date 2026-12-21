// LEDGER 4me: the set-up guide text kept in the client Arabic store as
// one group file per page (org/client-arabic/groups/guide-<id>.json,
// each holding `en` and `ar`). Merged into the store by
// marketing-client-arabic.ts, so each page is gated on its own.

import gStart from
  "../../../org/client-arabic/groups/guide-start.json";
import gGodaddy from
  "../../../org/client-arabic/groups/guide-godaddy.json";
import gNamecheap from
  "../../../org/client-arabic/groups/guide-namecheap.json";
import gCloudflare from
  "../../../org/client-arabic/groups/guide-cloudflare.json";
import gSquarespace from
  "../../../org/client-arabic/groups/guide-squarespace.json";
import gHostinger from
  "../../../org/client-arabic/groups/guide-hostinger.json";
import gPorkbun from
  "../../../org/client-arabic/groups/guide-porkbun.json";
import gAe from
  "../../../org/client-arabic/groups/guide-ae.json";
import gNetlify from
  "../../../org/client-arabic/groups/guide-netlify.json";
import gVercel from
  "../../../org/client-arabic/groups/guide-vercel.json";
import gCloudflarePages from
  "../../../org/client-arabic/groups/guide-cloudflare-pages.json";
import gGithubPages from
  "../../../org/client-arabic/groups/guide-github-pages.json";
import gCpanel from
  "../../../org/client-arabic/groups/guide-cpanel.json";
import gDns from
  "../../../org/client-arabic/groups/guide-dns.json";
import gHttps from
  "../../../org/client-arabic/groups/guide-https.json";
import gCheck from
  "../../../org/client-arabic/groups/guide-check.json";

import gSocial from
  "../../../org/client-arabic/groups/social.json";
import gAdsOrder from
  "../../../org/client-arabic/groups/ads-order.json";
import gScheduleOrder from
  "../../../org/client-arabic/groups/schedule-order.json";

import gSectors from
  "../../../org/client-arabic/groups/sectors.json";
import gCities from
  "../../../org/client-arabic/groups/cities.json";
import gOccasions from
  "../../../org/client-arabic/groups/occasions.json";
import gPrintLabels from
  "../../../org/client-arabic/groups/print-labels.json";
import gInvoice from
  "../../../org/client-arabic/groups/invoice.json";
import gTermsPlain from
  "../../../org/client-arabic/groups/terms-plain.json";
import gEmailFooter from
  "../../../org/client-arabic/groups/email-footer.json";
import gServiceNames from
  "../../../org/client-arabic/groups/service-names.json";
import gBrandGuide from
  "../../../org/client-arabic/groups/brand-guide.json";
import gLogoGuide from
  "../../../org/client-arabic/groups/logo-guide.json";
import gAppStartAds from
  "../../../org/client-arabic/groups/app-start-ads.json";
import gAppStartSocial from
  "../../../org/client-arabic/groups/app-start-social.json";
import gAppStudy from
  "../../../org/client-arabic/groups/app-study.json";
import gAppSetup from
  "../../../org/client-arabic/groups/app-setup.json";
import gAppFinish from
  "../../../org/client-arabic/groups/app-finish.json";
import gAppOrders from
  "../../../org/client-arabic/groups/app-orders.json";

type Group = Readonly<Record<string, string | readonly string[]>>;
type File = { readonly en: Group; readonly ar: Group };

const FILES: Readonly<Record<string, File>> = {
  "guide-start": gStart,
  "guide-godaddy": gGodaddy,
  "guide-namecheap": gNamecheap,
  "guide-cloudflare": gCloudflare,
  "guide-squarespace": gSquarespace,
  "guide-hostinger": gHostinger,
  "guide-porkbun": gPorkbun,
  "guide-ae": gAe,
  "guide-netlify": gNetlify,
  "guide-vercel": gVercel,
  "guide-cloudflare-pages": gCloudflarePages,
  "guide-github-pages": gGithubPages,
  "guide-cpanel": gCpanel,
  "guide-dns": gDns,
  "guide-https": gHttps,
  "guide-check": gCheck,
  social: gSocial,
  "ads-order": gAdsOrder,
  "schedule-order": gScheduleOrder,
  sectors: gSectors,
  cities: gCities,
  occasions: gOccasions,
  "print-labels": gPrintLabels,
  "invoice": gInvoice,
  "terms-plain": gTermsPlain,
  "email-footer": gEmailFooter,
  "service-names": gServiceNames,
  "brand-guide": gBrandGuide,
  "logo-guide": gLogoGuide,
  "app-start-ads": gAppStartAds,
  "app-start-social": gAppStartSocial,
  "app-study": gAppStudy,
  "app-setup": gAppSetup,
  "app-finish": gAppFinish,
  "app-orders": gAppOrders,
};

/** The groups held as files, in one language. */
export const marketingClientGroupFiles = (lang: "en" | "ar"):
  Readonly<Record<string, Group>> => Object.fromEntries(
  Object.entries(FILES).map(([g, f]) => [g, f[lang]]));
