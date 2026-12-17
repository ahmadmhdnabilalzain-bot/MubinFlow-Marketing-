import { MarketingAnnouncementBar, MarketingBreadcrumbs,
  MarketingLanguageSwitch, MarketingNavbar, MarketingPagination,
  MarketingTabs }
  from "../components/nav";
import { FOCUS, KB_LINKS, MOTION_COLOUR, MOTION_STILL, TARGETS }
  from "./common";
import type { MarketingSpec } from "../spec";

export const NAV_SPECS: MarketingSpec[] = [
  { id: "navbar", name: "MarketingNavbar", family: "nav",
    summary: "Header with skip link, brand, links, one action and a "
      + "mobile menu.",
    props: ["brand*|MarketingLink|Name and home link.",
      "links*|MarketingLink[]|Main pages.",
      "current|string|Href of the page now open (aria-current).",
      "cta|MarketingAction|One button on the far side.",
      "skipTo|string|Target of the skip link; default #main."],
    parts: ["Skip link|a|link, first in tab order|class=\"mf-skip\"",
      "Menu button|button|button with expanded state|aria-expanded=",
      "Links|nav > ul|navigation named Pages|<nav",
      "Current page|a|aria-current=page|aria-current=\"page\""],
    keyboard: ["Tab first reaches the skip link.",
      "On a phone, Enter or Space opens the menu; Escape closes it and "
      + "returns focus to the button.", TARGETS],
    screenReader: ["The menu button says Menu or Close menu and "
      + "reports expanded or collapsed.",
      "The current page is announced as the current page."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingNavbar brand={s.brand} links={s.links}
      current="#pricing" cta={s.navCta} /> },
  { id: "breadcrumbs", name: "MarketingBreadcrumbs", family: "nav",
    summary: "Where the visitor is, as an ordered list of links.",
    props: ["items*|MarketingLink[]|From home to the current page."],
    parts: ["Landmark|nav|navigation named Breadcrumb|<nav",
      "List|ol|ordered list|<ol", "Last item|a|aria-current=page|"
      + "aria-current=\"page\""],
    keyboard: [KB_LINKS, TARGETS],
    screenReader: ["An ordered list inside a named navigation; the "
      + "last item is the current page.",
      "Separators are drawn by CSS and not read."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingBreadcrumbs items={s.crumbs} /> },
  { id: "tabs", name: "MarketingTabs", family: "nav",
    summary: "Tabs with one panel shown at a time.",
    props: ["label*|string|Name of the tab list.",
      "tabs*|{id,label,content}[]|The tabs and their panels."],
    parts: ["Tab list|div|tablist|role=\"tablist\"",
      "Tab|button|tab with selected state|role=\"tab\"",
      "Panel|div|tabpanel named by its tab|role=\"tabpanel\""],
    keyboard: ["Tab enters the list on the selected tab only.",
      "Left and Right arrows move between tabs (swapped in Arabic); "
      + "Home and End jump to the ends.", TARGETS],
    screenReader: ["Each tab reports its position and selected state.",
      "Each panel is named by its tab."],
    motion: MOTION_COLOUR,
    sample: (s) => <MarketingTabs label={s.ui.tabsLabel}
      tabs={s.tabs.map((t) => ({ id: t.id, label: t.label,
        content: <p>{t.text}</p> }))} /> },
  { id: "announcement-bar", name: "MarketingAnnouncementBar",
    family: "nav", summary: "A thin strip above the header that can "
      + "be dismissed.",
    props: ["text*|string|The announcement.", "label*|string|Name of the "
      + "region.", "link|MarketingLink|One link after the text."],
    parts: ["Region|aside|complementary named by label|<aside",
      "Dismiss|button|button named Dismiss|class=\"mf-icon-btn\""],
    keyboard: ["Tab reaches the link then Dismiss; Enter removes the "
      + "bar.", TARGETS],
    screenReader: ["Named region; the dismiss button has a text name."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingAnnouncementBar label={s.ui.announce}
      text={s.ui.announceText} link={s.ui.announceLink} /> },
  { id: "language-switch", name: "MarketingLanguageSwitch",
    family: "nav", summary: "Links between the English and Arabic "
      + "versions of a page.",
    props: ["options*|MarketingLangOption[]|lang, label, href, current."],
    parts: ["Landmark|nav|navigation named Language|<nav",
      "Link|a|link with its own lang and hreflang|hrefLang=",
      "Current|a|aria-current=true|aria-current=\"true\""],
    keyboard: [KB_LINKS, TARGETS],
    screenReader: ["Each link is read in its own language, so the "
      + "Arabic name is spoken in Arabic.", FOCUS],
    motion: MOTION_STILL,
    sample: (s) => <MarketingLanguageSwitch options={s.langs} /> },
  { id: "pagination", name: "MarketingPagination", family: "nav",
    summary: "Numbered pages with previous and next.",
    props: ["page*|number|The page now open (from 1).",
      "pages*|number|How many pages there are.",
      "hrefFor*|(n: number) => string|Link for a page number."],
    parts: ["Landmark|nav|navigation named Pages|<nav",
      "List|ol|ordered list|<ol", "Current|a|aria-current=page|"
      + "aria-current=\"page\""],
    keyboard: [KB_LINKS, TARGETS],
    screenReader: ["Each number is read as Page N; arrows say "
      + "Previous and Next."],
    motion: MOTION_STILL,
    sample: () => <MarketingPagination page={2} pages={5}
      hrefFor={(n) => `#page-${n}`} /> },
];
