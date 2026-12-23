import { MarketingLogoMarquee, MarketingLogoWall, MarketingTestimonialCarousel,
  MarketingTestimonialGrid, MarketingTestimonialQuote, MarketingTrustBadges }
  from "../components/proof";
import { FOCUS, KB_NONE, MOTION_STILL, TARGETS } from "./common";
import type { MarketingSpec } from "../spec";

const QUOTE = "figure|figure with a caption|<figure";
export const PROOF_SPECS: MarketingSpec[] = [
  { id: "testimonial-grid", name: "MarketingTestimonialGrid",
    family: "proof", summary: "Several short quotes in a grid.",
    props: ["title*|string|Section heading.",
      "items*|MarketingQuote[]|quote, name, role."],
    parts: ["Quote|blockquote|quotation|<blockquote",
      `Card|${QUOTE}`, "Caption|figcaption|name and role|<figcaption"],
    keyboard: [KB_NONE],
    screenReader: ["Each quote is a figure whose caption names the "
      + "speaker."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingTestimonialGrid title={s.titles.testimonials}
      items={s.quotes} /> },
  { id: "testimonial-quote", name: "MarketingTestimonialQuote",
    family: "proof", summary: "One large quote with the person beneath.",
    props: ["quote*|MarketingQuote|quote, name, role.",
      "label*|string|Name of the region."],
    parts: ["Region|section|region named by label|aria-label=",
      "Quote|blockquote|quotation|<blockquote",
      "Caption|figcaption|name and role|<figcaption"],
    keyboard: [KB_NONE],
    screenReader: ["A named region holding one figure."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingTestimonialQuote label={s.titles.big}
      quote={s.quotes[0]!} /> },
  { id: "testimonial-carousel", name: "MarketingTestimonialCarousel",
    family: "proof", summary: "Quotes one at a time, moved by hand.",
    props: ["title*|string|Name of the carousel.",
      "items*|MarketingQuote[]|quote, name, role."],
    parts: ["Carousel|section|carousel (aria-roledescription)|"
      + "aria-roledescription=\"carousel\"",
      "Slide|div|group, slide N of M|aria-roledescription=\"slide\"",
      "Buttons|button|Previous and Next|class=\"mf-icon-btn\""],
    keyboard: ["Tab reaches Previous and Next; Enter or Space moves.",
      TARGETS, FOCUS],
    screenReader: ["Each slide is announced as Slide N of M.",
      "Changes are announced politely.",
      "Nothing advances by itself, so there is nothing to pause."],
    motion: "Slides swap with no animation, so reduced motion needs "
      + "no change.",
    sample: (s) => <MarketingTestimonialCarousel title={s.titles.big}
      items={s.quotes} /> },
  { id: "logo-wall", name: "MarketingLogoWall", family: "proof",
    summary: "Kinds of business served, as a quiet wall.",
    props: ["title*|string|Line above the wall.",
      "names*|string[]|Names or sectors."],
    parts: ["Region|section|region named by its line|aria-labelledby=",
      "List|ul|list|<ul"],
    keyboard: [KB_NONE],
    screenReader: ["A plain list under a visible label."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingLogoWall title={s.titles.logos}
      names={s.logos} /> },
  { id: "logo-marquee", name: "MarketingLogoMarquee", family: "proof",
    summary: "The wall drifting, with a button to stop it.",
    props: ["title*|string|Name of the region.",
      "names*|string[]|Names or sectors."],
    parts: ["Region|section|region named by title|aria-label=",
      "Track|ul|list; the second copy is hidden|aria-hidden=\"true\"",
      "Pause|button|named Pause or Play|type=\"button\""],
    keyboard: ["Tab reaches the pause button; Enter or Space toggles.",
      TARGETS],
    screenReader: ["Only one copy of the list is read.",
      "The button is named for what it does next: Pause or Play."],
    motion: "Drifts left (right in Arabic) at 40s a loop; the button "
      + "stops it; it starts stopped with reduced motion.",
    sample: (s) => <MarketingLogoMarquee title={s.titles.logos}
      names={s.logos} /> },
  { id: "trust-badges", name: "MarketingTrustBadges", family: "proof",
    summary: "Short promises, each with an icon.",
    props: ["title*|string|Section heading.",
      "items*|MarketingBadge[]|icon, label, detail."],
    parts: ["Section|section|region named by its heading|"
      + "aria-labelledby=", "List|ul|list|<ul",
      "Icon|svg|decorative, hidden|aria-hidden=\"true\""],
    keyboard: [KB_NONE],
    screenReader: ["Icons are hidden; the label and detail carry the "
      + "meaning."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingTrustBadges title={s.titles.badges}
      items={s.badges} /> },
];
