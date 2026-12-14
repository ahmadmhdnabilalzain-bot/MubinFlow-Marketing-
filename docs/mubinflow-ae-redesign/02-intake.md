# 02 Intake: visitors, jobs, unknowns and assumptions

Written for the concept as it stands after LEDGER 4ie to 4io: MubinFlow
is an umbrella brand with one all-in-one product per UAE sector. Two
products are live, four are coming soon. This replaces the first version,
which assumed an HR base and a Marketing page with prices.

## The business in one line

A family of sector systems made by one company: "MubinFlow - <sector>".
Insurance Broker is a full system to be sold to UAE insurance brokers.
Marketing is the company's own AI marketing agency run on the platform;
it is not sold as software. Projects Management, Legal, F&B, Event Management, Facilities Management and Factories are
coming soon. Adding a sector is one data entry, not a redesign.

## Visitors and the job each comes to do

| Visitor | The job | What the page must give in the first screen |
|---|---|---|
| An insurance broker's owner or manager | Decide whether this is a system for their firm | The promise, a real screen of the product, one action: book a demo |
| A UAE business owner needing marketing | Get marketing done without hiring an agency | The Marketing product, what it covers, a way straight in |
| An owner in a coming-soon sector | Find their sector and ask to be told | Their sector named, "coming soon", a request that promises no date |
| Someone sent from the Marketing site | Ask a general question | The contact form, with Marketing selectable |
| A visitor reading Arabic | All of the above, naturally right to left | The same page, not a translation of a layout |

## Unknowns and assumptions (one each)

| Unknown | Assumption taken | Who can settle it |
|---|---|---|
| Final Marketing address | Placeholder `https://marketing.mubinflow.ae/`, one constant | Owner |
| Copywriter's final wording | The 4ik lines are used; all copy sits in `src/data/sector-copy.ts` so options swap in one file | Copywriter |
| Arabic for the defects liability period | `فترة مسؤولية العيوب`, to be checked against Gulf contract usage | Arabic editor |
| Whether Insurance Broker has Arabic screens | Not claimed; screens shown are English | Owner |
| Real product screens | Insurance Broker: the platform's own demo-data screen (banner says fictional data). Marketing: the app's own client home, from a made-up demo client | Owner, for any later swap |
| "Smartest agency in the UAE" | Declined: no evidence. Not used anywhere | Owner |
| Prices | None shown; the business charges no VAT and no price line appears | Owner |
| Search naming | "SEO and GEO", never "AI search" (4ip), with a plain explanation | Lead |

## Out of scope

Deploying, DNS, the live site, the platform repo, the sender's mail
settings, and any claim of compliance, certification or regulator
acceptance.
