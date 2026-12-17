import { MarketingHeroCentred, MarketingHeroLead, MarketingHeroSplit }
  from "../components/hero";
import { FOCUS, KB_LINKS, MOTION_RISE, SR_HEADING } from "./common";
import type { MarketingSpec } from "../spec";

const COPY = ["eyebrow|string|Small line above the title.",
  "title*|string|The page's main heading (h1).",
  "lede|string|One or two sentences of support.",
  "actions|MarketingAction[]|Up to two buttons: label, href, variant.",
  "note|string|Small print beneath the buttons."];

export const HERO_SPECS: MarketingSpec[] = [
  { id: "hero-centred", name: "MarketingHeroCentred", family: "hero",
    summary: "Centred headline, support line and two actions.",
    props: COPY,
    parts: ["Region|section|labelled by the heading|aria-labelledby=",
      "Title|h1|heading level 1|<h1", "Actions|a|links|class=\"mf-btn"],
    keyboard: [KB_LINKS, FOCUS],
    screenReader: [SR_HEADING, "The region is named by its heading.",
      "Button arrows are hidden from assistive technology."],
    motion: MOTION_RISE,
    sample: (s) => <MarketingHeroCentred {...s.hero} /> },
  { id: "hero-split", name: "MarketingHeroSplit", family: "hero",
    summary: "Text beside a picture; the sides swap in Arabic.",
    props: [...COPY, "media|ReactNode|Your own picture or video; a "
      + "drawn picture shows if left out.",
    "mediaLabel|string|Alt text; leave out when the picture is decorative.",
    "mediaFirst|boolean|Put the picture first."],
    parts: ["Region|section|labelled by the heading|aria-labelledby=",
      "Title|h1|heading level 1|<h1", "Picture|svg|decorative or "
      + "image with label|class=\"mf-art\""],
    keyboard: [KB_LINKS, FOCUS],
    screenReader: [SR_HEADING, "A picture with no label is hidden from "
      + "assistive technology; with a label it is announced as an image."],
    motion: MOTION_RISE,
    sample: (s) => <MarketingHeroSplit {...s.hero}
      mediaLabel={s.hero.title} /> },
  { id: "hero-lead", name: "MarketingHeroLead", family: "hero",
    summary: "Headline beside a one-field sign-up form.",
    props: [...COPY, "formLabel*|string|Accessible name of the form.",
      "fieldLabel*|string|Visible label of the email field.",
      "submitLabel*|string|Text of the button.",
      "action|string|Where the form posts when no handler is given.",
      "onSubmit|(email: string) => void|Handle the email in the page."],
    parts: ["Form|form|form named by its label|<form",
      "Email|input type=email|textbox with a visible label|type=\"email\"",
      "Status|p|status, announced politely|role=\"status\""],
    keyboard: ["Tab reaches the field then the button; Enter submits.",
      FOCUS],
    screenReader: ["The email field has a visible label and is marked "
      + "required for assistive technology.",
      "The thank-you line is a status region, announced when it appears."],
    motion: MOTION_RISE,
    sample: (s) => <MarketingHeroLead onSubmit={() => undefined} {...s.hero}
      {...s.heroLead} /> },
];
