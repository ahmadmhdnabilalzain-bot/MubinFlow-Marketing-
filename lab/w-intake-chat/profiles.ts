// Four hidden-profile clients for the live runs (LEDGER 4lq, 4ls):
// each a different type of site; the facts the intake agent must
// surface by asking are hidden from it and listed here for scoring.
export type Profile = {
  id: string; scenario: "new" | "upgrade"; type: string;
  site?: string; persona: string; files: string[];
  hidden: { id: string; fact: string }[];
};

export const PROFILES: Profile[] = [
  { id: "ecommerce-new", scenario: "new", type: "e-commerce",
    persona: "Mariam, owner of Dune Sweets, a home bakery in Dubai that "
      + "sells cakes and Arabic sweets today only through Instagram "
      + "messages. You have no website. You hold three product photos "
      + "taken on a phone and a price list.",
    files: ["products.csv", "rose-cake.png", "date-tart.png"],
    hidden: [
      { id: "areas", fact: "Delivers only in Dubai and Sharjah" },
      { id: "minimum", fact: "Minimum order AED 80, delivery fee AED 15" },
      { id: "cutoff", fact: "Same-day orders must be placed before 2 pm" },
      { id: "payment", fact: "Wants cash on delivery and card payment" },
      { id: "whatsapp", fact: "Orders now arrive by WhatsApp and Instagram" },
      { id: "domain", fact: "Has no domain yet; would like dunesweets" },
      { id: "ramadan", fact: "Menu changes for Ramadan and Eid" },
      { id: "photos", fact: "Photos are phone photos in poor light" }] },
  { id: "lawfirm-upgrade", scenario: "upgrade", type: "professional",
    site: "https://www.alsuwaidi.ae/",
    persona: "Khalid, managing partner of a law firm in the UAE (an "
      + "invented person; you say the website at the address above is "
      + "your firm's). The site is dated and English only.",
    files: [],
    hidden: [
      { id: "arabic", fact: "Wants a full Arabic version, Arabic first" },
      { id: "bios", fact: "Two lawyers left; partner bios are out of date" },
      { id: "areas", fact: "Practice areas changed: now three, led by "
        + "corporate and commercial disputes" },
      { id: "consult", fact: "Wants a Book a consultation request" },
      { id: "confidential", fact: "Enquiry form must warn that sending "
        + "details does not create a lawyer-client relationship" },
      { id: "domain", fact: "The domain and hosting are held by an old "
        + "IT freelancer who is hard to reach" },
      { id: "photos", fact: "Partner photos date from 2015" },
      { id: "privacy", fact: "The site has no privacy page" }] },
  { id: "salon-new", scenario: "new", type: "bookings",
    persona: "Noor, owner of a ladies-only hair and beauty salon in Abu "
      + "Dhabi. You have no website. You have a logo file in a sketch "
      + "only and many photos of your work on Instagram.",
    files: [],
    hidden: [
      { id: "ladies", fact: "Ladies only, women stylists only" },
      { id: "team", fact: "Six stylists, each with her own services" },
      { id: "bookings", fact: "Bookings now by WhatsApp and a paper diary" },
      { id: "deposit", fact: "Bridal bookings need a 30% deposit" },
      { id: "hours", fact: "Closed on Friday mornings" },
      { id: "arabic", fact: "Wants Arabic and English, Arabic first" },
      { id: "branch", fact: "A second branch in Al Ain opens next year" },
      { id: "logo", fact: "The logo exists only as a rough sketch" }] },
  { id: "portfolio-new", scenario: "new", type: "portfolio",
    persona: "Layla, a wedding and corporate photographer in Sharjah. "
      + "You have no website, only Instagram.",
    files: [],
    hidden: [
      { id: "gallery", fact: "Wants private password galleries for "
        + "clients to download photos" },
      { id: "prices", fact: "Does not want prices published; enquiry "
        + "only" },
      { id: "names", fact: "Corporate client names are confidential, "
        + "logos cannot be shown" },
      { id: "domains", fact: "Already owns two domain names" },
      { id: "watermark", fact: "Public photos must carry a watermark" },
      { id: "languages", fact: "Bilingual, English and Arabic" },
      { id: "videos", fact: "Also makes short wedding videos" },
      { id: "seasons", fact: "Busy season is October to March" }] },
];
