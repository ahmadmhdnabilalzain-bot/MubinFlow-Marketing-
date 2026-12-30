// The sections of the set-up guide PDF of every website zip (LEDGER
// 4rx, 5ei): which there are, what kind each is, and the provider help
// pages its steps were written from (read on GUIDE_READ_ON). Their text
// is in the client Arabic store, one group per section (guide-<id>).
export type GuideKind = "registrar" | "host" | "both" | "pointing";
export type GuidePage = {
  id: string; kind: GuideKind;
  /** The provider's own name, shown as it is in both languages. */
  name?: string;
  /** Else the key of the label in the group guide-start; a section
   * with neither is named by its own title. */
  label?: string;
  sources: readonly string[];
};

/** The day the provider help pages were read. */
export const GUIDE_READ_ON = "2026-12-20";

const GD = "https://www.godaddy.com/help/";
const NC = "https://www.namecheap.com/support/knowledgebase/article.aspx/";
const CF = "https://developers.cloudflare.com/";
const GH = "https://docs.github.com/en/pages/";
const NL = "https://docs.netlify.com/";
const VC = "https://vercel.com/docs/";
const CP = "https://docs.cpanel.net/cpanel/";
const HS = "https://www.hostinger.com/";
const TJ = "https://tasjeel.ae/support-articles/dns/";
const A_REC = `${GD}add-an-a-record-19238`;
const NC_A = `${NC}319/2237/how-can-i-set-up-an-a-address-record-for-my-`
  + "domain/";
const PORK = "https://kb.porkbun.com/article/54-how-to-edit-dns-records"
  + "-with-porkbun";
const CF_DNS = `${CF}dns/manage-dns-records/how-to/create-dns-records/`;
const NL_EXT = `${NL}manage/domains/configure-domains/`
  + "configure-external-dns/";
const NL_SSL = `${NL}manage/domains/secure-domains-with-https/https-ssl/`;
const GH_DOM = `${GH}configuring-a-custom-domain-for-your-github-pages-`
  + "site/managing-a-custom-domain-for-your-github-pages-site";
const GH_SSL = `${GH}getting-started-with-github-pages/securing-your-`
  + "github-pages-site-with-https";
const VC_SSL = `${VC}domains/working-with-ssl`;
const CP_SSL = `${CP}security/ssl-tls-status/`;
const CF_SSL = `${CF}ssl/edge-certificates/universal-ssl/`;

export const GUIDE_PAGES: readonly GuidePage[] = [
  { id: "godaddy", kind: "registrar", name: "GoDaddy",
    sources: [A_REC, `${GD}add-a-cname-record-19236`] },
  { id: "namecheap", kind: "registrar", name: "Namecheap",
    sources: [NC_A, `${NC}9646/2237/how-to-create-a-cname-record-for-`
      + "your-domain/"] },
  { id: "cloudflare", kind: "registrar", name: "Cloudflare Registrar",
    sources: [`${CF}registrar/`, CF_DNS] },
  { id: "squarespace", kind: "registrar", name: "Squarespace Domains",
    sources: ["https://support.squarespace.com/hc/en-us/articles/"
      + "360002101888-Adding-custom-DNS-records-to-your-Squarespace-"
      + "managed-domain"] },
  { id: "hostinger", kind: "both", name: "Hostinger",
    sources: [`${HS}tutorials/how-to-upload-your-website/`,
      "https://support.hostinger.com/en/articles/1583227-how-to-manage-"
      + "dns-records"] },
  { id: "porkbun", kind: "registrar", name: "Porkbun",
    sources: [PORK] },
  { id: "ae", kind: "registrar", label: "n_ae",
    sources: ["https://tdra.gov.ae/en/aeda/accredited-registrars",
      `${TJ}add-edit-dns-records/`, `${TJ}where-edit-dns/`] },
  { id: "netlify", kind: "host", name: "Netlify",
    sources: [NL_EXT, `${NL}deploy/create-deploys/`, NL_SSL] },
  { id: "vercel", kind: "host", name: "Vercel",
    sources: [`${VC}domains/working-with-domains/add-a-domain`,
      `${VC}cli/deploy`, VC_SSL] },
  { id: "cloudflare-pages", kind: "host", name: "Cloudflare Pages",
    sources: [`${CF}pages/get-started/direct-upload/`,
      `${CF}pages/configuration/custom-domains/`] },
  { id: "github-pages", kind: "host", name: "GitHub Pages",
    sources: [`${GH}getting-started-with-github-pages/creating-a-github-`
      + "pages-site", "https://docs.github.com/en/repositories/working-"
      + "with-files/managing-files/adding-a-file-to-a-repository",
    GH_DOM] },
  { id: "cpanel", kind: "host", label: "n_cpanel",
    sources: [`${CP}files/file-manager/`, `${CP}files/ftp-accounts/`] },
  // the two sections of no one provider, so with no provider page
  { id: "any", kind: "host", sources: [] },
  { id: "dns", kind: "pointing", label: "n_dns",
    sources: [A_REC, NC_A, PORK, CF_DNS, NL_EXT] },
  { id: "https", kind: "pointing", label: "n_https",
    sources: [NL_SSL, VC_SSL, CF_SSL, GH_SSL, CP_SSL] },
  { id: "check", kind: "pointing", label: "n_check",
    sources: [GH_DOM] },
  { id: "back", kind: "pointing", sources: [] },
];

/** The group of the store that holds a page's text. */
export const guideGroup = (id: string) => `guide-${id}`;
export const GUIDE_START = guideGroup("start");
