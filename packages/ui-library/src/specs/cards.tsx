import { MarketingBlogCards, MarketingCaseStudyCards,
  MarketingLocationCards, MarketingProductCards, MarketingServiceCards,
  MarketingTeamCards } from "../components/cards";
import { FOCUS, KB_LINKS, KB_NONE, MOTION_COLOUR, MOTION_STILL, TARGETS }
  from "./common";
import type { MarketingSpec } from "../spec";

const SEC = ["title*|string|Section heading.", "lede|string|Support line."];
const HOW = "The heading is the link and the whole card answers the "
  + "click, but a screen reader finds one link per card.";
const LIST = "List|ul|list of cards|class=\"mf-grid";

export const CARD_SPECS: MarketingSpec[] = [
  { id: "service-cards", name: "MarketingServiceCards", family: "cards",
    summary: "What the business does, one card each.",
    props: [...SEC, "items*|MarketingService[]|title, body, href, icon."],
    parts: [LIST, "Link|a|link named by the card title|class=\"mf-stretch\""],
    keyboard: [KB_LINKS, FOCUS], screenReader: [HOW],
    motion: MOTION_COLOUR,
    sample: (s) => <MarketingServiceCards title={s.titles.services}
      items={s.services} /> },
  { id: "team-cards", name: "MarketingTeamCards", family: "cards",
    summary: "People, with a drawn portrait in place of a photo.",
    props: [...SEC, "items*|MarketingPerson[]|name, role, bio, seed."],
    parts: [LIST, "Name|h3|heading level 3|<h3"],
    keyboard: [KB_NONE], screenReader: ["Portraits are decorative and "
      + "hidden; the name and role are text."], motion: MOTION_STILL,
    sample: (s) => <MarketingTeamCards title={s.titles.team}
      items={s.people} /> },
  { id: "blog-cards", name: "MarketingBlogCards", family: "cards",
    summary: "Articles: picture, date, title, a line, reading time.",
    props: [...SEC, "items*|MarketingPost[]|title, excerpt, href, date "
      + "(ISO), minutes, seed."],
    parts: [LIST, "Date|time|time with a machine value|<time",
      "Link|a|link named by the title|class=\"mf-stretch\""],
    keyboard: [KB_LINKS, FOCUS], screenReader: [HOW,
      "Dates are written in the page language."], motion: MOTION_COLOUR,
    sample: (s) => <MarketingBlogCards title={s.titles.blog}
      items={s.posts} /> },
  { id: "product-cards", name: "MarketingProductCards", family: "cards",
    summary: "Products with a price in dirhams and a sale badge.",
    props: [...SEC, "items*|MarketingProduct[]|name, price, was, badge, "
      + "href, seed, wasLabel.", "currency|string|ISO code; default AED."],
    parts: [LIST, "Price|strong|text with currency|class=\"mf-price\"",
      "Old price|s|struck text, read as Was|<s"],
    keyboard: [KB_LINKS, FOCUS], screenReader: [HOW,
      "A struck price is read with the word Was before it."],
    motion: MOTION_COLOUR,
    sample: (s) => <MarketingProductCards title={s.titles.shop}
      items={s.products} /> },
  { id: "case-study-cards", name: "MarketingCaseStudyCards",
    family: "cards", summary: "Case studies led by one number.",
    props: [...SEC, "items*|MarketingCase[]|title, result, summary, "
      + "href, seed."],
    parts: [LIST, "Result|p|text|class=\"mf-result\"",
      "Link|a|link named by the title|class=\"mf-stretch\""],
    keyboard: [KB_LINKS, FOCUS], screenReader: [HOW],
    motion: MOTION_COLOUR,
    sample: (s) => <MarketingCaseStudyCards title={s.titles.cases}
      items={s.cases} /> },
  { id: "location-cards", name: "MarketingLocationCards", family: "cards",
    summary: "Offices: address, hours, a phone link and a map link.",
    props: [...SEC, "items*|MarketingPlace[]|city, address, hours, "
      + "phone, mapHref, mapLabel."],
    parts: [LIST, "Address|address|contact information|<address",
      "Phone|a|link to tel:, read left to right|href=\"tel:"],
    keyboard: [KB_LINKS, TARGETS],
    screenReader: ["The address is named by the city.",
      "Phone numbers are read as digits, in order."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingLocationCards title={s.titles.places}
      items={s.places} /> },
];
