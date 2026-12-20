// All words on the site, once, in English and Arabic. The pages are
// built from this one source. The Arabic is drafted for layout and
// has not been checked by a native reader (LEDGER 4cx).
import { marketingArabicOr } from "@payroll/contract";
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
  dir: "rtl", brand:
    marketingArabicOr("proof-cafe-content.k001", "Ember & Ghaf"),
    tagline:
    marketingArabicOr("proof-cafe-content.k002", "Coffee roasters, Al Quoz"),
  skip: marketingArabicOr("proof-cafe-content.k003", "Skip to content"),
    switchTo: "English",
  nav: { home: marketingArabicOr("proof-cafe-content.k004", "Home"), menu:
    marketingArabicOr("proof-cafe-content.k005", "Menu"),
    visit:
    marketingArabicOr("proof-cafe-content.k006", "Visit") },
  titles: { home:
    marketingArabicOr("proof-cafe-content.k007",
      "Ember & Ghaf: coffee roasters in Dubai"),
    menu:
      marketingArabicOr("proof-cafe-content.k008",
        "Menu and beans | Ember & Ghaf"),
    visit:
      marketingArabicOr("proof-cafe-content.k009",
        "Visit the roastery | Ember & Ghaf") },
  descriptions: {
    home:
      marketingArabicOr("proof-cafe-content.k010",
        "Small-batch specialty coffee, roasted in Al Quoz, Dubai."),
    menu:
      marketingArabicOr("proof-cafe-content.k011",
        "Espresso, filter and whole beans from the Ember & Ghaf bar."),
    visit:
      marketingArabicOr("proof-cafe-content.k012",
        "Find the roastery in Al Quoz and plan your visit.") },
  home: {
    eyebrow:
      marketingArabicOr("proof-cafe-content.k013",
        "Roasted in Al Quoz, every Tuesday"),
    h1:
      marketingArabicOr("proof-cafe-content.k014",
        "Coffee that tastes of the place it grew."),
    lead:
      marketingArabicOr("proof-cafe-content.k015",
        "Three small-batch roasts from farms we have visited, roasted in "
        + "Dubai and packed within the week."),
    cta: marketingArabicOr("proof-cafe-content.k016", "See the menu and beans"),
    posterAlt:
      marketingArabicOr("proof-cafe-content.k017",
        "A kraft coffee bag with the Ember and Ghaf label"),
    hint:
      marketingArabicOr("proof-cafe-content.k018",
        "Move your pointer to light the bag."),
    craftH: marketingArabicOr("proof-cafe-content.k019", "How we roast"),
    craft: [
      { h: marketingArabicOr("proof-cafe-content.k020", "Buy direct"), p:
        marketingArabicOr("proof-cafe-content.k021",
          "We pay farms above market and tell you the lot, the altitude "
          + "and the harvest.") },
      { h: marketingArabicOr("proof-cafe-content.k022", "Roast light"), p:
        marketingArabicOr("proof-cafe-content.k023",
          "Sixty-kilo batches, profiled by hand, stopped before the bean "
          + "tastes of smoke.") },
      { h: marketingArabicOr("proof-cafe-content.k024", "Pack fresh"), p:
        marketingArabicOr("proof-cafe-content.k025",
          "Bags are sealed with a one-way valve within a day of roasting.") }],
    stats: [{ n: 3, label:
      marketingArabicOr("proof-cafe-content.k026", "roasts on the bar") },
      { n: 14, label:
        marketingArabicOr("proof-cafe-content.k027", "farms we have visited") },
      { n: 7, label:
        marketingArabicOr("proof-cafe-content.k028",
          "days from roaster to bag") }],
    visitH: marketingArabicOr("proof-cafe-content.k029", "Come and smell it"),
    visitP:
      marketingArabicOr("proof-cafe-content.k030",
        "The roastery bar is open six days a week, with a bench seat by "
        + "the roaster."),
    visitCta: marketingArabicOr("proof-cafe-content.k031", "Plan your visit"),
  },
  story: {
    originEyebrow:
      marketingArabicOr("proof-cafe-content.k032", "Turn the bag over"),
    originH: marketingArabicOr("proof-cafe-content.k033", "Guji, Ethiopia"),
    originLine:
      marketingArabicOr("proof-cafe-content.k034", "Ember No. 2, light roast"),
    originRows: [[marketingArabicOr("proof-cafe-content.k035", "Altitude"),
      marketingArabicOr("proof-cafe-content.k036",
        "2,100 m")], [
      marketingArabicOr("proof-cafe-content.k037", "Process"),
            marketingArabicOr("proof-cafe-content.k038", "Washed")],
      [marketingArabicOr("proof-cafe-content.k039", "Harvest"),
        marketingArabicOr("proof-cafe-content.k040",
          "November")], [
        marketingArabicOr("proof-cafe-content.k041", "Farm visits"),
                marketingArabicOr("proof-cafe-content.k042", "Three")]],
    roastEyebrow:
      marketingArabicOr("proof-cafe-content.k043", "Eleven minutes"),
    roastH:
      marketingArabicOr("proof-cafe-content.k044", "Stopped before the smoke."),
    roastP:
      marketingArabicOr("proof-cafe-content.k045",
        "Every roast follows a curve we write by hand. This one drops "
        + "early, so the jasmine stays."),
    roastMarks: [["4:10",
      marketingArabicOr("proof-cafe-content.k046",
        "Beans turn yellow")], ["9:40",
      marketingArabicOr("proof-cafe-content.k047", "First crack")],
      ["11:20",
        marketingArabicOr("proof-cafe-content.k048", "Drop at 204 degrees")]],
    curveAlt:
      marketingArabicOr("proof-cafe-content.k049",
        "A roast curve: temperature climbs steeply, then flattens "
        + "towards the drop at eleven minutes twenty."),
  },
  menu: {
    h1: marketingArabicOr("proof-cafe-content.k050", "Menu and beans"),
    lead:
      marketingArabicOr("proof-cafe-content.k051",
        "Prices are in dirhams and include VAT."),
    filters: { all: marketingArabicOr("proof-cafe-content.k052", "All"),
      espresso:
      marketingArabicOr("proof-cafe-content.k053", "Espresso"),
      filter:
      marketingArabicOr("proof-cafe-content.k054", "Filter"),
      cold: marketingArabicOr("proof-cafe-content.k055", "Cold") },
    drinksH: marketingArabicOr("proof-cafe-content.k056", "On the bar"), beansH:
      marketingArabicOr("proof-cafe-content.k057", "Whole beans, 250 g"),
    roast: marketingArabicOr("proof-cafe-content.k058", "Roast"), currency:
      marketingArabicOr("proof-cafe-content.k059", "AED"),
    drinks: [
      { kind: "espresso", name:
        marketingArabicOr("proof-cafe-content.k060", "Espresso"),
        note:
        marketingArabicOr("proof-cafe-content.k061",
          "Ghaf Blend, dark cocoa and dates"),
        price: 14 },
      { kind: "espresso", name:
        marketingArabicOr("proof-cafe-content.k062", "Flat white"),
        note:
        marketingArabicOr("proof-cafe-content.k063",
          "Double shot, silky milk"),
        price: 18 },
      { kind: "espresso", name:
        marketingArabicOr("proof-cafe-content.k064", "Cortado"),
        note:
        marketingArabicOr("proof-cafe-content.k065",
          "Equal parts espresso and milk"),
        price: 17 },
      { kind: "filter", name:
        marketingArabicOr("proof-cafe-content.k066", "V60"),
        note:
        marketingArabicOr("proof-cafe-content.k067",
          "Single origin of the day, brewed to order"),
        price: 24 },
      { kind: "filter", name:
        marketingArabicOr("proof-cafe-content.k068", "Batch brew"),
        note:
        marketingArabicOr("proof-cafe-content.k069",
          "Clean and sweet, refills 6 dirhams"),
        price: 16 },
      { kind: "cold", name:
        marketingArabicOr("proof-cafe-content.k070", "Cold brew"),
        note:
        marketingArabicOr("proof-cafe-content.k071",
          "Steeped for eighteen hours, over ice"),
        price: 20 },
      { kind: "cold", name:
        marketingArabicOr("proof-cafe-content.k072", "Espresso tonic"),
        note:
        marketingArabicOr("proof-cafe-content.k073",
          "Citrus, tonic and a long shot"),
        price: 22 }],
    beans: [
      { name: marketingArabicOr("proof-cafe-content.k074", "Ghaf Blend"),
        origin:
        marketingArabicOr("proof-cafe-content.k075", "Brazil and Colombia"),
        notes:
          marketingArabicOr("proof-cafe-content.k076",
            "Dark cocoa, dates, toasted almond"),
          roast: 3 },
      { name: marketingArabicOr("proof-cafe-content.k077", "Ember No. 2"),
        origin:
        marketingArabicOr("proof-cafe-content.k078", "Ethiopia, Guji"),
        notes:
          marketingArabicOr("proof-cafe-content.k079",
            "Jasmine, peach, black tea"),
          roast: 1 },
      { name: marketingArabicOr("proof-cafe-content.k080", "Sidr Honey"),
        origin:
        marketingArabicOr("proof-cafe-content.k081", "Kenya, Nyeri"),
        notes:
          marketingArabicOr("proof-cafe-content.k082",
            "Blackcurrant, honey, lime"),
          roast: 2 }],
  },
  visit: {
    h1: marketingArabicOr("proof-cafe-content.k083", "Visit the roastery"),
    lead:
      marketingArabicOr("proof-cafe-content.k084",
        "Find us between the warehouses. Follow the smell."),
    cta: marketingArabicOr("proof-cafe-content.k085", "Get directions"),
    addressH: marketingArabicOr("proof-cafe-content.k086", "Address"),
    address: [
      marketingArabicOr("proof-cafe-content.k087", "Unit 14, Warehouse Row"),
            marketingArabicOr("proof-cafe-content.k088",
              "Al Quoz Industrial 3"),
      marketingArabicOr("proof-cafe-content.k089",
        "Dubai, United Arab Emirates")],
    hoursH: marketingArabicOr("proof-cafe-content.k090", "Opening hours"),
    hours: [[
      marketingArabicOr("proof-cafe-content.k091", "Saturday to Thursday"),
            marketingArabicOr("proof-cafe-content.k092", "7:00 to 19:00")],
      [marketingArabicOr("proof-cafe-content.k093", "Friday"),
        marketingArabicOr("proof-cafe-content.k094", "13:00 to 21:00")]],
    notesH: marketingArabicOr("proof-cafe-content.k095", "Good to know"),
    notes: [
      marketingArabicOr("proof-cafe-content.k096",
        "Free parking in front of the unit."),
      marketingArabicOr("proof-cafe-content.k097",
        "Roasting days are Tuesday and Friday morning."),
      marketingArabicOr("proof-cafe-content.k098",
        "Dogs on leads are welcome on the terrace.")],
    mapAlt:
      marketingArabicOr("proof-cafe-content.k099",
        "A simple map: Warehouse Row runs from Sheikh Zayed Road to the "
        + "roastery, which is marked with an ember."),
  },
  notFound: { h1:
    marketingArabicOr("proof-cafe-content.k100",
      "This page has gone to the roaster."),
    p:
      marketingArabicOr("proof-cafe-content.k101",
        "The address is wrong or the page has moved. The menu and the "
        + "roastery are one tap away."),
    back:
      marketingArabicOr("proof-cafe-content.k102", "Back to the home page") },
  footer:
    marketingArabicOr("proof-cafe-content.k103",
      "Ember & Ghaf is an invented business made for a proof build."),
};

export const COPY: Record<Lang, Copy> = { en, ar };
