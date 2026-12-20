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
  brand: lk("علامتك التجارية", "/"),
  links: [lk(arIn("k001", "#services"), "#services"), lk(arIn("k002",
    "#pricing"), "#pricing"),
    lk(arIn("k003", "#work"), "#work"), lk(arIn("k004", "#contact"),
      "#contact")],
  navCta: act(arIn("k005", "#contact"), "#contact", "accent"),
  hero: { eyebrow: arIn("k006", "Marketing for Dubai and Abu Dhabi"),
    title: arIn("k007", "Customers who find you, then come back"),
    lede: "فريق واحد لموقعك والبحث والتواصل الاجتماعي والإعلانات، "
      + "بالعربية والإنجليزية.",
    actions: [act(arIn("k008", "#contact"), "#contact"),
      act(arIn("k009", "#work"), "#work", "secondary")],
    note: arIn("k010", "Replies within one working day.") },
  heroLead: { formLabel: arIn("k011", "Get the checklist"),
    fieldLabel: arIn("k012", "Work email"),
    submitLabel: arIn("k013", "Send me the checklist") },
  features: [
    { title: "عربية وإنجليزية", icon: ic("globe"),
      body:
        arIn("k014",
          "Every page is written for each language, not translated.") },
    { title: arIn("k015", "Prices in dirhams"), icon: ic("tag"),
      body:
        arIn("k016",
          "Clear prices for a set period, with no surprise add-ons.") },
    { title: arIn("k017", "Fast on phones"), icon: ic("bolt"),
      body:
        arIn("k018", "Pages open quickly on the networks people really use.") },
    { title: arIn("k019", "Found on maps"), icon: ic("pin"),
      body:
        arIn("k020", "Your listings stay correct across search and maps.") },
    { title: arIn("k021", "Chat that answers"), icon: ic("chat"),
      body:
        arIn("k022",
          "Questions from your site reach you where you already work.") },
    { title: arIn("k023", "Reports you read"), icon: ic("chart"),
      body:
        arIn("k024", "One page each month: what changed and what is next.") }],
  stories: [
    { title: arIn("k025", "A site that explains itself"), body:
      arIn("k026",
        "Short pages, plain words and one clear next step on every "
        + "screen.") },
    { title: arIn("k027", "Search that brings buyers"), body:
      arIn("k028",
        "We write for the questions people type, in both languages.") },
    { title: arIn("k029", "Ads with a ceiling"), body:
      arIn("k030",
        "You set the monthly limit; we never pass it.") }],
  checklist: ["صفحات بالعربية والإنجليزية", arIn("k031", "Mobile first design"),
    arIn("k032", "Contact form and chat link"), arIn("k033",
      "Search basics set up"),
    arIn("k034", "Monthly report"), arIn("k035", "Support by email")],
  plans: [
    { id: "start", name: arIn("k036", "Start"), blurb: arIn("k037",
      "For one location."),
      price: 1500, periodDays: 30, cta: act(arIn("k038", "secondary"), "#c1",
        "secondary"), features: [arIn("k039", "One-page site"),
          arIn("k040", "Business listing"),
        arIn("k041", "Monthly report")] },
    { id: "grow", name: arIn("k042", "Grow"), blurb:
      arIn("k043", "For a team that sells weekly."),
      price: 3900, periodDays: 30, featured: true, cta: act("اختر النمو",
        "#c2"), features: [arIn("k044", "Five-page site"), arIn("k045",
          "Search content"),
        arIn("k046", "Social posts"), arIn("k047", "Monthly call")] },
    { id: "lead", name: arIn("k048", "Lead"), blurb: arIn("k049",
      "For several branches."),
      price: 7800, periodDays: 30, cta: act(arIn("k050", "secondary"), "#c3",
        "secondary"), features: [arIn("k051", "Everything in Grow"),
          arIn("k052", "Paid ads"),
        arIn("k053", "Photo and video days"), arIn("k054",
          "Weekly check-in")] }],
  table: { caption: arIn("k055", "What each plan includes"),
    columns: [arIn("k056", "Start"), arIn("k057", "Grow"), arIn("k058",
      "Lead")],
    rows: [{ feature: arIn("k059", "Website pages"), values: ["1", "5", "12"] },
      { feature: "عربية وإنجليزية", values: [true, true, true] },
      { feature: arIn("k060", "Search content"), values: [false, true, true] },
      { feature: arIn("k061", "Paid ads"), values: [false, false, true] },
      { feature: arIn("k062", "Calls"), values: [arIn("k063", "None"),
        arIn("k064", "Monthly"),
        arIn("k065", "Weekly")] }] },
  builder: { baseLabel: arIn("k066", "Starter site"), base: 2500,
    addons: [{ id: "a", label: "كتابة عربية", price: 600 },
      { id: "b", label: arIn("k067", "Logo refresh"), price: 900 },
      { id: "c", label: arIn("k068", "Photo day"), price: 1200 }] },
  quotes: [
    { quote: "تضاعفت الاستفسارات، ونصفها يصلنا الآن بالعربية.",
      name: arIn("k069", "Clinic owner"), role: arIn("k070",
        "Dental clinic, Dubai") },
    { quote:
      arIn("k071", "The monthly page is the only report I need to read."),
      name: arIn("k072", "Managing partner"), role: arIn("k073",
        "Property agency, Abu Dhabi") },
    { quote: arIn("k074", "They answered every question before we asked it."),
      name: arIn("k075", "Founder"), role: arIn("k076",
        "Coffee roaster, Sharjah") }],
  logos: [arIn("k077", "Coffee roaster"), arIn("k078", "Dental clinic"),
    arIn("k079", "Property agency"),
    arIn("k080", "Fashion label"),
    arIn("k081", "Law office"), arIn("k082", "Fitness studio")],
  badges: [
    { icon: ic("clock"), label: arIn("k083", "One working day"),
      detail: arIn("k084", "Every message gets a reply.") },
    { icon: ic("tag"), label: arIn("k085", "Prices in AED"),
      detail: arIn("k086", "Monthly, with no hidden fees.") },
    { icon: ic("globe"), label: "عربية وإنجليزية",
      detail: arIn("k087", "Written natively in both.") },
    { icon: ic("lock"), label: arIn("k088", "You own it all"),
      detail: arIn("k089", "Site, accounts and content are yours.") }],
  faq: [
    { id: "q1", question: arIn("k090", "How long does a new site take?"),
      answer:
        arIn("k091",
          "Most sites are live within three weeks of your content.") },
    { id: "q2", question: arIn("k092", "Can I change plan later?"),
      answer: arIn("k093", "Yes. Change or stop at the end of any month.") },
    { id: "q3", question: "هل تكتبون النص العربي؟",
      answer: "نعم. يكتبه كتّاب يعملون بالعربية مباشرة." },
    { id: "q4", question: arIn("k094", "Who owns the website?"),
      answer: arIn("k095", "You do, including the domain and every account.") },
    { id: "q5", question: arIn("k096", "How do I pay?"),
      answer: arIn("k097", "By card or bank transfer, in dirhams.") }],
  stats: [{ icon: ic("globe"),
      value: 120, suffix: "+", label: arIn("k098", "Sites launched") },
    { icon: ic("mail"), value: 18, suffix: arIn("k099", "k"), label:
      arIn("k100", "Enquiries a year") },
    { icon: ic("heart"), value: 96, suffix: "%", label:
      arIn("k101", "Clients who stay") },
    { icon: ic("clock"), value: 24, suffix: arIn("k102", "h"), label:
      arIn("k103", "Longest reply time") }],
  meters: [{ label: arIn("k104", "Pages that load in under 3 seconds"),
    value: 94 },
    { label: arIn("k105", "Posts published on time"), value: 98 },
    { label: arIn("k106", "Enquiries answered in a day"), value: 91 }],
  milestones: [
    { when: arIn("k107", "Week 1"), title: arIn("k108", "Kick-off"), body:
      arIn("k109",
        "We learn your customers and goals.") },
    { when: arIn("k110", "Week 2"), title: arIn("k111", "Design"), body:
      arIn("k112",
        "You see the pages in both languages.") },
    { when: arIn("k113", "Week 3"), title: arIn("k114", "Build"), body:
      arIn("k115",
        "We build, test on phones and fix.") },
    { when: arIn("k116", "Week 4"), title: arIn("k117", "Launch"), body:
      arIn("k118",
        "Go live, with a report a month later.") }],
  steps: [{ title: arIn("k119", "Listen"), body: arIn("k120",
    "A call about your customers.") },
    { title: arIn("k121", "Plan"), body: arIn("k122",
      "A one-page plan with prices.") },
    { title: arIn("k123", "Make"), body: arIn("k124",
      "Pages, posts and ads, in review.") },
    { title: arIn("k125", "Report"), body: arIn("k126",
      "One page a month, in plain words.") }],
  services: [
    { title: arIn("k127", "Websites"), icon: ic("globe"), href: "#s1",
      body: "مواقع سريعة بالعربية والإنجليزية." },
    { title: arIn("k128", "Search"), icon: ic("search"), href: "#s2",
      body: arIn("k129", "Be found by people near you.") },
    { title: arIn("k130", "Social"), icon: ic("chat"), href: "#s3",
      body: arIn("k131", "Posts that sound like you.") }],
  people: [
    { name: arIn("k132", "Team member"), role: arIn("k133", "Strategy"),
      seed: 41,
      bio: arIn("k134", "Plans the work around your goals.") },
    { name: arIn("k135", "Team member"), role: "الكتابة العربية", seed: 42,
      bio: "يكتب بالعربية الفصحى المعاصرة." },
    { name: arIn("k136", "Team member"), role: arIn("k137", "Design"), seed: 43,
      bio: arIn("k138", "Makes pages that read well on phones.") }],
  posts: [
    { title: arIn("k139", "Five checks before you launch"), href: "#p1",
      excerpt: arIn("k140", "A short list to run on every new page."),
      date: "2026-11-12", minutes: arIn("k141", "4 min read"), seed: 51 },
    { title: "الكتابة للبحث بالعربية", href: "#p2",
      excerpt: arIn("k142", "Why direct writing beats translation."),
      date: "2026-10-28", minutes: arIn("k143", "6 min read"), seed: 52 },
    { title: arIn("k144", "What a monthly report should say"), href: "#p3",
      excerpt: arIn("k145", "Three numbers and one decision."),
      date: "2026-10-05", minutes: arIn("k146", "3 min read"), seed: 53 }],
  products: [
    { name: arIn("k147", "Starter site pack"), price: 2500, was: 3200,
      href: "#r1",
      badge: arIn("k148", "Sale"), seed: 61, wasLabel: arIn("k149", "Was") },
    { name: arIn("k150", "Photo day"), price: 1200, href: "#r2", seed: 62,
      wasLabel: arIn("k151", "Was") },
    { name: arIn("k152", "Search audit"), price: 900, href: "#r3", seed: 63,
      wasLabel: arIn("k153", "Was") }],
  cases: [
    { title: arIn("k154", "A clinic fills its week"), result: "+82%",
      summary: arIn("k155", "More booked visits in four months."), href: "#k1",
      seed: 71 },
    { title: arIn("k156", "A roaster sells online"), result: arIn("k157", "3x"),
      summary: arIn("k158", "Online orders in the first season."), href: "#k2",
      seed: 72 }],
  places: [
    { city: arIn("k159", "Dubai"), address: arIn("k160", "Business Bay, Dubai"),
      hours: arIn("k161", "Sunday to Thursday, 9:00 to 18:00"),
      phone: "+971 4 000 0000", mapHref: "#m1", mapLabel:
        arIn("k162", "Open map") },
    { city: arIn("k163", "Abu Dhabi"), address: arIn("k164",
      "Al Maryah Island, Abu Dhabi"),
      hours: arIn("k165", "Sunday to Thursday, 9:00 to 18:00"),
      phone: "+971 2 000 0000", mapHref: "#m2", mapLabel:
        arIn("k166", "Open map") }],
  pictures: [1, 2, 3, 4, 5, 6].map((n) => ({ id: `g${n}`, seed: 80 + n,
    label: `المشروع ${n}`, caption: `المشروع ${n}، أُنجز هذا العام.` })),
  crumbs: [lk("الرئيسية", "/"), lk(arIn("k167", "/services"), "/services"),
    lk(arIn("k168", "/services/websites"), "/services/websites")],
  tabs: [{ id: "web", label: arIn("k169", "Websites"), text:
    arIn("k170", "Fast, clear pages.") },
    { id: "seo", label: arIn("k171", "Search"), text:
      arIn("k172", "Found by people near you.") },
    { id: "ads", label: arIn("k173", "Ads"), text:
      arIn("k174", "A monthly limit you set.") }],
  langs: [{ lang: "en", label: "English", href: "/en/" },
    { lang: "ar", label: "العربية", href: "/ar/", current: true }],
  menus: {
    dropdown: { label: arIn("k175", "Services"), items: [
      { label: arIn("k176", "Websites"), href: "#s1", note:
        arIn("k177", "Fast pages in two languages"),
        icon: ic("globe") },
      { label: arIn("k178", "Search"), href: "#s2", note: arIn("k179",
        "Be found nearby"),
        icon: ic("search") },
      { label: arIn("k180", "Social"), href: "#s3",
        note: arIn("k181", "Posts that sound like you"), icon: ic("chat") },
      { label: arIn("k182", "Reports"), href: "#s4", note: arIn("k183",
        "One page a month"),
        icon: ic("chart") }] },
    search: { label: arIn("k184", "Search the site"), placeholder:
      arIn("k185",
        "Search pages and answers"),
      submit: arIn("k186", "Search"), quick: arIn("k187", "Popular searches"),
      items: [lk(arIn("k188", "#pricing"), "#pricing"), lk(arIn("k189",
        "#arabic"), "#arabic"),
        lk(arIn("k190", "#reports"), "#reports")] },
    command: { label: arIn("k191", "Find a page"), placeholder:
      arIn("k192", "Type to find a page"),
      empty: arIn("k193", "Nothing matches that."), groups: [
        { heading: arIn("k194", "Pages"), items: [
          { label: arIn("k195", "Services"), href: "#services",
            icon: ic("globe") },
          { label: arIn("k196", "Pricing"), href: "#pricing", icon: ic("tag") },
          { label: arIn("k197", "Contact"), href: "#contact",
            icon: ic("mail") }] },
        { heading: arIn("k198", "Help"), items: [
          { label: arIn("k199", "How we price"), href: "#how",
            note: arIn("k200", "Set periods"), icon: ic("info") },
          { label: arIn("k201", "Book a call"), href: "#call",
            icon: ic("calendar") }] }] },
  },
  ui: { announce: arIn("k202", "Announcement"), announceText:
    arIn("k203", "Booking now for January."),
    announceLink: lk(arIn("k204", "#how"), "#how"), tabsLabel: arIn("k205",
      "Services"),
    compare: arIn("k206", "A home page before and after"), before: arIn("k207",
      "Before"),
    after: arIn("k208", "After"), modalOpen: arIn("k209", "How we price"),
      modalTitle:
      arIn("k210", "How we price"),
    modalText:
      arIn("k211",
        "A fixed price for a set number of days. You can stop when the "
        + "period ends."),
    cookieLabel: arIn("k212", "Cookies"),
    cookieText: arIn("k213", "We use cookies to count visits."),
    cookiePolicy: lk(arIn("k214", "/cookies"), "/cookies"),
    legal: arIn("k215", "© 2026 Your Brand. All rights reserved."),
    blurb: arIn("k216", "Marketing for businesses in the UAE."),
    legalLinks: [lk(arIn("k217", "/privacy"), "/privacy"), lk(arIn("k218",
      "/terms"), "/terms")],
    stickyLabel: arIn("k219", "Quick contact"), stickyText:
      arIn("k220", "Ready when you are.") },
  forms: { contact: { title: arIn("k221", "Tell us what you need"),
      lede: arIn("k222", "We reply within one working day."),
        submit: arIn("k223", "Send message"),
      labels: { name: arIn("k224", "Your name"), email: arIn("k225", "Email"),
        phone: arIn("k226", "Phone"), message: arIn("k227", "Message") } },
    news: { title: arIn("k228", "One useful email a month"),
      fieldLabel: arIn("k229", "Email"), submit: arIn("k230", "Subscribe"),
      promise: arIn("k231", "No spam. Leave any time.") },
    quote: { title: arIn("k232", "Ask for a quote"), submit: arIn("k233",
      "Request quote"),
      labels: { service: arIn("k234", "What do you need?"), budget: arIn("k235",
        "Monthly budget"),
        details: arIn("k236", "Anything we should know?"), email: arIn("k237",
          "Email") },
      services: [arIn("k238", "Website"), arIn("k239", "Search"), arIn("k240",
        "Social"), arIn("k241", "Ads")],
      budgets: [arIn("k242", "Under AED 2,000"), arIn("k243",
        "AED 2,000 to 5,000"),
        arIn("k244", "Above AED 5,000")] },
    wa: { title: arIn("k245", "Chat with us"), body:
      arIn("k246",
        "Send a message and we will answer in the same chat."),
      number: "+971400000000",
      display: "+971 4 000 0000", message:
        arIn("k247", "Hello, I have a question."),
      cta: arIn("k248", "Open chat") } },
  cta: { title: arIn("k249", "Ready for more customers?"),
    lede: arIn("k250", "Book a free call. Leave with a plan."),
    actions: [act(arIn("k251", "#contact"), "#contact"),
      act(arIn("k252", "#wa"), "#wa", "secondary")] },
  titles: { features: arIn("k253", "What you get"), bento: arIn("k254",
    "Built around you"),
    story: arIn("k255", "How we work"), checklist: arIn("k256",
      "Included in every plan"),
    pricing: arIn("k257", "Simple prices for a set period"), table: arIn("k258",
      "Compare plans"),
    builder: arIn("k259", "Build your package"), testimonials: arIn("k260",
      "What clients say"),
    big: arIn("k261", "A client's words"), logos: arIn("k262",
      "Businesses we serve"),
    badges: arIn("k263", "Our promises"), stats: arIn("k264", "In numbers"),
      meters: arIn("k265", "Our standards"),
    timeline: arIn("k266", "Your first month"), steps: arIn("k267",
      "How it runs"),
    faq: arIn("k268", "Questions, answered"), services: arIn("k269",
      "Services"), team: arIn("k270", "The team"),
    blog: arIn("k271", "From the journal"), shop: arIn("k272", "Packs"),
      cases: arIn("k273", "Results"),
    places: arIn("k274", "Visit us"), gallery: arIn("k275", "Selected work"),
    countdown: arIn("k276", "Offer countdown"), before:
      arIn("k277", "See the difference") },
};
