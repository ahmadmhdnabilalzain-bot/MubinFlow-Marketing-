const M = "a month", O = "once", Y = "a year";
export const enServices = {
  services: {
    title: "Services and prices", kicker: "Services",
    desc: "Marketing services for UAE businesses, from AED 800 to "
      + "AED 8,000 a month. Search, scheduling, ads, content, logo and "
      + "website, with the price on every row.",
    go: "Start with this", total: { h: "A worked total",
      p: "Weekly content, 4 pieces + Scheduling = AED 5,800 a month." },
    h1: "What we do, and what it costs.",
    lead: "Every price is in AED. Pick one service or "
      + "several; the prices add up.",
    groups: [
      { h: "Every month", rows: [
        { n: "SEO and GEO", pr: "1,500", per: M,
          p: "A monthly service. SEO, search engine optimisation, "
            + "raises your rank in Google and other search engines. "
            + "GEO, generative engine optimisation, gets you named "
            + "and cited in AI answers, such as chat assistants and "
            + "AI overviews." },
        { n: "Scheduling", pr: "800", per: M,
          p: "We post your content for you at the times UAE "
            + "audiences are most active.",
          l: ["Posting-only access: no deeper rights",
            "Works with content from us or from you"] },
        { n: "Paid ads management", pr: "3,000", per: M,
          p: "We build and run your campaigns, and reply to your "
            + "comments and messages every day.",
          l: ["Daily monitoring and a dashboard with comparisons",
            "Adjusted after three or four days of testing",
            "Comment and DM replies the moment they arrive",
            "Complaints, refunds and prices come to you, not a "
              + "reply",
            "Ad spend is separate: yours, paid to the platform"] } ] },
      { h: "Social media content", rows: [
        { n: "Weekly content, 4 pieces", pr: "5,000", per: M,
          p: "Each week: one static post, one carousel, one "
            + "motion-graphics reel and one cinematic reel.",
          l: ["Delivered as one download, ready for any scheduling "
            + "tool", "Posting needs Scheduling (AED 800 a month)"] },
        { n: "Weekly content, 6 pieces", pr: "8,000", per: M,
          p: "Each week: one static post, one carousel, two "
            + "motion-graphics reels and two cinematic reels.",
          l: ["Delivered as one download, ready for any scheduling "
            + "tool", "Posting needs Scheduling (AED 800 a month)"] } ] },
      { h: "Once, or once a year", rows: [
        { n: "Logo package", pr: "1,500", per: O,
          p: "Your logo, three business card drafts for three "
            + "names, an editable card template and a company stamp "
            + "in blue and black.",
          l: ["An extra card name is AED 10",
            "The stamp needs a copy of your trade licence",
            "Printing the cards and making the stamp are not "
              + "included"] },
        { n: "Website", pr: "2,000", per: O,
          p: "Built properly: every page written well, terms and "
            + "privacy pages, rounds with you, settings, security "
            + "and protected logins.",
          l: ["Hosting, if you want it: AED 500 a year"] },
        { n: "Hosting on Cloudflare", pr: "500", per: Y,
          p: "If you want us to host it. The domain name is your "
            + "own cost. A site that needs more than our standard "
            + "plan is quoted on its own." } ] },
      { h: "Outside talent", rows: [
        { n: "Creators, photographers, videographers", pr: "+20%",
          per: "on their price",
          p: "When a job needs a person, we pay them their price "
            + "and add 20%. That is the whole rule." } ] } ],
    notes: ["Ad spend is your own budget, paid to the platform. We ask "
        + "for the monthly figure and never spend above it.",
      "Email marketing and WhatsApp marketing are not offered."],
    note2: "Not sure which? Start, and the agents ask you straight "
      + "questions.", start: "Start now" },
};
