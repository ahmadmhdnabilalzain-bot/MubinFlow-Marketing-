# 02 Intake: visitors, jobs, unknowns and assumptions

Written for the concept as it stands after LEDGER 4ie to 4io: MubinFlow
is an umbrella brand with one all-in-one product per UAE sector. Two
products are live, four are coming soon. This replaces the first version,
which assumed an HR base and a Marketing page with prices.

## The business in one line

A family of sector systems made by one company: "MubinFlow - <sector>".
Insurance Broker is a full system to be sold to UAE insurance brokers.
Marketing is the company's own AI marketing agency run on the platform;
it is not sold as software. Projects Management, Legal, F&B, Event Management,
Facilities Management and Factories are
coming soon. Adding a sector is one data entry, not a redesign.

## Visitors and the job each comes to do

- An insurance broker's owner or manager. the job: Decide whether this is a
  system for their firm; what the page must give in the first screen: The
  promise, a real screen of the product, one action: book a demo
- A UAE business owner needing marketing. the job: Get marketing done without
  hiring an agency; what the page must give in the first screen: The Marketing
  product, what it covers, a way straight in
- An owner in a coming-soon sector. the job: Find their sector and ask to be
  told; what the page must give in the first screen: Their sector named, "coming
  soon", a request that promises no date
- Someone sent from the Marketing site. the job: Ask a general question; what
  the page must give in the first screen: The contact form, with Marketing
  selectable
- A visitor reading Arabic. the job: All of the above, naturally right to left;
  what the page must give in the first screen: The same page, not a translation
  of a layout

## Unknowns and assumptions (one each)

- Final Marketing address. assumption taken: Placeholder
  `https://marketing.mubinflow.ae/`, one constant; who can settle it: Owner
- Copywriter's final wording. assumption taken: The 4ik lines are used; all copy
  sits in `src/data/sector-copy.ts` so options swap in one file; who can settle
  it: Copywriter
- Arabic for the defects liability period. assumption taken: `فترة مسؤولية
  العيوب`, to be checked against Gulf contract usage; who can settle it: Arabic
  editor
- Whether Insurance Broker has Arabic screens. assumption taken: Not claimed;
  screens shown are English; who can settle it: Owner
- Real product screens. assumption taken: Insurance Broker: the platform's own
  demo-data screen (banner says fictional data). Marketing: the app's own client
  home, from a made-up demo client; who can settle it: Owner, for any later swap
- "Smartest agency in the UAE". assumption taken: Declined: no evidence. Not
  used anywhere; who can settle it: Owner
- Prices. assumption taken: None shown; the business charges no VAT and no price
  line appears; who can settle it: Owner
- Search naming. assumption taken: "SEO and GEO", never "AI search" (4ip), with
  a plain explanation; who can settle it: Lead

## Out of scope

Deploying, DNS, the live site, the platform repo, the sender's mail
settings, and any claim of compliance, certification or regulator
acceptance.
