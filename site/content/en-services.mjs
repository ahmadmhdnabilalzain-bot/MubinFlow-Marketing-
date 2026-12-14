const M = "a month", O = "once", Y = "a year";
export const enServices = {
  services: {
    title: "Services and prices", kicker: "Services",
    h1: "What we do, and what it costs.",
    lead: "Every price is in AED before VAT. Pick one service or "
      + "several; the prices add up.",
    groups: [
      { h: "Every month", rows: [
        { n: "Search and AI-answer visibility", pr: "1,500", per: M,
          p: "A monthly service that keeps working to raise your "
            + "rank, and gets you found in AI answers, not only in "
            + "Google." },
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
        { n: "Package 1", pr: "5,000", per: M,
          p: "Each week: one static post, one carousel, one "
            + "motion-graphics reel and one cinematic reel.",
          l: ["Delivered as one download, ready for any scheduling "
            + "tool", "We do not post unless you add Scheduling"] },
        { n: "Package 2", pr: "8,000", per: M,
          p: "Each week: one static post, one carousel, two "
            + "motion-graphics reels and two cinematic reels.",
          l: ["Delivered as one download, ready for any scheduling "
            + "tool", "We do not post unless you add Scheduling"] } ] },
      { h: "Once, or once a year", rows: [
        { n: "Logo package", pr: "1,500", per: O,
          p: "Your logo, three business card drafts for three "
            + "names, an editable card template and a company stamp "
            + "in blue and black.",
          l: ["An extra card name is AED 10 (+5% VAT)",
            "The stamp needs a copy of your trade licence",
            "Printing the cards and making the stamp are not "
              + "included"] },
        { n: "Website", pr: "2,000", per: O,
          p: "Built properly: every page written well, terms and "
            + "privacy pages, rounds with you, settings, security "
            + "and protected logins." },
        { n: "Hosting on Cloudflare", pr: "500", per: Y,
          p: "If you want us to host it. The domain name is your "
            + "own cost. A site that needs more than our standard "
            + "plan is quoted on its own." } ] },
      { h: "Outside talent", rows: [
        { n: "Creators, photographers, videographers", pr: "+20%",
          per: "on their price",
          p: "When a job needs a person, we pay them their price "
            + "and add 20%. That is the whole rule." } ] } ],
    notes: ["All prices are before VAT. 5% VAT is added.",
      "Ad spend is your own budget, paid to the platform. We ask "
        + "for the monthly figure and never spend above it.",
      "Email marketing and WhatsApp marketing are not offered."],
    note2: "Not sure which? Start, and the agents ask you straight "
      + "questions.", start: "Start now" },
};
