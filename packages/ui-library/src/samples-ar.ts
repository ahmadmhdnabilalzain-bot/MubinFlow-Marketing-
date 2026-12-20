// The Arabic (Modern Standard Arabic) twin of samples.ts. Written
// directly in Arabic for the UAE, not translated word for word.
import type { Sample } from "./samples";
import type { IconName, MarketingAction, MarketingLink } from "./types";
import { marketingArabicOr } from "@payroll/contract";

const act = (label: string, href: string,
  variant: MarketingAction["variant"] = "primary"): MarketingAction =>
  ({ label, href, variant });
const lk = (label: string, href: string): MarketingLink => ({ label, href });
const ic = (n: IconName): IconName => n;

export const SAMPLE_AR: Sample = {
  brand: lk("علامتك التجارية", "/"),
  links: [lk(marketingArabicOr("ui-library-samples-ar.k001", "#services"),
    "#services"), lk(
    marketingArabicOr("ui-library-samples-ar.k002", "#pricing"),
    "#pricing"),
    lk(marketingArabicOr("ui-library-samples-ar.k003", "#work"), "#work"), lk(
      marketingArabicOr("ui-library-samples-ar.k004", "#contact"),
      "#contact")],
  navCta: act(marketingArabicOr("ui-library-samples-ar.k005", "#contact"),
    "#contact", "accent"),
  hero: { eyebrow:
    marketingArabicOr("ui-library-samples-ar.k006",
      "Marketing for Dubai and Abu Dhabi"),
    title:
      marketingArabicOr("ui-library-samples-ar.k007",
        "Customers who find you, then come back"),
    lede: "فريق واحد لموقعك والبحث والتواصل الاجتماعي والإعلانات، "
      + "بالعربية والإنجليزية.",
    actions: [act(marketingArabicOr("ui-library-samples-ar.k008", "#contact"),
      "#contact"),
      act(marketingArabicOr("ui-library-samples-ar.k009", "#work"), "#work",
        "secondary")],
    note:
      marketingArabicOr("ui-library-samples-ar.k010",
        "Replies within one working day.") },
  heroLead: { formLabel:
    marketingArabicOr("ui-library-samples-ar.k011", "Get the checklist"),
    fieldLabel: marketingArabicOr("ui-library-samples-ar.k012", "Work email"),
    submitLabel:
      marketingArabicOr("ui-library-samples-ar.k013",
        "Send me the checklist") },
  features: [
    { title: "عربية وإنجليزية", icon: ic("globe"),
      body:
        marketingArabicOr("ui-library-samples-ar.k014",
          "Every page is written for each language, not translated.") },
    { title:
      marketingArabicOr("ui-library-samples-ar.k015", "Prices in dirhams"),
      icon: ic("tag"),
      body:
        marketingArabicOr("ui-library-samples-ar.k016",
          "Clear prices for a set period, with no surprise add-ons.") },
    { title: marketingArabicOr("ui-library-samples-ar.k017", "Fast on phones"),
      icon: ic("bolt"),
      body:
        marketingArabicOr("ui-library-samples-ar.k018",
          "Pages open quickly on the networks people really use.") },
    { title: marketingArabicOr("ui-library-samples-ar.k019", "Found on maps"),
      icon: ic("pin"),
      body:
        marketingArabicOr("ui-library-samples-ar.k020",
          "Your listings stay correct across search and maps.") },
    { title:
      marketingArabicOr("ui-library-samples-ar.k021", "Chat that answers"),
      icon: ic("chat"),
      body:
        marketingArabicOr("ui-library-samples-ar.k022",
          "Questions from your site reach you where you already work.") },
    { title:
      marketingArabicOr("ui-library-samples-ar.k023", "Reports you read"),
      icon: ic("chart"),
      body:
        marketingArabicOr("ui-library-samples-ar.k024",
          "One page each month: what changed and what is next.") }],
  stories: [
    { title:
      marketingArabicOr("ui-library-samples-ar.k025",
        "A site that explains itself"),
      body:
      marketingArabicOr("ui-library-samples-ar.k026",
        "Short pages, plain words and one clear next step on every "
        + "screen.") },
    { title:
      marketingArabicOr("ui-library-samples-ar.k027",
        "Search that brings buyers"),
      body:
      marketingArabicOr("ui-library-samples-ar.k028",
        "We write for the questions people type, in both languages.") },
    { title:
      marketingArabicOr("ui-library-samples-ar.k029", "Ads with a ceiling"),
      body:
      marketingArabicOr("ui-library-samples-ar.k030",
        "You set the monthly limit; we never pass it.") }],
  checklist: ["صفحات بالعربية والإنجليزية",
    marketingArabicOr("ui-library-samples-ar.k031", "Mobile first design"),
    marketingArabicOr("ui-library-samples-ar.k032",
      "Contact form and chat link"),
            marketingArabicOr("ui-library-samples-ar.k033",
              "Search basics set up"),
    marketingArabicOr("ui-library-samples-ar.k034", "Monthly report"),
      marketingArabicOr("ui-library-samples-ar.k035", "Support by email")],
  plans: [
    { id: "start", name:
      marketingArabicOr("ui-library-samples-ar.k036", "Start"),
      blurb:
      marketingArabicOr("ui-library-samples-ar.k037", "For one location."),
      price: 1500, periodDays: 30, cta: act(
        marketingArabicOr("ui-library-samples-ar.k038", "secondary"),
        "#c1",
        "secondary"), features: [
          marketingArabicOr("ui-library-samples-ar.k039", "One-page site"),
                    marketingArabicOr("ui-library-samples-ar.k040",
                      "Business listing"),
        marketingArabicOr("ui-library-samples-ar.k041", "Monthly report")] },
    { id: "grow", name: marketingArabicOr("ui-library-samples-ar.k042", "Grow"),
      blurb:
      marketingArabicOr("ui-library-samples-ar.k043",
        "For a team that sells weekly."),
      price: 3900, periodDays: 30, featured: true, cta: act("اختر النمو",
        "#c2"), features: [
          marketingArabicOr("ui-library-samples-ar.k044", "Five-page site"),
                    marketingArabicOr("ui-library-samples-ar.k045",
                      "Search content"),
        marketingArabicOr("ui-library-samples-ar.k046", "Social posts"),
          marketingArabicOr("ui-library-samples-ar.k047", "Monthly call")] },
    { id: "lead", name: marketingArabicOr("ui-library-samples-ar.k048", "Lead"),
      blurb:
      marketingArabicOr("ui-library-samples-ar.k049", "For several branches."),
      price: 7800, periodDays: 30, cta: act(
        marketingArabicOr("ui-library-samples-ar.k050", "secondary"),
        "#c3",
        "secondary"), features: [
          marketingArabicOr("ui-library-samples-ar.k051", "Everything in Grow"),
                    marketingArabicOr("ui-library-samples-ar.k052", "Paid ads"),
        marketingArabicOr("ui-library-samples-ar.k053", "Photo and video days"),
          marketingArabicOr("ui-library-samples-ar.k054",
            "Weekly check-in")] }],
  table: { caption:
    marketingArabicOr("ui-library-samples-ar.k055", "What each plan includes"),
    columns: [marketingArabicOr("ui-library-samples-ar.k056", "Start"),
      marketingArabicOr("ui-library-samples-ar.k057", "Grow"),
            marketingArabicOr("ui-library-samples-ar.k058", "Lead")],
    rows: [{ feature:
      marketingArabicOr("ui-library-samples-ar.k059", "Website pages"),
      values: ["1", "5", "12"] },
      { feature: "عربية وإنجليزية", values: [true, true, true] },
      { feature:
        marketingArabicOr("ui-library-samples-ar.k060", "Search content"),
        values: [false, true, true] },
      { feature: marketingArabicOr("ui-library-samples-ar.k061", "Paid ads"),
        values: [false, false, true] },
      { feature: marketingArabicOr("ui-library-samples-ar.k062", "Calls"),
        values: [
        marketingArabicOr("ui-library-samples-ar.k063", "None"),
                marketingArabicOr("ui-library-samples-ar.k064", "Monthly"),
                marketingArabicOr("ui-library-samples-ar.k065", "Weekly")] }] },
  builder: { baseLabel:
    marketingArabicOr("ui-library-samples-ar.k066", "Starter site"),
    base: 2500,
    addons: [{ id: "a", label: "كتابة عربية", price: 600 },
      { id: "b", label:
        marketingArabicOr("ui-library-samples-ar.k067", "Logo refresh"),
        price: 900 },
      { id: "c", label:
        marketingArabicOr("ui-library-samples-ar.k068", "Photo day"),
        price: 1200 }] },
  quotes: [
    { quote: "تضاعفت الاستفسارات، ونصفها يصلنا الآن بالعربية.",
      name: marketingArabicOr("ui-library-samples-ar.k069", "Clinic owner"),
        role:
        marketingArabicOr("ui-library-samples-ar.k070",
          "Dental clinic, Dubai") },
    { quote:
      marketingArabicOr("ui-library-samples-ar.k071",
        "The monthly page is the only report I need to read."),
      name: marketingArabicOr("ui-library-samples-ar.k072", "Managing partner"),
        role:
        marketingArabicOr("ui-library-samples-ar.k073",
          "Property agency, Abu Dhabi") },
    { quote:
      marketingArabicOr("ui-library-samples-ar.k074",
        "They answered every question before we asked it."),
      name: marketingArabicOr("ui-library-samples-ar.k075", "Founder"), role:
        marketingArabicOr("ui-library-samples-ar.k076",
          "Coffee roaster, Sharjah") }],
  logos: [marketingArabicOr("ui-library-samples-ar.k077", "Coffee roaster"),
    marketingArabicOr("ui-library-samples-ar.k078", "Dental clinic"),
        marketingArabicOr("ui-library-samples-ar.k079", "Property agency"),
        marketingArabicOr("ui-library-samples-ar.k080", "Fashion label"),
    marketingArabicOr("ui-library-samples-ar.k081", "Law office"),
      marketingArabicOr("ui-library-samples-ar.k082", "Fitness studio")],
  badges: [
    { icon: ic("clock"), label:
      marketingArabicOr("ui-library-samples-ar.k083", "One working day"),
      detail:
        marketingArabicOr("ui-library-samples-ar.k084",
          "Every message gets a reply.") },
    { icon: ic("tag"), label:
      marketingArabicOr("ui-library-samples-ar.k085", "Prices in AED"),
      detail:
        marketingArabicOr("ui-library-samples-ar.k086",
          "Monthly, with no hidden fees.") },
    { icon: ic("globe"), label: "عربية وإنجليزية",
      detail:
        marketingArabicOr("ui-library-samples-ar.k087",
          "Written natively in both.") },
    { icon: ic("lock"), label:
      marketingArabicOr("ui-library-samples-ar.k088", "You own it all"),
      detail:
        marketingArabicOr("ui-library-samples-ar.k089",
          "Site, accounts and content are yours.") }],
  faq: [
    { id: "q1", question:
      marketingArabicOr("ui-library-samples-ar.k090",
        "How long does a new site take?"),
      answer:
        marketingArabicOr("ui-library-samples-ar.k091",
          "Most sites are live within three weeks of your content.") },
    { id: "q2", question:
      marketingArabicOr("ui-library-samples-ar.k092",
        "Can I change plan later?"),
      answer:
        marketingArabicOr("ui-library-samples-ar.k093",
          "Yes. Change or stop at the end of any month.") },
    { id: "q3", question: "هل تكتبون النص العربي؟",
      answer: "نعم. يكتبه كتّاب يعملون بالعربية مباشرة." },
    { id: "q4", question:
      marketingArabicOr("ui-library-samples-ar.k094", "Who owns the website?"),
      answer:
        marketingArabicOr("ui-library-samples-ar.k095",
          "You do, including the domain and every account.") },
    { id: "q5", question:
      marketingArabicOr("ui-library-samples-ar.k096", "How do I pay?"),
      answer:
        marketingArabicOr("ui-library-samples-ar.k097",
          "By card or bank transfer, in dirhams.") }],
  stats: [{ icon: ic("globe"),
      value: 120, suffix: "+", label:
        marketingArabicOr("ui-library-samples-ar.k098", "Sites launched") },
    { icon: ic("mail"), value: 18, suffix:
      marketingArabicOr("ui-library-samples-ar.k099", "k"),
      label:
      marketingArabicOr("ui-library-samples-ar.k100", "Enquiries a year") },
    { icon: ic("heart"), value: 96, suffix: "%", label:
      marketingArabicOr("ui-library-samples-ar.k101", "Clients who stay") },
    { icon: ic("clock"), value: 24, suffix:
      marketingArabicOr("ui-library-samples-ar.k102", "h"),
      label:
      marketingArabicOr("ui-library-samples-ar.k103", "Longest reply time") }],
  meters: [{ label:
    marketingArabicOr("ui-library-samples-ar.k104",
      "Pages that load in under 3 seconds"),
    value: 94 },
    { label:
      marketingArabicOr("ui-library-samples-ar.k105",
        "Posts published on time"),
      value: 98 },
    { label:
      marketingArabicOr("ui-library-samples-ar.k106",
        "Enquiries answered in a day"),
      value: 91 }],
  milestones: [
    { when: marketingArabicOr("ui-library-samples-ar.k107", "Week 1"), title:
      marketingArabicOr("ui-library-samples-ar.k108", "Kick-off"),
      body:
      marketingArabicOr("ui-library-samples-ar.k109",
        "We learn your customers and goals.") },
    { when: marketingArabicOr("ui-library-samples-ar.k110", "Week 2"), title:
      marketingArabicOr("ui-library-samples-ar.k111", "Design"),
      body:
      marketingArabicOr("ui-library-samples-ar.k112",
        "You see the pages in both languages.") },
    { when: marketingArabicOr("ui-library-samples-ar.k113", "Week 3"), title:
      marketingArabicOr("ui-library-samples-ar.k114", "Build"),
      body:
      marketingArabicOr("ui-library-samples-ar.k115",
        "We build, test on phones and fix.") },
    { when: marketingArabicOr("ui-library-samples-ar.k116", "Week 4"), title:
      marketingArabicOr("ui-library-samples-ar.k117", "Launch"),
      body:
      marketingArabicOr("ui-library-samples-ar.k118",
        "Go live, with a report a month later.") }],
  steps: [{ title: marketingArabicOr("ui-library-samples-ar.k119", "Listen"),
    body:
    marketingArabicOr("ui-library-samples-ar.k120",
      "A call about your customers.") },
    { title: marketingArabicOr("ui-library-samples-ar.k121", "Plan"), body:
      marketingArabicOr("ui-library-samples-ar.k122",
        "A one-page plan with prices.") },
    { title: marketingArabicOr("ui-library-samples-ar.k123", "Make"), body:
      marketingArabicOr("ui-library-samples-ar.k124",
        "Pages, posts and ads, in review.") },
    { title: marketingArabicOr("ui-library-samples-ar.k125", "Report"), body:
      marketingArabicOr("ui-library-samples-ar.k126",
        "One page a month, in plain words.") }],
  services: [
    { title: marketingArabicOr("ui-library-samples-ar.k127", "Websites"),
      icon: ic("globe"), href: "#s1",
      body: "مواقع سريعة بالعربية والإنجليزية." },
    { title: marketingArabicOr("ui-library-samples-ar.k128", "Search"),
      icon: ic("search"), href: "#s2",
      body:
        marketingArabicOr("ui-library-samples-ar.k129",
          "Be found by people near you.") },
    { title: marketingArabicOr("ui-library-samples-ar.k130", "Social"),
      icon: ic("chat"), href: "#s3",
      body:
        marketingArabicOr("ui-library-samples-ar.k131",
          "Posts that sound like you.") }],
  people: [
    { name: marketingArabicOr("ui-library-samples-ar.k132", "Team member"),
      role:
      marketingArabicOr("ui-library-samples-ar.k133", "Strategy"),
      seed: 41,
      bio:
        marketingArabicOr("ui-library-samples-ar.k134",
          "Plans the work around your goals.") },
    { name: marketingArabicOr("ui-library-samples-ar.k135", "Team member"),
      role: "الكتابة العربية", seed: 42,
      bio: "يكتب بالعربية الفصحى المعاصرة." },
    { name: marketingArabicOr("ui-library-samples-ar.k136", "Team member"),
      role:
      marketingArabicOr("ui-library-samples-ar.k137", "Design"),
      seed: 43,
      bio:
        marketingArabicOr("ui-library-samples-ar.k138",
          "Makes pages that read well on phones.") }],
  posts: [
    { title:
      marketingArabicOr("ui-library-samples-ar.k139",
        "Five checks before you launch"),
      href: "#p1",
      excerpt:
        marketingArabicOr("ui-library-samples-ar.k140",
          "A short list to run on every new page."),
      date: "2026-11-12", minutes:
        marketingArabicOr("ui-library-samples-ar.k141", "4 min read"),
        seed: 51 },
    { title: "الكتابة للبحث بالعربية", href: "#p2",
      excerpt:
        marketingArabicOr("ui-library-samples-ar.k142",
          "Why direct writing beats translation."),
      date: "2026-10-28", minutes:
        marketingArabicOr("ui-library-samples-ar.k143", "6 min read"),
        seed: 52 },
    { title:
      marketingArabicOr("ui-library-samples-ar.k144",
        "What a monthly report should say"),
      href: "#p3",
      excerpt:
        marketingArabicOr("ui-library-samples-ar.k145",
          "Three numbers and one decision."),
      date: "2026-10-05", minutes:
        marketingArabicOr("ui-library-samples-ar.k146", "3 min read"),
        seed: 53 }],
  products: [
    { name:
      marketingArabicOr("ui-library-samples-ar.k147", "Starter site pack"),
      price: 2500, was: 3200, href: "#r1",
      badge: marketingArabicOr("ui-library-samples-ar.k148", "Sale"), seed: 61,
        wasLabel:
        marketingArabicOr("ui-library-samples-ar.k149", "Was") },
    { name: marketingArabicOr("ui-library-samples-ar.k150", "Photo day"),
      price: 1200, href: "#r2", seed: 62,
      wasLabel: marketingArabicOr("ui-library-samples-ar.k151", "Was") },
    { name: marketingArabicOr("ui-library-samples-ar.k152", "Search audit"),
      price: 900, href: "#r3", seed: 63,
      wasLabel: marketingArabicOr("ui-library-samples-ar.k153", "Was") }],
  cases: [
    { title:
      marketingArabicOr("ui-library-samples-ar.k154",
        "A clinic fills its week"),
      result: "+82%",
      summary:
        marketingArabicOr("ui-library-samples-ar.k155",
          "More booked visits in four months."),
        href: "#k1",
      seed: 71 },
    { title:
      marketingArabicOr("ui-library-samples-ar.k156", "A roaster sells online"),
      result:
      marketingArabicOr("ui-library-samples-ar.k157", "3x"),
      summary:
        marketingArabicOr("ui-library-samples-ar.k158",
          "Online orders in the first season."),
        href: "#k2",
      seed: 72 }],
  places: [
    { city: marketingArabicOr("ui-library-samples-ar.k159", "Dubai"), address:
      marketingArabicOr("ui-library-samples-ar.k160", "Business Bay, Dubai"),
      hours:
        marketingArabicOr("ui-library-samples-ar.k161",
          "Sunday to Thursday, 9:00 to 18:00"),
      phone: "+971 4 000 0000", mapHref: "#m1", mapLabel:
        marketingArabicOr("ui-library-samples-ar.k162", "Open map") },
    { city: marketingArabicOr("ui-library-samples-ar.k163", "Abu Dhabi"),
      address:
      marketingArabicOr("ui-library-samples-ar.k164",
        "Al Maryah Island, Abu Dhabi"),
      hours:
        marketingArabicOr("ui-library-samples-ar.k165",
          "Sunday to Thursday, 9:00 to 18:00"),
      phone: "+971 2 000 0000", mapHref: "#m2", mapLabel:
        marketingArabicOr("ui-library-samples-ar.k166", "Open map") }],
  pictures: [1, 2, 3, 4, 5, 6].map((n) => ({ id: `g${n}`, seed: 80 + n,
    label: `المشروع ${n}`, caption: `المشروع ${n}، أُنجز هذا العام.` })),
  crumbs: [lk("الرئيسية", "/"), lk(
    marketingArabicOr("ui-library-samples-ar.k167", "/services"),
    "/services"),
    lk(marketingArabicOr("ui-library-samples-ar.k168", "/services/websites"),
      "/services/websites")],
  tabs: [{ id: "web", label:
    marketingArabicOr("ui-library-samples-ar.k169", "Websites"),
    text:
    marketingArabicOr("ui-library-samples-ar.k170", "Fast, clear pages.") },
    { id: "seo", label:
      marketingArabicOr("ui-library-samples-ar.k171", "Search"),
      text:
      marketingArabicOr("ui-library-samples-ar.k172",
        "Found by people near you.") },
    { id: "ads", label: marketingArabicOr("ui-library-samples-ar.k173", "Ads"),
      text:
      marketingArabicOr("ui-library-samples-ar.k174",
        "A monthly limit you set.") }],
  langs: [{ lang: "en", label: "English", href: "/en/" },
    { lang: "ar", label: "العربية", href: "/ar/", current: true }],
  menus: {
    dropdown: { label:
      marketingArabicOr("ui-library-samples-ar.k175", "Services"),
      items: [
      { label: marketingArabicOr("ui-library-samples-ar.k176", "Websites"),
        href: "#s1", note:
        marketingArabicOr("ui-library-samples-ar.k177",
          "Fast pages in two languages"),
        icon: ic("globe") },
      { label: marketingArabicOr("ui-library-samples-ar.k178", "Search"),
        href: "#s2", note:
        marketingArabicOr("ui-library-samples-ar.k179", "Be found nearby"),
        icon: ic("search") },
      { label: marketingArabicOr("ui-library-samples-ar.k180", "Social"),
        href: "#s3",
        note:
          marketingArabicOr("ui-library-samples-ar.k181",
            "Posts that sound like you"),
          icon: ic("chat") },
      { label: marketingArabicOr("ui-library-samples-ar.k182", "Reports"),
        href: "#s4", note:
        marketingArabicOr("ui-library-samples-ar.k183", "One page a month"),
        icon: ic("chart") }] },
    search: { label:
      marketingArabicOr("ui-library-samples-ar.k184", "Search the site"),
      placeholder:
      marketingArabicOr("ui-library-samples-ar.k185",
        "Search pages and answers"),
      submit:
        marketingArabicOr("ui-library-samples-ar.k186", "Search"),
        quick:
        marketingArabicOr("ui-library-samples-ar.k187", "Popular searches"),
      items: [lk(marketingArabicOr("ui-library-samples-ar.k188", "#pricing"),
        "#pricing"), lk(
        marketingArabicOr("ui-library-samples-ar.k189", "#arabic"),
        "#arabic"),
        lk(marketingArabicOr("ui-library-samples-ar.k190", "#reports"),
          "#reports")] },
    command: { label:
      marketingArabicOr("ui-library-samples-ar.k191", "Find a page"),
      placeholder:
      marketingArabicOr("ui-library-samples-ar.k192", "Type to find a page"),
      empty:
        marketingArabicOr("ui-library-samples-ar.k193",
          "Nothing matches that."),
        groups: [
        { heading: marketingArabicOr("ui-library-samples-ar.k194", "Pages"),
          items: [
          { label: marketingArabicOr("ui-library-samples-ar.k195", "Services"),
            href: "#services", icon: ic("globe") },
          { label: marketingArabicOr("ui-library-samples-ar.k196", "Pricing"),
            href: "#pricing", icon: ic("tag") },
          { label: marketingArabicOr("ui-library-samples-ar.k197", "Contact"),
            href: "#contact", icon: ic("mail") }] },
        { heading: marketingArabicOr("ui-library-samples-ar.k198", "Help"),
          items: [
          { label:
            marketingArabicOr("ui-library-samples-ar.k199", "How we price"),
            href: "#how",
            note:
              marketingArabicOr("ui-library-samples-ar.k200", "Set periods"),
              icon: ic("info") },
          { label:
            marketingArabicOr("ui-library-samples-ar.k201", "Book a call"),
            href: "#call",
            icon: ic("calendar") }] }] },
  },
  ui: { announce:
    marketingArabicOr("ui-library-samples-ar.k202", "Announcement"),
    announceText:
    marketingArabicOr("ui-library-samples-ar.k203", "Booking now for January."),
    announceLink: lk(marketingArabicOr("ui-library-samples-ar.k204", "#how"),
      "#how"), tabsLabel:
      marketingArabicOr("ui-library-samples-ar.k205", "Services"),
    compare:
      marketingArabicOr("ui-library-samples-ar.k206",
        "A home page before and after"),
      before:
      marketingArabicOr("ui-library-samples-ar.k207", "Before"),
    after: marketingArabicOr("ui-library-samples-ar.k208", "After"), modalOpen:
      marketingArabicOr("ui-library-samples-ar.k209", "How we price"),
      modalTitle:
      marketingArabicOr("ui-library-samples-ar.k210", "How we price"),
    modalText:
      marketingArabicOr("ui-library-samples-ar.k211",
        "A fixed price for a set number of days. You can stop when the "
        + "period ends."),
    cookieLabel: marketingArabicOr("ui-library-samples-ar.k212", "Cookies"),
    cookieText:
      marketingArabicOr("ui-library-samples-ar.k213",
        "We use cookies to count visits."),
    cookiePolicy: lk(
      marketingArabicOr("ui-library-samples-ar.k214", "/cookies"),
      "/cookies"),
    legal:
      marketingArabicOr("ui-library-samples-ar.k215",
        "© 2026 Your Brand. All rights reserved."),
    blurb:
      marketingArabicOr("ui-library-samples-ar.k216",
        "Marketing for businesses in the UAE."),
    legalLinks: [lk(marketingArabicOr("ui-library-samples-ar.k217", "/privacy"),
      "/privacy"), lk(
      marketingArabicOr("ui-library-samples-ar.k218", "/terms"),
      "/terms")],
    stickyLabel:
      marketingArabicOr("ui-library-samples-ar.k219", "Quick contact"),
      stickyText:
      marketingArabicOr("ui-library-samples-ar.k220", "Ready when you are.") },
  forms: { contact: { title:
    marketingArabicOr("ui-library-samples-ar.k221", "Tell us what you need"),
      lede:
        marketingArabicOr("ui-library-samples-ar.k222",
          "We reply within one working day."),
        submit:
        marketingArabicOr("ui-library-samples-ar.k223", "Send message"),
      labels: { name:
        marketingArabicOr("ui-library-samples-ar.k224", "Your name"),
        email:
        marketingArabicOr("ui-library-samples-ar.k225", "Email"),
        phone: marketingArabicOr("ui-library-samples-ar.k226", "Phone"),
          message:
          marketingArabicOr("ui-library-samples-ar.k227", "Message") } },
    news: { title:
      marketingArabicOr("ui-library-samples-ar.k228",
        "One useful email a month"),
      fieldLabel: marketingArabicOr("ui-library-samples-ar.k229", "Email"),
        submit:
        marketingArabicOr("ui-library-samples-ar.k230", "Subscribe"),
      promise:
        marketingArabicOr("ui-library-samples-ar.k231",
          "No spam. Leave any time.") },
    quote: { title:
      marketingArabicOr("ui-library-samples-ar.k232", "Ask for a quote"),
      submit:
      marketingArabicOr("ui-library-samples-ar.k233", "Request quote"),
      labels: { service:
        marketingArabicOr("ui-library-samples-ar.k234", "What do you need?"),
        budget:
        marketingArabicOr("ui-library-samples-ar.k235", "Monthly budget"),
        details:
          marketingArabicOr("ui-library-samples-ar.k236",
            "Anything we should know?"),
          email:
          marketingArabicOr("ui-library-samples-ar.k237", "Email") },
      services: [marketingArabicOr("ui-library-samples-ar.k238", "Website"),
        marketingArabicOr("ui-library-samples-ar.k239", "Search"),
                marketingArabicOr("ui-library-samples-ar.k240", "Social"),
                marketingArabicOr("ui-library-samples-ar.k241", "Ads")],
      budgets: [
        marketingArabicOr("ui-library-samples-ar.k242", "Under AED 2,000"),
                marketingArabicOr("ui-library-samples-ar.k243",
                  "AED 2,000 to 5,000"),
        marketingArabicOr("ui-library-samples-ar.k244", "Above AED 5,000")] },
    wa: { title:
      marketingArabicOr("ui-library-samples-ar.k245", "Chat with us"),
      body:
      marketingArabicOr("ui-library-samples-ar.k246",
        "Send a message and we will answer in the same chat."),
      number: "+971400000000",
      display: "+971 4 000 0000", message:
        marketingArabicOr("ui-library-samples-ar.k247",
          "Hello, I have a question."),
      cta: marketingArabicOr("ui-library-samples-ar.k248", "Open chat") } },
  cta: { title:
    marketingArabicOr("ui-library-samples-ar.k249",
      "Ready for more customers?"),
    lede:
      marketingArabicOr("ui-library-samples-ar.k250",
        "Book a free call. Leave with a plan."),
    actions: [act(marketingArabicOr("ui-library-samples-ar.k251", "#contact"),
      "#contact"),
      act(marketingArabicOr("ui-library-samples-ar.k252", "#wa"), "#wa",
        "secondary")] },
  titles: { features:
    marketingArabicOr("ui-library-samples-ar.k253", "What you get"),
    bento:
    marketingArabicOr("ui-library-samples-ar.k254", "Built around you"),
    story: marketingArabicOr("ui-library-samples-ar.k255", "How we work"),
      checklist:
      marketingArabicOr("ui-library-samples-ar.k256", "Included in every plan"),
    pricing:
      marketingArabicOr("ui-library-samples-ar.k257",
        "Simple prices for a set period"),
      table:
      marketingArabicOr("ui-library-samples-ar.k258", "Compare plans"),
    builder:
      marketingArabicOr("ui-library-samples-ar.k259", "Build your package"),
      testimonials:
      marketingArabicOr("ui-library-samples-ar.k260", "What clients say"),
    big: marketingArabicOr("ui-library-samples-ar.k261", "A client's words"),
      logos:
      marketingArabicOr("ui-library-samples-ar.k262", "Businesses we serve"),
    badges: marketingArabicOr("ui-library-samples-ar.k263", "Our promises"),
      stats:
      marketingArabicOr("ui-library-samples-ar.k264", "In numbers"),
      meters:
      marketingArabicOr("ui-library-samples-ar.k265", "Our standards"),
    timeline:
      marketingArabicOr("ui-library-samples-ar.k266", "Your first month"),
      steps:
      marketingArabicOr("ui-library-samples-ar.k267", "How it runs"),
    faq: marketingArabicOr("ui-library-samples-ar.k268", "Questions, answered"),
      services:
      marketingArabicOr("ui-library-samples-ar.k269", "Services"),
      team:
      marketingArabicOr("ui-library-samples-ar.k270", "The team"),
    blog: marketingArabicOr("ui-library-samples-ar.k271", "From the journal"),
      shop:
      marketingArabicOr("ui-library-samples-ar.k272", "Packs"),
      cases:
      marketingArabicOr("ui-library-samples-ar.k273", "Results"),
    places: marketingArabicOr("ui-library-samples-ar.k274", "Visit us"),
      gallery:
      marketingArabicOr("ui-library-samples-ar.k275", "Selected work"),
    countdown:
      marketingArabicOr("ui-library-samples-ar.k276", "Offer countdown"),
      before:
      marketingArabicOr("ui-library-samples-ar.k277", "See the difference") },
};
