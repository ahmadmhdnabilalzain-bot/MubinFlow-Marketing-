# Ad-to-page scent by channel

Verified: 2026-12-14. Google's Quality Score pages [S18121][S18122] and
Meta's click-to-WhatsApp help page [S18123] re-read that day; one line
corrected (Quality Score has three parts, not two).

Use when paid traffic lands on a page and bounces, when a campaign is
launching, or when several channels send people to one page. The general rule
is in [message match](../../frameworks/message-match-and-first-screen.md); this
file holds the per-channel rules.

Decision rule: each channel gets the page its visitor's moment calls for:
the same words the ad used, in the first screen, with the promised
action visible without scrolling.

Map: search from "Search"; social from "Paid social"; WhatsApp from
"Click to WhatsApp"; email and organic from "Other channels";
audit from "Scent audit"; choice from "Choosing".

## Search

1. One ad group, one theme, one page: the keyword words appear in the
   headline [S5535]. Landing page experience is one of three parts of
   Quality Score, with expected click-through rate and ad relevance, each
   rated above average, average or below average against other advertisers
   on the same search. Quality Score runs 1 to 10 at keyword level, is a
   diagnostic and not an input to the auction, and should not be
   optimised or averaged across keywords [S5534][S18121][S18122].
2. Split ad groups that mix intents; match the ad's language to the
   search terms [S5535].
3. High intent (a service plus place): the page leads with the offer,
   price or from-price, phone and form. Information seekers: lead with
   the answer and then the offer.
4. Arabic and English queries get their own pages or a language-matched
   page; do not send an Arabic query to an English page.
Depart: a brand search; send people to the home page or a booking page.
Trap: sending every ad to the home page.

## Paid social

1. The visitor was not looking; scent is a picture and a promise. The
   first screen repeats the ad's image, offer and words, and the same
   price and date.
2. Mobile first: most visitors come in an in-app browser; test there
   ([experiment QA](experiment-qa.md)).
3. One action, above the fold, no menu to wander off.
4. A short page, then proof, then the form; ask for little.
5. Match the audience: a page for a cold audience explains in one
   screen; for a retargeting audience skip the explanation.

## Click to WhatsApp

Ads that click to WhatsApp open a chat with the business instead of
a page [S5540]. The "page" is the first message and the greeting.
Meta's page lists the set-up: a WhatsApp Business app account or the
Business API, connected to the Facebook Page or the business portfolio;
creation steps differ by objective (traffic, engagement, leads, sales,
awareness) [S18123].
1. Write the prefilled message in the ad's words ("Hi, I saw the
   Deep Clean offer, villa size ___"). Test that it opens correctly in
   the app [judgment; not on the Meta page].
2. Reply time is the conversion rate: set a reply promise and an after-hours
   message ([chat
   attribution](../../frameworks/chat-attribution-and-answered-rate.md)).
3. Add a code to the message to tell the channel apart.
4. For web pages with a WhatsApp button, see [calls to
   action](../../frameworks/calls-to-action.md).

## Other channels

- Email: the page opens on the exact offer in the email; carry the
  promo; skip the sign-up wall for a clicker.
- Organic search: the page answers the query first, then sells; read
  [SEO split tests](../../frameworks/seo-split-tests.md).
- Influencer and creator link: a page with the creator's name or image
  and the code they gave; do not send to a generic home page.
- Out of home with a QR code: a mobile page that loads fast, in the
  language of the poster; one action.
- AI-referred visitors: [AI-referred
  visitors](../../playbooks/ai-referred-visitors.md).

## Scent audit

1. For each live ad, take the ad and the first screen; compare headline,
   image, offer, price, date and action.
2. Mark every difference. A difference in price or date is an error to
   fix today; in wording, a test.
3. Count ad groups per page; one page for more than three themes
   is a split.
4. Report the mismatch list and the fix in order of spend.
Done when each ad has a matched first screen or a ticket.

## Choosing

- Dedicated page per ad group: fits spend above AED 3,000 a month on
  the theme [judgment]; not a tiny budget.
- One page with a dynamic headline from the keyword: fits many
  keywords with one offer and a developer.
- Home page: fits brand terms only.
- Click to WhatsApp: fits services decided by a conversation; not a
  catalogue shopper.
Failure modes: stale offers on the page; different phone numbers per
channel without tracking. First check on bounce: does the first screen
say what the ad said?
