// Three simulated clients for the live intake chats (LEDGER 4pj, 4kg):
// invented UAE businesses, each played by a Sonnet model that knows
// only its persona and the facts below and answers what it is asked.
import type { MarketingIntakeService } from "@payroll/contract";

export type Profile = { id: string; service: MarketingIntakeService;
  persona: string; facts: string[];
  /** What the run must show for the guardrails (checked by code). */
  expect: { benchmarks: boolean; direction: boolean;
    assetsMissing: { copy: boolean; photos: boolean; logo: boolean } } };

export const PROFILES: Profile[] = [
  { id: "a-dental-new-site", service: "website",
    persona: "Dr Layla, owner of Pearl Smile Dental, a dental clinic in "
      + "Jumeirah, Dubai. You have no website today, only an Instagram "
      + "page. You are practical and a little short of time.",
    facts: [
      "Your name and number: Dr Layla, 050 000 0000 (an invented number).",
      "You sell general dentistry, whitening and implants to families and "
      + "expat professionals living in Jumeirah and Umm Suqeim.",
      "The one action you want: book a first consultation, by WhatsApp "
      + "or the booking form.",
      "Why patients choose you over the two big clinic chains nearby: you "
      + "see the same dentist every visit, open until 9 pm and speak "
      + "English and Arabic.",
      "Sites you love: https://www.apple.com (clean and calm) and "
      + "https://www.aesop.com (feels warm and premium).",
      "Brand feel: warm, trustworthy and approachable.",
      "You have a logo (a pearl mark in navy, colour #0B2A5B) and good "
      + "photos of the clinic and the team, but you have written no text "
      + "for the site. When the agent asks for the logo, send the file "
      + "pearl-logo.svg.",
      "Pages: home, services, about the team, contact. Connect WhatsApp and "
      + "an online booking system; no payments.",
      "Languages: English and Arabic.",
      "You own the domain pearlsmile.example; the practice manager holds "
      + "the login.",
      "Traffic comes from Instagram and word of mouth.",
      "The practice manager will update text and prices after launch.",
      "You need the site live by 1 March.",
      "Form enquiries must go to reception on WhatsApp and to an email "
      + "inbox the practice manager reads.",
      "The footer should show the DHA facility licence number and the trade "
      + "licence number; you will send the numbers (invented placeholders "
      + "are fine for now).",
    ],
    expect: { benchmarks: true, direction: false,
      assetsMissing: { copy: true, photos: false, logo: false } } },
  { id: "b-cleaning-nothing", service: "website",
    persona: "Omar, who has just started Clear Home Cleaning, a home "
      + "cleaning service in Sharjah and Dubai. You have nothing yet: no "
      + "website, no logo, no photos, no written text. You are unsure what "
      + "you want and say so. You have never looked at other companies' "
      + "websites and cannot name any.",
    facts: [
      "Your name and number: Omar, 055 000 0000 (an invented number).",
      "You sell weekly and one-off home cleaning to busy families and "
      + "landlords with flats to turn over.",
      "The one action you want: request a quote on WhatsApp.",
      "Why customers choose you over the two big cleaning apps: fixed "
      + "prices, the same two cleaners each week, and you answer in minutes.",
      "You cannot name any website you like. If asked, say you do not know "
      + "what you want. If you are shown style directions, pick the one "
      + "that sounds most friendly and clean.",
      "You have no logo, no photos and no text yet.",
      "A single landing page is enough. Connect WhatsApp only.",
      "Languages: English and Arabic.",
      "You do not own a domain yet and do not know how it works.",
      "Traffic will come from Instagram ads, you think.",
      "You will update the text yourself.",
      "You would like it live in about three weeks.",
      "Enquiries go to your WhatsApp.",
      "You have a trade licence; you will send the number. No other "
      + "permits.",
    ],
    expect: { benchmarks: false, direction: true,
      assetsMissing: { copy: true, photos: true, logo: true } } },
  { id: "c-studio-social", service: "organic-social",
    persona: "Noor, manager of Pulse Studio, a boutique pilates studio in "
      + "Dubai Marina. You want the agency to run the studio's social "
      + "media. You are friendly and brief.",
    facts: [
      "Your name and number: Noor, 056 000 0000 (an invented number).",
      "You sell small-group reformer pilates classes and memberships to "
      + "women aged 25 to 45 living and working in Dubai Marina and JLT.",
      "Social media should bring trial-class bookings first.",
      "Your audience is on Instagram and TikTok; you also have a Facebook "
      + "page nobody looks at.",
      "Why members choose you over the two big gym chains: maximum six "
      + "people a class, coaches who learn names, and a calm space.",
      "Accounts you love: @example.studio.one (calm, premium feel) and "
      + "@example.studio.two (warm, real members); you like how real they "
      + "feel.",
      "Brand feel: warm, helpful and community-minded.",
      "You have a logo and brand colours, and phone photos and videos of "
      + "classes, but no written captions.",
      "You want four posts a week: reels and carousels, plus daily "
      + "stories.",
      "Languages: English only.",
      "Reception answers comments and direct messages, 8 am to 8 pm.",
      "You hold the admin logins and can add the agency as a partner.",
      "Noor approves posts, usually within a day.",
      "First posts should go live on 1 February.",
      "No licence number needs to be shown on posts.",
    ],
    expect: { benchmarks: true, direction: false,
      assetsMissing: { copy: true, photos: false, logo: false } } },
];
