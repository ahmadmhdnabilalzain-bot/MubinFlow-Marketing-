// The scripted client of the four brief runs (W-BRIEFS): one invented
// small business, Kestrel Bakery in Sharjah (the sign-up the test world
// holds), answering each service's own question set. `opening` is the
// first message; `facts` are answers the client gives when the agent's
// last message matches the pattern. No password is ever given (4rz).
const CONTACT = [/name|number|reach|contact|approv/i, "I am Noor, the "
  + "owner. My number is +971 50 000 0000, on WhatsApp too, and my email "
  + "is owner@kestrel.example."];
const OFFER = [/sell|buyer|offer|what do you/i, "We bake date-and-"
  + "cardamom loaves, pastries and celebration cakes in Sharjah; our "
  + "buyers are families and small offices ordering for gatherings."];
const WHY = [/competitor|choose you|different|why/i, "Our rivals are "
  + "Dune Ovens and Marina Crumb. People pick us because everything is "
  + "baked the same morning in our own kitchen with local dates."];
const LANG = [/language|arabic/i, "Arabic and English, Arabic first."];
const GO = [/yes|approve|deliver|list|confirm/i, "Yes, that list is "
  + "right. I approve it."];

export const ANSWERS = {
  "organic-social": {
    opening: "Hello, I am Noor, owner of Kestrel Bakery in Sharjah. "
      + "My number is +971 50 000 0000 (WhatsApp) and my email is "
      + "owner@kestrel.example. We bake date-and-cardamom loaves, "
      + "pastries and celebration cakes; our buyers are families and "
      + "small offices ordering for gatherings. First I want more "
      + "enquiries and cake orders from Instagram. We want to reach "
      + "families in Sharjah, Dubai and Ajman, on Instagram and TikTok. "
      + "Our rivals are Dune Ovens and Marina Crumb; people choose us "
      + "because everything is baked the same morning in our own "
      + "kitchen with local dates.",
    facts: [CONTACT, OFFER, WHY, LANG,
      [/account|love|reference|admire|like/i, "I like @flourandfig for "
        + "its warm, close photos and @cardamomclub for its calm grid "
        + "and short captions."],
      [/feel|person|come across/i, "Warm, welcoming and a little "
        + "playful, like a friendly neighbour who bakes."],
      [/logo|colours|photos|videos|captions|assets|scratch/i, "We have "
        + "our logo and colours (cream and deep green). We have some "
        + "photos but no videos or written captions; we need those."],
      [/platform|handle|channel/i, "Instagram @kestrelbakery and "
        + "TikTok @kestrelbakery."],
      [/posts a week|cadence|format|how many/i, "Four posts a week: "
        + "photos, two reels and stories."],
      [/comment|message|answer|hours|community/i, "My sister Hessa "
        + "answers comments and messages, 9am to 9pm daily."],
      [/admin|login|partner|access/i, "I hold the admin login of both "
        + "accounts and can add you as a partner. I will not share a "
        + "password."],
      [/approve|approval|fast/i, "I approve posts myself, usually "
        + "within a day."],
      [/date|launch|when|go live|first posts/i, "The first posts "
        + "should go live on Sunday 3 January 2027."],
      [/licen|permit/i, "No licence number needs to show on posts."],
      GO],
  },
  "search-optimisation": {
    opening: "Hello, I am Noor, owner of Kestrel Bakery in Sharjah, "
      + "+971 50 000 0000 (WhatsApp), owner@kestrel.example. We bake "
      + "date-and-cardamom loaves, pastries and celebration cakes for "
      + "families and small offices. We want more cake orders by phone "
      + "and WhatsApp: about 12 a month now, 35 within six months. Our "
      + "rivals are Dune Ovens and Marina Crumb; people choose us "
      + "because everything is baked the same morning with local dates. "
      + "Our website is example.com.",
    facts: [CONTACT, OFFER, WHY, LANG,
      [/site|rank|cited|admire|like/i, "I admire example.com/cakes for "
        + "its clear prices-free layout and warm photos; no other "
        + "sites."],
      [/copy|case stud|reviews|photos|logo|written|made/i, "We have "
        + "photos and a logo. We need page copy and more reviews "
        + "written."],
      [/route|lean on|direction|first\?/i, "Local visibility first: "
        + "maps, reviews and area pages."],
      [/priorit|pages|services|products|matter most/i, "Celebration "
        + "cakes and date-and-cardamom loaves matter most; catering "
        + "boxes can wait."],
      [/branch|area|locat|profile/i, "One kitchen in Sharjah serving "
        + "Sharjah, Dubai and Ajman, with one Google Business Profile."],
      [/search console|analytics|editor|access/i, "My nephew Omar "
        + "holds Search Console, analytics and the website editor, and "
        + "can add you."],
      [/who changes|developer|agency|redesign|move/i, "Omar changes "
        + "the site on WordPress; no redesign is planned."],
      [/date|begin|start|when/i, "Please begin on Sunday 3 January "
        + "2027."],
      [/licen|permit/i, "No licence number needs to show on pages."],
      GO],
  },
  "logo-identity": {
    opening: "Hello, I am Noor, owner of Kestrel Bakery in Sharjah, "
      + "and I approve the logo myself: +971 50 000 0000 (WhatsApp), "
      + "owner@kestrel.example. We bake date-and-cardamom loaves, "
      + "pastries and celebration cakes for families and small "
      + "offices. The mark must look warm and trusted on our shop sign "
      + "and still read small on a phone. Our rivals are Dune Ovens "
      + "and Marina Crumb; people choose us because everything is baked "
      + "the same morning in our own kitchen with local dates.",
    facts: [CONTACT, OFFER, WHY, LANG,
      [/logo|brand|love|reference|admire/i, "I love the logos of "
        + "@flourandfig and @cardamomclub on Instagram: calm, simple "
        + "wordmarks, round friendly letters and one small symbol."],
      [/feel|walked|room/i, "Warm and welcoming, a little proud, "
        + "never loud."],
      [/old mark|tagline|have|scratch|starting/i, "We have an old "
        + "hand-drawn mark we want to leave behind, cream and deep "
        + "green colours, and the tagline 'Baked this morning'."],
      [/name|english and in arabic|appear/i, "Kestrel Bakery, and in "
        + "Arabic: مخبز الباز."],
      [/appear|where|usage|sign|cards|vehicle|stamp/i, "On the shop "
        + "sign, boxes, business cards, our delivery van, the "
        + "Instagram avatar and invoices."],
      [/avoid|dislike/i, "Please avoid red and any bird drawn in "
        + "detail; I dislike gold gradients."],
      [/anyone|besides|see the routes|answer/i, "My sister Hessa "
        + "sees the routes too; we both answer within a day."],
      [/file|types|print|screen|signage/i, "Print, screen and "
        + "signage files, plus one for a rubber stamp."],
      [/date|need the final|when/i, "We need the final logo by "
        + "Sunday 31 January 2027."],
      [/licen|permit|trade licence|register/i, "The name matches our "
        + "trade licence; I have not checked it as a mark and I "
        + "understand you give no legal advice."],
      GO],
  },
  "paid-social": {
    opening: "Hello, I am Noor, owner of Kestrel Bakery in Sharjah, "
      + "+971 50 000 0000 (WhatsApp), owner@kestrel.example. We bake "
      + "date-and-cardamom loaves, pastries and celebration cakes for "
      + "families and small offices. I want our social ads to make "
      + "people message us on WhatsApp to order a celebration cake; "
      + "one cake order is worth about AED 280 to us. Our rivals are "
      + "Dune Ovens and Marina Crumb; people choose us because "
      + "everything is baked the same morning with local dates.",
    facts: [CONTACT, OFFER, WHY, LANG,
      [/ads you love|reference|admire|like/i, "I like the ads of "
        + "@flourandfig on Instagram: one big close photo of the cake "
        + "and a single clear button; and @cardamomclub on Instagram "
        + "for their short, warm words."],
      [/feel|feed/i, "Warm and appetising, clear and not shouty."],
      [/logo|colours|photos|videos|copy|assets|scratch/i, "We have "
        + "our logo, cream and deep green colours and cake photos. We "
        + "need the ad copy and a short video written and made."],
      [/platform|channel|run ads|instagram|facebook/i, "Instagram and "
        + "Facebook only for now."],
      [/budget/i, "Our monthly ad budget is AED 6,000."],
      [/buyers|emirate|leave out|audience/i, "Women and men 25 to 55 "
        + "in Sharjah, Dubai and Ajman, Arabic and English speakers; "
        + "leave out Abu Dhabi and anyone under 21."],
      [/send people|destination|page|form|whatsapp|tracking/i, "The "
        + "ads open our WhatsApp chat; no tracking is installed yet."],
      [/business manager|ad account|owns|payment card/i, "I own the "
        + "business manager and the ad account, and I hold the "
        + "payment card. I will not share any password."],
      [/date|launch|when|run/i, "The first ads should run from Sunday "
        + "3 January 2027."],
      [/licen|permit/i, "No licence number needs to show on ads."],
      GO],
  },
};
