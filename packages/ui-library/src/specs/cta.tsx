import { MarketingCtaBanner, MarketingCtaSplit, MarketingStickyCta }
  from "../components/cta";
import { KB_LINKS, MOTION_STILL, SR_HEADING, TARGETS } from "./common";
import type { MarketingSpec } from "../spec";

const CTA = ["title*|string|The message.", "lede|string|One line.",
  "actions*|MarketingAction[]|One or two buttons."];

export const CTA_SPECS: MarketingSpec[] = [
  { id: "cta-banner", name: "MarketingCtaBanner", family: "cta",
    summary: "A full-width accent band with one message.",
    props: CTA,
    parts: ["Region|section|region named by its heading|aria-labelledby=",
      "Title|h2|heading level 2|<h2", "Actions|a|links|class=\"mf-btn"],
    keyboard: [KB_LINKS, TARGETS], screenReader: [SR_HEADING],
    motion: MOTION_STILL,
    sample: (s) => <MarketingCtaBanner {...s.cta} /> },
  { id: "cta-split", name: "MarketingCtaSplit", family: "cta",
    summary: "A dark panel: message on one side, picture on the other.",
    props: [...CTA, "artLabel|string|Alt text of the picture."],
    parts: ["Region|section|region named by its heading|aria-labelledby=",
      "Picture|svg|decorative or image|class=\"mf-art\"",
      "Actions|a|links|class=\"mf-btn"],
    keyboard: [KB_LINKS, TARGETS], screenReader: [SR_HEADING],
    motion: MOTION_STILL,
    sample: (s) => <MarketingCtaSplit {...s.cta} /> },
  { id: "sticky-cta", name: "MarketingStickyCta", family: "cta",
    summary: "A bar that sticks to the foot of the screen.",
    props: ["label*|string|Name of the region.",
      "text*|string|One short line.",
      "actions*|MarketingAction[]|The main actions."],
    parts: ["Region|aside|complementary named by label|<aside",
      "Actions|a|links|class=\"mf-btn"],
    keyboard: [KB_LINKS, TARGETS],
    screenReader: ["A named complementary region."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingStickyCta label={s.ui.stickyLabel}
      text={s.ui.stickyText} actions={s.cta.actions} /> },
];
