import { MarketingCookieNotice, MarketingFooterColumns,
  MarketingFooterMinimal } from "../components/footer";
import { MOTION_STILL, TARGETS } from "./common";
import type { MarketingSpec } from "../spec";

export const FOOTER_SPECS: MarketingSpec[] = [
  { id: "footer-columns", name: "MarketingFooterColumns", family: "footer",
    summary: "Brand note, link columns and the legal line.",
    props: ["brand*|MarketingLink|Name and home link.",
      "blurb*|string|One line about the business.",
      "columns*|MarketingFooterColumn[]|heading, links.",
      "legal*|string|Copyright or similar line.",
      "legalLinks|MarketingLink[]|Privacy, terms."],
    parts: ["Landmark|footer|contentinfo|<footer",
      "Column|nav|navigation named by its heading|<nav",
      "Heading|h2|heading level 2|class=\"mf-foot-h\""],
    keyboard: ["Tab moves through the links in order.", TARGETS],
    screenReader: ["The footer is the page's contentinfo landmark; "
      + "each column is a named navigation."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingFooterColumns brand={s.brand}
      blurb={s.ui.blurb} legal={s.ui.legal} legalLinks={s.ui.legalLinks}
      columns={[{ heading: s.titles.services, links: s.links },
        { heading: s.titles.team, links: s.crumbs }]} /> },
  { id: "footer-minimal", name: "MarketingFooterMinimal",
    family: "footer", summary: "One row: brand, a few links, legal line.",
    props: ["brand*|MarketingLink|Name and home link.",
      "links*|MarketingLink[]|A few pages.", "legal*|string|Legal line."],
    parts: ["Landmark|footer|contentinfo|<footer",
      "Links|nav|navigation named Pages|<nav"],
    keyboard: ["Tab moves through the links in order.", TARGETS],
    screenReader: ["Contentinfo landmark with one navigation."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingFooterMinimal brand={s.brand}
      links={s.ui.legalLinks} legal={s.ui.legal} /> },
  { id: "cookie-notice", name: "MarketingCookieNotice", family: "footer",
    summary: "A notice with two equal choices. It does not trap focus.",
    props: ["label*|string|Name of the region.", "text*|string|The notice.",
      "policy*|MarketingLink|Link to the full text.",
      "onChoice|(accepted: boolean) => void|Called with the choice."],
    parts: ["Region|section|region named by label|aria-label=",
      "Decline|button|button|class=\"mf-btn\"",
      "Accept|button|button, same weight as Decline|class=\"mf-btn\""],
    keyboard: ["Tab reaches the link, Decline and Accept; Enter "
      + "chooses and the notice goes.", TARGETS],
    screenReader: ["A named region, not a dialog: the page stays "
      + "usable.", "Both choices look and read the same."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingCookieNotice label={s.ui.cookieLabel}
      text={s.ui.cookieText} policy={s.ui.cookiePolicy} /> },
];
