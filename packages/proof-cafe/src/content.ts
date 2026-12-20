// All words on the site, once, in English and Arabic. The pages are
// built from this one source. The Arabic is drafted for layout and
// has not been checked by a native reader (LEDGER 4cx).
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/proof-cafe-content.json";
const arIn = marketingArabicIn("proof-cafe-content", arGroup);
export type Lang = "en" | "ar";
export type Page = "home" | "menu" | "visit";

export interface Item { name: string; note: string; price: number }
export interface Bean { name: string; origin: string; notes: string;
  roast: number }
export interface Copy {
  dir: "ltr" | "rtl";
  brand: string; tagline: string; skip: string; switchTo: string;
  nav: Record<Page, string>;
  titles: Record<Page, string>;
  descriptions: Record<Page, string>;
  home: {
    eyebrow: string; h1: string; lead: string; cta: string;
    posterAlt: string; hint: string;
    craft: { h: string; p: string }[]; craftH: string;
    stats: { n: number; label: string }[];
    visitH: string; visitP: string; visitCta: string;
  };
  story: {
    originEyebrow: string; originH: string; originLine: string;
    originRows: [string, string][];
    roastEyebrow: string; roastH: string; roastP: string;
    roastMarks: [string, string][]; curveAlt: string;
  };
  menu: {
    h1: string; lead: string; filters: Record<string, string>;
    drinksH: string; beansH: string; roast: string; currency: string;
    drinks: (Item & { kind: string })[]; beans: Bean[];
  };
  visit: {
    h1: string; lead: string; cta: string; addressH: string;
    address: string[]; hoursH: string; hours: [string, string][];
    notesH: string; notes: string[]; mapAlt: string;
  };
  notFound: { h1: string; p: string; back: string };
  footer: string;
}

const en: Copy = {
  dir: "ltr", brand: "Ember & Ghaf", tagline: "Coffee roasters, Al Quoz",
  skip: "Skip to content", switchTo: "العربية",
  nav: { home: "Home", menu: "Menu", visit: "Visit" },
  titles: { home: "Ember & Ghaf: coffee roasters in Dubai",
    menu: "Menu and beans | Ember & Ghaf",
    visit: "Visit the roastery | Ember & Ghaf" },
  descriptions: {
    home: "Small-batch specialty coffee, roasted in Al Quoz, Dubai.",
    menu: "Espresso, filter and whole beans from the Ember & Ghaf bar.",
    visit: "Find the roastery in Al Quoz and plan your visit." },
  home: {
    eyebrow: "Roasted in Al Quoz, every Tuesday",
    h1: "Coffee that tastes of the place it grew.",
    lead: "Three small-batch roasts from farms we have visited, " +
      "roasted in Dubai and packed within the week.",
    cta: "See the menu and beans",
    posterAlt: "A kraft coffee bag with the Ember and Ghaf label",
    hint: "Move your pointer to light the bag.",
    craftH: "How we roast",
    craft: [
      { h: "Buy direct", p: "We pay farms above market and tell " +
        "you the lot, the altitude and the harvest." },
      { h: "Roast light", p: "Sixty-kilo batches, profiled by hand, " +
        "stopped before the bean tastes of smoke." },
      { h: "Pack fresh", p: "Bags are sealed with a one-way valve " +
        "within a day of roasting." }],
    stats: [{ n: 3, label: "roasts on the bar" },
      { n: 14, label: "farms we have visited" },
      { n: 7, label: "days from roaster to bag" }],
    visitH: "Come and smell it",
    visitP: "The roastery bar is open six days a week, " +
      "with a bench seat by the roaster.",
    visitCta: "Plan your visit",
  },
  story: {
    originEyebrow: "Turn the bag over",
    originH: "Guji, Ethiopia",
    originLine: "Ember No. 2, light roast",
    originRows: [["Altitude", "2,100 m"], ["Process", "Washed"],
      ["Harvest", "November"], ["Farm visits", "Three"]],
    roastEyebrow: "Eleven minutes",
    roastH: "Stopped before the smoke.",
    roastP: "Every roast follows a curve we write by hand. This one " +
      "drops early, so the jasmine stays.",
    roastMarks: [["4:10", "Beans turn yellow"], ["9:40", "First crack"],
      ["11:20", "Drop at 204 degrees"]],
    curveAlt: "A roast curve: temperature climbs steeply, then " +
      "flattens towards the drop at eleven minutes twenty.",
  },
  menu: {
    h1: "Menu and beans",
    lead: "Prices are in dirhams and include VAT.",
    filters: { all: "All", espresso: "Espresso", filter: "Filter",
      cold: "Cold" },
    drinksH: "On the bar", beansH: "Whole beans, 250 g",
    roast: "Roast", currency: "AED",
    drinks: [
      { kind: "espresso", name: "Espresso", note: "Ghaf Blend, " +
        "dark cocoa and dates", price: 14 },
      { kind: "espresso", name: "Flat white", note: "Double " +
        "shot, silky milk", price: 18 },
      { kind: "espresso", name: "Cortado", note: "Equal parts " +
        "espresso and milk", price: 17 },
      { kind: "filter", name: "V60", note: "Single origin of " +
        "the day, brewed to order", price: 24 },
      { kind: "filter", name: "Batch brew", note: "Clean and " +
        "sweet, refills 6 dirhams", price: 16 },
      { kind: "cold", name: "Cold brew", note: "Steeped for " +
        "eighteen hours, over ice", price: 20 },
      { kind: "cold", name: "Espresso tonic", note: "Citrus, " +
        "tonic and a long shot", price: 22 }],
    beans: [
      { name: "Ghaf Blend", origin: "Brazil and Colombia",
        notes: "Dark cocoa, dates, toasted almond", roast: 3 },
      { name: "Ember No. 2", origin: "Ethiopia, Guji",
        notes: "Jasmine, peach, black tea", roast: 1 },
      { name: "Sidr Honey", origin: "Kenya, Nyeri",
        notes: "Blackcurrant, honey, lime", roast: 2 }],
  },
  visit: {
    h1: "Visit the roastery",
    lead: "Find us between the warehouses. Follow the smell.",
    cta: "Get directions",
    addressH: "Address",
    address: ["Unit 14, Warehouse Row", "Al Quoz Industrial 3",
      "Dubai, United Arab Emirates"],
    hoursH: "Opening hours",
    hours: [["Saturday to Thursday", "7:00 to 19:00"],
      ["Friday", "13:00 to 21:00"]],
    notesH: "Good to know",
    notes: ["Free parking in front of the unit.",
      "Roasting days are Tuesday and Friday morning.",
      "Dogs on leads are welcome on the terrace."],
    mapAlt: "A simple map: Warehouse Row runs from Sheikh Zayed Road " +
      "to the roastery, which is marked with an ember.",
  },
  notFound: { h1: "This page has gone to the roaster.",
    p: "The address is wrong or the page has moved. " +
      "The menu and the roastery are one tap away.",
    back: "Back to the home page" },
  footer: "Ember & Ghaf is an invented business made for a proof build.",
};

const ar: Copy = {
  dir: "rtl", brand: arIn("k001", "Ember & Ghaf"), tagline:
    arIn("k002", "Coffee roasters, Al Quoz"),
  skip: arIn("k003", "Skip to content"), switchTo: "English",
  nav: { home: arIn("k004", "Home"), menu: arIn("k005", "Menu"),
    visit: arIn("k006", "Visit") },
  titles: { home: arIn("k007", "Ember & Ghaf: coffee roasters in Dubai"),
    menu: arIn("k008", "Menu and beans | Ember & Ghaf"),
    visit: arIn("k009", "Visit the roastery | Ember & Ghaf") },
  descriptions: {
    home:
      arIn("k010", "Small-batch specialty coffee, roasted in Al Quoz, Dubai."),
    menu:
      arIn("k011",
        "Espresso, filter and whole beans from the Ember & Ghaf bar."),
    visit: arIn("k012", "Find the roastery in Al Quoz and plan your visit.") },
  home: {
    eyebrow: arIn("k013", "Roasted in Al Quoz, every Tuesday"),
    h1: arIn("k014", "Coffee that tastes of the place it grew."),
    lead:
      arIn("k015",
        "Three small-batch roasts from farms we have visited, roasted in "
        + "Dubai and packed within the week."),
    cta: arIn("k016", "See the menu and beans"),
    posterAlt: arIn("k017", "A kraft coffee bag with the Ember and Ghaf label"),
    hint: arIn("k018", "Move your pointer to light the bag."),
    craftH: arIn("k019", "How we roast"),
    craft: [
      { h: arIn("k020", "Buy direct"), p:
        arIn("k021",
          "We pay farms above market and tell you the lot, the altitude "
          + "and the harvest.") },
      { h: arIn("k022", "Roast light"), p:
        arIn("k023",
          "Sixty-kilo batches, profiled by hand, stopped before the bean "
          + "tastes of smoke.") },
      { h: arIn("k024", "Pack fresh"), p:
        arIn("k025",
          "Bags are sealed with a one-way valve within a day of roasting.") }],
    stats: [{ n: 3, label: arIn("k026", "roasts on the bar") },
      { n: 14, label: arIn("k027", "farms we have visited") },
      { n: 7, label: arIn("k028", "days from roaster to bag") }],
    visitH: arIn("k029", "Come and smell it"),
    visitP:
      arIn("k030",
        "The roastery bar is open six days a week, with a bench seat by "
        + "the roaster."),
    visitCta: arIn("k031", "Plan your visit"),
  },
  story: {
    originEyebrow: arIn("k032", "Turn the bag over"),
    originH: arIn("k033", "Guji, Ethiopia"),
    originLine: arIn("k034", "Ember No. 2, light roast"),
    originRows: [[arIn("k035", "Altitude"), arIn("k036", "2,100 m")],
      [arIn("k037", "Process"), arIn("k038", "Washed")],
      [arIn("k039", "Harvest"), arIn("k040", "November")], [arIn("k041",
        "Farm visits"), arIn("k042", "Three")]],
    roastEyebrow: arIn("k043", "Eleven minutes"),
    roastH: arIn("k044", "Stopped before the smoke."),
    roastP:
      arIn("k045",
        "Every roast follows a curve we write by hand. This one drops "
        + "early, so the jasmine stays."),
    roastMarks: [["4:10",
      arIn("k046", "Beans turn yellow")], ["9:40",
      arIn("k047", "First crack")],
      ["11:20", arIn("k048", "Drop at 204 degrees")]],
    curveAlt:
      arIn("k049",
        "A roast curve: temperature climbs steeply, then flattens "
        + "towards the drop at eleven minutes twenty."),
  },
  menu: {
    h1: arIn("k050", "Menu and beans"),
    lead: arIn("k051", "Prices are in dirhams and include VAT."),
    filters: { all: arIn("k052", "All"), espresso: arIn("k053", "Espresso"),
      filter: arIn("k054", "Filter"),
      cold: arIn("k055", "Cold") },
    drinksH: arIn("k056", "On the bar"), beansH: arIn("k057",
      "Whole beans, 250 g"),
    roast: arIn("k058", "Roast"), currency: arIn("k059", "AED"),
    drinks: [
      { kind: "espresso", name: arIn("k060", "Espresso"), note:
        arIn("k061",
          "Ghaf Blend, dark cocoa and dates"),
        price: 14 },
      { kind: "espresso", name: arIn("k062", "Flat white"), note:
        arIn("k063",
          "Double shot, silky milk"),
        price: 18 },
      { kind: "espresso", name: arIn("k064", "Cortado"), note:
        arIn("k065",
          "Equal parts espresso and milk"),
        price: 17 },
      { kind: "filter", name: arIn("k066", "V60"), note:
        arIn("k067",
          "Single origin of the day, brewed to order"),
        price: 24 },
      { kind: "filter", name: arIn("k068", "Batch brew"), note:
        arIn("k069",
          "Clean and sweet, refills 6 dirhams"),
        price: 16 },
      { kind: "cold", name: arIn("k070", "Cold brew"), note:
        arIn("k071",
          "Steeped for eighteen hours, over ice"),
        price: 20 },
      { kind: "cold", name: arIn("k072", "Espresso tonic"), note:
        arIn("k073",
          "Citrus, tonic and a long shot"),
        price: 22 }],
    beans: [
      { name: arIn("k074", "Ghaf Blend"), origin: arIn("k075",
        "Brazil and Colombia"),
        notes: arIn("k076", "Dark cocoa, dates, toasted almond"), roast: 3 },
      { name: arIn("k077", "Ember No. 2"), origin: arIn("k078",
        "Ethiopia, Guji"),
        notes: arIn("k079", "Jasmine, peach, black tea"), roast: 1 },
      { name: arIn("k080", "Sidr Honey"), origin: arIn("k081", "Kenya, Nyeri"),
        notes: arIn("k082", "Blackcurrant, honey, lime"), roast: 2 }],
  },
  visit: {
    h1: arIn("k083", "Visit the roastery"),
    lead: arIn("k084", "Find us between the warehouses. Follow the smell."),
    cta: arIn("k085", "Get directions"),
    addressH: arIn("k086", "Address"),
    address: [arIn("k087", "Unit 14, Warehouse Row"), arIn("k088",
      "Al Quoz Industrial 3"),
      arIn("k089", "Dubai, United Arab Emirates")],
    hoursH: arIn("k090", "Opening hours"),
    hours: [[arIn("k091", "Saturday to Thursday"), arIn("k092",
      "7:00 to 19:00")],
      [arIn("k093", "Friday"), arIn("k094", "13:00 to 21:00")]],
    notesH: arIn("k095", "Good to know"),
    notes: [arIn("k096", "Free parking in front of the unit."),
      arIn("k097", "Roasting days are Tuesday and Friday morning."),
      arIn("k098", "Dogs on leads are welcome on the terrace.")],
    mapAlt:
      arIn("k099",
        "A simple map: Warehouse Row runs from Sheikh Zayed Road to the "
        + "roastery, which is marked with an ember."),
  },
  notFound: { h1: arIn("k100", "This page has gone to the roaster."),
    p:
      arIn("k101",
        "The address is wrong or the page has moved. The menu and the "
        + "roastery are one tap away."),
    back: arIn("k102", "Back to the home page") },
  footer:
    arIn("k103",
      "Ember & Ghaf is an invented business made for a proof build."),
};

export const COPY: Record<Lang, Copy> = { en, ar };
