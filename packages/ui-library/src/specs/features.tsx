import { MarketingFeatureAlternating, MarketingFeatureBento,
  MarketingFeatureChecklist, MarketingFeatureGrid }
  from "../components/features";
import { KB_NONE, MOTION_STILL, SR_HEADING } from "./common";
import type { MarketingSpec } from "../spec";

const HEAD = ["title*|string|Section heading.", "lede|string|Support line.",
  "eyebrow|string|Small line above the heading."];
const SEC = "Region|section|region named by its heading|aria-labelledby=";

export const FEATURE_SPECS: MarketingSpec[] = [
  { id: "feature-grid", name: "MarketingFeatureGrid", family: "features",
    summary: "Even grid of short features, each with an icon.",
    props: [...HEAD, "items*|MarketingFeature[]|title, body, icon."],
    parts: [SEC, "List|ul|list of features|<ul",
      "Item title|h3|heading level 3|<h3",
      "Icon|svg|decorative, hidden|aria-hidden=\"true\""],
    keyboard: [KB_NONE],
    screenReader: [SR_HEADING, "Icons are hidden from assistive "
      + "technology."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingFeatureGrid title={s.titles.features}
      items={s.features} /> },
  { id: "feature-bento", name: "MarketingFeatureBento", family: "features",
    summary: "A bento: one wide lead feature and others around it.",
    props: [...HEAD, "items*|MarketingFeature[]|The first one leads."],
    parts: [SEC, "List|ul|list of features|<ul",
      "Lead picture|svg|decorative, hidden|aria-hidden=\"true\""],
    keyboard: [KB_NONE],
    screenReader: [SR_HEADING, "Reading order is source order, the "
      + "same on every screen size."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingFeatureBento title={s.titles.bento}
      items={s.features.slice(0, 5)} /> },
  { id: "feature-alternating", name: "MarketingFeatureAlternating",
    family: "features", summary: "Rows of picture and text, swapping "
      + "sides each row.",
    props: [...HEAD, "items*|MarketingStory[]|title, body, art, artLabel."],
    parts: [SEC, "Row|li|list item|<li", "Row title|h3|heading level 3|<h3"],
    keyboard: [KB_NONE],
    screenReader: ["Text always follows the picture in the source, so "
      + "the swap is visual only."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingFeatureAlternating title={s.titles.story}
      items={s.stories} /> },
  { id: "feature-checklist", name: "MarketingFeatureChecklist",
    family: "features", summary: "What is included, as a two-column list.",
    props: [...HEAD, "items*|string[]|One line each."],
    parts: [SEC, "List|ul|list|<ul",
      "Tick|svg|decorative, hidden|aria-hidden=\"true\""],
    keyboard: [KB_NONE],
    screenReader: ["A plain list; ticks are hidden."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingFeatureChecklist title={s.titles.checklist}
      items={s.checklist} /> },
];
