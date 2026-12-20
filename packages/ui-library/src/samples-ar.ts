// The Arabic (Modern Standard Arabic) twin of samples.ts. Written
// directly in Arabic for the UAE, not translated word for word.
import type { Sample } from "./samples";
import type { IconName, MarketingAction, MarketingLink } from "./types";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/ui-library-samples-ar.json";
const arIn = marketingArabicIn("ui-library-samples-ar", arGroup);

const act = (label: string, href: string,
  variant: MarketingAction["variant"] = "primary"): MarketingAction =>
  ({ label, href, variant });
const lk = (label: string, href: string): MarketingLink => ({ label, href });
const ic = (n: IconName): IconName => n;

export const SAMPLE_AR: Sample = {
  brand: lk(arIn("k001", "Your brand"), "/"),
  links: [lk(arIn("k002", "#services"), "#services"), lk(arIn("k003",
    "#pricing"), "#pricing"),
    lk(arIn("k004", "#work"), "#work"), lk(arIn("k005", "#contact"),
      "#contact")],
  navCta: act(arIn("k006", "#contact"), "#contact", "accent"),
  hero: { eyebrow: arIn("k007", "Marketing for Dubai and Abu Dhabi"),
    title: arIn("k008", "Customers who find you, then come back"),
    lede:
      arIn("k009",
        "One team for your website, search, social media and ads, in "
        + "Arabic and English."),
    actions: [act(arIn("k010", "#contact"), "#contact"),
      act(arIn("k011", "#work"), "#work", "secondary")],
    note: arIn("k012", "Replies within one working day.") },
  heroLead: { formLabel: arIn("k013", "Get the checklist"),
    fieldLabel: arIn("k014", "Work email"),
    submitLabel: arIn("k015", "Send me the checklist") },
  features: [
    { title: arIn("k016", "Arabic and English"), icon: ic("globe"),
      body:
        arIn("k017",
          "Every page is written for each language, not translated.") },
    { title: arIn("k018", "Prices in dirhams"), icon: ic("tag"),
      body:
        arIn("k019",
          "Clear prices for a set period, with no surprise add-ons.") },
    { title: arIn("k020", "Fast on phones"), icon: ic("bolt"),
      body:
        arIn("k021", "Pages open quickly on the networks people really use.") },
    { title: arIn("k022", "Found on maps"), icon: ic("pin"),
      body:
        arIn("k023", "Your listings stay correct across search and maps.") },
    { title: arIn("k024", "Chat that answers"), icon: ic("chat"),
      body:
        arIn("k025",
          "Questions from your site reach you where you already work.") },
    { title: arIn("k026", "Reports you read"), icon: ic("chart"),
      body:
        arIn("k027", "One page each month: what changed and what is next.") }],
  stories: [
    { title: arIn("k028", "A site that explains itself"), body:
      arIn("k029",
        "Short pages, plain words and one clear next step on every "
        + "screen.") },
    { title: arIn("k030", "Search that brings buyers"), body:
      arIn("k031",
        "We write for the questions people type, in both languages.") },
    { title: arIn("k032", "Ads with a ceiling"), body:
      arIn("k033",
        "You set the monthly limit; we never pass it.") }],
  checklist: [arIn("k034", "Pages in Arabic and English"), arIn("k035",
    "Mobile first design"),
    arIn("k036", "Contact form and chat link"), arIn("k037",
      "Search basics set up"),
    arIn("k038", "Monthly report"), arIn("k039", "Support by email")],
  plans: [
    { id: "start", name: arIn("k040", "Start"), blurb: arIn("k041",
      "For one location."),
      price: 1500, periodDays: 30, cta: act(arIn("k042", "secondary"), "#c1",
        "secondary"), features: [arIn("k043", "One-page site"),
          arIn("k044", "Business listing"),
        arIn("k045", "Monthly report")] },
    { id: "grow", name: arIn("k046", "Grow"), blurb:
      arIn("k047", "For a team that sells weekly."),
      price: 3900, periodDays: 30, featured: true, cta: act(
        arIn("k048", "Choose Growth"),
        "#c2"), features: [arIn("k049", "Five-page site"), arIn("k050",
          "Search content"),
        arIn("k051", "Social posts"), arIn("k052", "Monthly call")] },
    { id: "lead", name: arIn("k053", "Lead"), blurb: arIn("k054",
      "For several branches."),
      price: 7800, periodDays: 30, cta: act(arIn("k055", "secondary"), "#c3",
        "secondary"), features: [arIn("k056", "Everything in Grow"),
          arIn("k057", "Paid ads"),
        arIn("k058", "Photo and video days"), arIn("k059",
          "Weekly check-in")] }],
  table: { caption: arIn("k060", "What each plan includes"),
    columns: [arIn("k061", "Start"), arIn("k062", "Grow"), arIn("k063",
      "Lead")],
    rows: [{ feature: arIn("k064", "Website pages"), values: ["1", "5", "12"] },
      { feature: arIn("k065", "Arabic and English"), values: [true, true,
        true] },
      { feature: arIn("k066", "Search content"), values: [false, true, true] },
      { feature: arIn("k067", "Paid ads"), values: [false, false, true] },
      { feature: arIn("k068", "Calls"), values: [arIn("k069", "None"),
        arIn("k070", "Monthly"),
        arIn("k071", "Weekly")] }] },
  builder: { baseLabel: arIn("k072", "Starter site"), base: 2500,
    addons: [{ id: "a", label: arIn("k073", "Arabic writing"), price: 600 },
      { id: "b", label: arIn("k074", "Logo refresh"), price: 900 },
      { id: "c", label: arIn("k075", "Photo day"), price: 1200 }] },
  quotes: [
    { quote:
      arIn("k076",
        "Enquiries doubled, and half of them now reach us in Arabic."),
      name: arIn("k077", "Clinic owner"), role: arIn("k078",
        "Dental clinic, Dubai") },
    { quote:
      arIn("k079", "The monthly page is the only report I need to read."),
      name: arIn("k080", "Managing partner"), role: arIn("k081",
        "Property agency, Abu Dhabi") },
    { quote: arIn("k082", "They answered every question before we asked it."),
      name: arIn("k083", "Founder"), role: arIn("k084",
        "Coffee roaster, Sharjah") }],
  logos: [arIn("k085", "Coffee roaster"), arIn("k086", "Dental clinic"),
    arIn("k087", "Property agency"),
    arIn("k088", "Fashion label"),
    arIn("k089", "Law office"), arIn("k090", "Fitness studio")],
  badges: [
    { icon: ic("clock"), label: arIn("k091", "One working day"),
      detail: arIn("k092", "Every message gets a reply.") },
    { icon: ic("tag"), label: arIn("k093", "Prices in AED"),
      detail: arIn("k094", "Monthly, with no hidden fees.") },
    { icon: ic("globe"), label: arIn("k095", "Arabic and English"),
      detail: arIn("k096", "Written natively in both.") },
    { icon: ic("lock"), label: arIn("k097", "You own it all"),
      detail: arIn("k098", "Site, accounts and content are yours.") }],
  faq: [
    { id: "q1", question: arIn("k099", "How long does a new site take?"),
      answer:
        arIn("k100",
          "Most sites are live within three weeks of your content.") },
    { id: "q2", question: arIn("k101", "Can I change plan later?"),
      answer: arIn("k102", "Yes. Change or stop at the end of any month.") },
    { id: "q3", question: arIn("k103", "Do you write the Arabic text?"),
      answer:
        arIn("k104", "Yes. Writers who work in Arabic directly write it.") },
    { id: "q4", question: arIn("k105", "Who owns the website?"),
      answer: arIn("k106", "You do, including the domain and every account.") },
    { id: "q5", question: arIn("k107", "How do I pay?"),
      answer: arIn("k108", "By card or bank transfer, in dirhams.") }],
  stats: [{ icon: ic("globe"),
      value: 120, suffix: "+", label: arIn("k109", "Sites launched") },
    { icon: ic("mail"), value: 18, suffix: arIn("k110", "k"), label:
      arIn("k111", "Enquiries a year") },
    { icon: ic("heart"), value: 96, suffix: "%", label:
      arIn("k112", "Clients who stay") },
    { icon: ic("clock"), value: 24, suffix: arIn("k113", "h"), label:
      arIn("k114", "Longest reply time") }],
  meters: [{ label: arIn("k115", "Pages that load in under 3 seconds"),
    value: 94 },
    { label: arIn("k116", "Posts published on time"), value: 98 },
    { label: arIn("k117", "Enquiries answered in a day"), value: 91 }],
  milestones: [
    { when: arIn("k118", "Week 1"), title: arIn("k119", "Kick-off"), body:
      arIn("k120",
        "We learn your customers and goals.") },
    { when: arIn("k121", "Week 2"), title: arIn("k122", "Design"), body:
      arIn("k123",
        "You see the pages in both languages.") },
    { when: arIn("k124", "Week 3"), title: arIn("k125", "Build"), body:
      arIn("k126",
        "We build, test on phones and fix.") },
    { when: arIn("k127", "Week 4"), title: arIn("k128", "Launch"), body:
      arIn("k129",
        "Go live, with a report a month later.") }],
  steps: [{ title: arIn("k130", "Listen"), body: arIn("k131",
    "A call about your customers.") },
    { title: arIn("k132", "Plan"), body: arIn("k133",
      "A one-page plan with prices.") },
    { title: arIn("k134", "Make"), body: arIn("k135",
      "Pages, posts and ads, in review.") },
    { title: arIn("k136", "Report"), body: arIn("k137",
      "One page a month, in plain words.") }],
  services: [
    { title: arIn("k138", "Websites"), icon: ic("globe"), href: "#s1",
      body: arIn("k139", "Fast sites in Arabic and English.") },
    { title: arIn("k140", "Search"), icon: ic("search"), href: "#s2",
      body: arIn("k141", "Be found by people near you.") },
    { title: arIn("k142", "Social"), icon: ic("chat"), href: "#s3",
      body: arIn("k143", "Posts that sound like you.") }],
  people: [
    { name: arIn("k144", "Team member"), role: arIn("k145", "Strategy"),
      seed: 41,
      bio: arIn("k146", "Plans the work around your goals.") },
    { name: arIn("k147", "Team member"), role: arIn("k148", "Arabic writing"),
      seed: 42,
      bio: arIn("k149", "Written in contemporary Modern Standard Arabic.") },
    { name: arIn("k150", "Team member"), role: arIn("k151", "Design"), seed: 43,
      bio: arIn("k152", "Makes pages that read well on phones.") }],
  posts: [
    { title: arIn("k153", "Five checks before you launch"), href: "#p1",
      excerpt: arIn("k154", "A short list to run on every new page."),
      date: "2026-11-12", minutes: arIn("k155", "4 min read"), seed: 51 },
    { title: arIn("k156", "Writing for search in Arabic"), href: "#p2",
      excerpt: arIn("k157", "Why direct writing beats translation."),
      date: "2026-10-28", minutes: arIn("k158", "6 min read"), seed: 52 },
    { title: arIn("k159", "What a monthly report should say"), href: "#p3",
      excerpt: arIn("k160", "Three numbers and one decision."),
      date: "2026-10-05", minutes: arIn("k161", "3 min read"), seed: 53 }],
  products: [
    { name: arIn("k162", "Starter site pack"), price: 2500, was: 3200,
      href: "#r1",
      badge: arIn("k163", "Sale"), seed: 61, wasLabel: arIn("k164", "Was") },
    { name: arIn("k165", "Photo day"), price: 1200, href: "#r2", seed: 62,
      wasLabel: arIn("k166", "Was") },
    { name: arIn("k167", "Search audit"), price: 900, href: "#r3", seed: 63,
      wasLabel: arIn("k168", "Was") }],
  cases: [
    { title: arIn("k169", "A clinic fills its week"), result: "+82%",
      summary: arIn("k170", "More booked visits in four months."), href: "#k1",
      seed: 71 },
    { title: arIn("k171", "A roaster sells online"), result: arIn("k172", "3x"),
      summary: arIn("k173", "Online orders in the first season."), href: "#k2",
      seed: 72 }],
  places: [
    { city: arIn("k174", "Dubai"), address: arIn("k175", "Business Bay, Dubai"),
      hours: arIn("k176", "Sunday to Thursday, 9:00 to 18:00"),
      phone: "+971 4 000 0000", mapHref: "#m1", mapLabel:
        arIn("k177", "Open map") },
    { city: arIn("k178", "Abu Dhabi"), address: arIn("k179",
      "Al Maryah Island, Abu Dhabi"),
      hours: arIn("k180", "Sunday to Thursday, 9:00 to 18:00"),
      phone: "+971 2 000 0000", mapHref: "#m2", mapLabel:
        arIn("k181", "Open map") }],
  pictures: [1, 2, 3, 4, 5, 6].map((n) => ({ id: `g${n}`, seed: 80 + n,
    label: arIn("k182", `Project ${n}`, { s0: n }), caption:
      arIn("k183", `Project ${n}, completed this year.`, { s0: n }) })),
  crumbs: [lk(arIn("k184", "Home"), "/"), lk(arIn("k185", "/services"),
    "/services"),
    lk(arIn("k186", "/services/websites"), "/services/websites")],
  tabs: [{ id: "web", label: arIn("k187", "Websites"), text:
    arIn("k188", "Fast, clear pages.") },
    { id: "seo", label: arIn("k189", "Search"), text:
      arIn("k190", "Found by people near you.") },
    { id: "ads", label: arIn("k191", "Ads"), text:
      arIn("k192", "A monthly limit you set.") }],
  langs: [{ lang: "en", label: "English", href: "/en/" },
    { lang: "ar", label: "العربية", href: "/ar/", current: true }],
  menus: {
    dropdown: { label: arIn("k193", "Services"), items: [
      { label: arIn("k194", "Websites"), href: "#s1", note:
        arIn("k195", "Fast pages in two languages"),
        icon: ic("globe") },
      { label: arIn("k196", "Search"), href: "#s2", note: arIn("k197",
        "Be found nearby"),
        icon: ic("search") },
      { label: arIn("k198", "Social"), href: "#s3",
        note: arIn("k199", "Posts that sound like you"), icon: ic("chat") },
      { label: arIn("k200", "Reports"), href: "#s4", note: arIn("k201",
        "One page a month"),
        icon: ic("chart") }] },
    search: { label: arIn("k202", "Search the site"), placeholder:
      arIn("k203",
        "Search pages and answers"),
      submit: arIn("k204", "Search"), quick: arIn("k205", "Popular searches"),
      items: [lk(arIn("k206", "#pricing"), "#pricing"), lk(arIn("k207",
        "#arabic"), "#arabic"),
        lk(arIn("k208", "#reports"), "#reports")] },
    command: { label: arIn("k209", "Find a page"), placeholder:
      arIn("k210", "Type to find a page"),
      empty: arIn("k211", "Nothing matches that."), groups: [
        { heading: arIn("k212", "Pages"), items: [
          { label: arIn("k213", "Services"), href: "#services",
            icon: ic("globe") },
          { label: arIn("k214", "Pricing"), href: "#pricing", icon: ic("tag") },
          { label: arIn("k215", "Contact"), href: "#contact",
            icon: ic("mail") }] },
        { heading: arIn("k216", "Help"), items: [
          { label: arIn("k217", "How we price"), href: "#how",
            note: arIn("k218", "Set periods"), icon: ic("info") },
          { label: arIn("k219", "Book a call"), href: "#call",
            icon: ic("calendar") }] }] },
  },
  ui: { announce: arIn("k220", "Announcement"), announceText:
    arIn("k221", "Booking now for January."),
    announceLink: lk(arIn("k222", "#how"), "#how"), tabsLabel: arIn("k223",
      "Services"),
    compare: arIn("k224", "A home page before and after"), before: arIn("k225",
      "Before"),
    after: arIn("k226", "After"), modalOpen: arIn("k227", "How we price"),
      modalTitle:
      arIn("k228", "How we price"),
    modalText:
      arIn("k229",
        "A fixed price for a set number of days. You can stop when the "
        + "period ends."),
    cookieLabel: arIn("k230", "Cookies"),
    cookieText: arIn("k231", "We use cookies to count visits."),
    cookiePolicy: lk(arIn("k232", "/cookies"), "/cookies"),
    legal: arIn("k233", "© 2026 Your Brand. All rights reserved."),
    blurb: arIn("k234", "Marketing for businesses in the UAE."),
    legalLinks: [lk(arIn("k235", "/privacy"), "/privacy"), lk(arIn("k236",
      "/terms"), "/terms")],
    stickyLabel: arIn("k237", "Quick contact"), stickyText:
      arIn("k238", "Ready when you are.") },
  forms: { contact: { title: arIn("k239", "Tell us what you need"),
      lede: arIn("k240", "We reply within one working day."),
        submit: arIn("k241", "Send message"),
      labels: { name: arIn("k242", "Your name"), email: arIn("k243", "Email"),
        phone: arIn("k244", "Phone"), message: arIn("k245", "Message") } },
    news: { title: arIn("k246", "One useful email a month"),
      fieldLabel: arIn("k247", "Email"), submit: arIn("k248", "Subscribe"),
      promise: arIn("k249", "No spam. Leave any time.") },
    quote: { title: arIn("k250", "Ask for a quote"), submit: arIn("k251",
      "Request quote"),
      labels: { service: arIn("k252", "What do you need?"), budget: arIn("k253",
        "Monthly budget"),
        details: arIn("k254", "Anything we should know?"), email: arIn("k255",
          "Email") },
      services: [arIn("k256", "Website"), arIn("k257", "Search"), arIn("k258",
        "Social"), arIn("k259", "Ads")],
      budgets: [arIn("k260", "Under AED 2,000"), arIn("k261",
        "AED 2,000 to 5,000"),
        arIn("k262", "Above AED 5,000")] },
    wa: { title: arIn("k263", "Chat with us"), body:
      arIn("k264",
        "Send a message and we will answer in the same chat."),
      number: "+971400000000",
      display: "+971 4 000 0000", message:
        arIn("k265", "Hello, I have a question."),
      cta: arIn("k266", "Open chat") } },
  cta: { title: arIn("k267", "Ready for more customers?"),
    lede: arIn("k268", "Book a free call. Leave with a plan."),
    actions: [act(arIn("k269", "#contact"), "#contact"),
      act(arIn("k270", "#wa"), "#wa", "secondary")] },
  titles: { features: arIn("k271", "What you get"), bento: arIn("k272",
    "Built around you"),
    story: arIn("k273", "How we work"), checklist: arIn("k274",
      "Included in every plan"),
    pricing: arIn("k275", "Simple prices for a set period"), table: arIn("k276",
      "Compare plans"),
    builder: arIn("k277", "Build your package"), testimonials: arIn("k278",
      "What clients say"),
    big: arIn("k279", "A client's words"), logos: arIn("k280",
      "Businesses we serve"),
    badges: arIn("k281", "Our promises"), stats: arIn("k282", "In numbers"),
      meters: arIn("k283", "Our standards"),
    timeline: arIn("k284", "Your first month"), steps: arIn("k285",
      "How it runs"),
    faq: arIn("k286", "Questions, answered"), services: arIn("k287",
      "Services"), team: arIn("k288", "The team"),
    blog: arIn("k289", "From the journal"), shop: arIn("k290", "Packs"),
      cases: arIn("k291", "Results"),
    places: arIn("k292", "Visit us"), gallery: arIn("k293", "Selected work"),
    countdown: arIn("k294", "Offer countdown"), before:
      arIn("k295", "See the difference") },
};
