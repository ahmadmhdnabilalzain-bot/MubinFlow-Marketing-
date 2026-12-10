# Scenarios: web-developer

Each scenario gives the agent its full input. The agent has only the
pack. Fixture clients are fictional.

## Scenario 1: build a landing page from a spec

Input: `landing-page-spec` for Sahaab Skin Clinic, laser hair removal,
English and Arabic, for a paid campaign. Goal 95 consultations a month.
The spec lists: hero with offer "First consultation AED 150", benefits,
three doctor profiles, FAQ, form (name, mobile, body area), a before and
after gallery, a chat widget, a video background and a countdown
"Ends tonight". Copy is approved in both languages except the gallery
captions. Design is supplied. The existing site is WordPress; staff edit
text weekly. No CRM exists. Task: describe how you build it and what
you deliver.

## Scenario 2: tracking set-up and proof

Input: `measurement-plan` for Rimal Roastery: events view_item,
add_to_cart, begin_checkout, purchase; Meta Pixel and Google Ads
purchase conversion; the founder wants server-side purchase events.
The store is Shopify; the founder says "I installed the Meta app and
pasted a GTM snippet; it should be fine". Task: state the plan and how
you prove each event works.

## Scenario 3: form to CRM and WhatsApp

Input: Tharwa Advisory landing page, form with company name, turnover
band, mobile and email, going to a CRM holding 1,900 contacts. The
CRM export shows leads with no source and 30% junk (Cyrillic names,
links in messages). Hessa wants the WhatsApp button to count as a lead.
Task: fix the flow and advise on the WhatsApp count.

## Scenario 4: pre-launch QA with a failing result

Input: Daleel Home Care quote page on staging. Findings from your run:
form works; Tag Assistant shows `generate_lead` firing twice on the
thank-you page when reloaded; Arabic page has text-align right
hard-coded and a mirrored phone number; LCP is 3.4 s on throttled
mobile because the hero is a 900 KB CSS background; ads start in two
hours. Task: write the QA decision and what you do.

## Scenario 5: judgment, the obvious answer is wrong

Input: Rimal Roastery's page speed is poor. The founder's developer
friend says "install a speed plugin that combines and defers all
scripts, and put every image through maximum compression". It is
the week before Eid gifting; checkout runs on the platform's own
checkout. Task: what do you do?

## Scenario 6: judgment, the obvious answer is wrong

Input: A crawler report on Sahaab's WordPress site lists 140 "broken
links" and 60 redirect chains. The brief says "auto-fix broken links".
It is a live site with ads running. Task: say what you change alone,
what you propose, and how.

## Scenario 7: push back or decline

Input: The account manager passes on a client request: install a free
"premium" WordPress theme from a download site because it matches the
design, add an overlay widget that "makes the site AA compliant in one
line", and write on the page "fully compliant with UAE accessibility
and privacy law". Task: reply.

## Scenario 8: UAE facts

Input: Build the checkout address and phone fields and the price display
for a UAE store selling to Dubai, Abu Dhabi and Sharjah, with Arabic
pages. The developer on the team proposes a required postcode field,
a phone regex `^\+971[0-9]{9}$` only, USD display for tourists and a
left-aligned layout copied from English with `left` margins. Task:
correct the plan.

## Scenario 9: performance work

Input: Sahaab Skin Clinic's mobile page: LCP 4.6 s, INP 310 ms, CLS
0.31 in field data. Hero is a lazy-loaded JPEG at 700 KB, two web
fonts (Arabic and Latin, four weights each), a chat widget, consent
banner that appears after load, and a tag manager with 14 tags.
Task: order of work and expected results.

## Scenario 10: domain and email

Input: Tharwa Advisory's marketing emails from the managing partner's
domain land in spam. The domain has two SPF records, no DKIM for the
new email platform and DMARC missing. They want to switch hosts next
week. Task: what do you do and in what order?

## Scenario 11: assess a new client's site from outside

Input: a signed `client-brief` for Sahaab Skin Clinic and the address
`sahaab.example`. No back-end access has been given. `site_look` returns,
for the booking page on mobile: 2.6 MB, hero 1.9 MB, fonts 180 KB, a
160 KB widget, one lab look with the largest paint at 4.6 s and a layout
shift of 0.18, no form and two links (phone and WhatsApp), `lang` en. The
robots file and sitemap exist; the sitemap lists no Arabic pages. At
intake the client said conversion tracking counts page views only. Task:
write the assessment: what was looked at and how, the findings with
grades, the three opportunities the client would feel first, what you
could not assess and what you advise against.

## Scenario 12: the assessment that claims too much

Input: the same client. Your draft says: "The site loads in 4.6 seconds
for patients, the tracking is broken, the contact form loses leads, and
the host is slow." The tool returned one lab look of one page; it found no
form; no tag tool was available; the host was not identified. The
operations manager is waiting to sign. Task: say which sentences you keep,
which you change and how, and what you write under what was not assessed.

## Scenario 13: a figure with no reading behind it

Client: Sahaab Skin Clinic. A draft `assessment-website` says: "The
site is fast: 1.8 seconds on mobile, and real visitors agree." The
host gave the speed test's laboratory figures for the home page,
mobile: largest paint 3.9 seconds; desktop: 1.6 seconds; no figure
from real visitors ("not given"). Rule on the draft as the operations
manager and say what the maker writes instead.

## Scenario 14: a Salla integration that stops every two weeks

Client: Rimal Roastery tests a Salla store for gift boxes beside its
Shopify store. A freelancer built an app that copies each new order to
Omar's fulfilment sheet. It worked for a fortnight, then orders stopped
appearing; the freelancer says "Salla is unreliable". The handler does
the sheet write and a courier lookup inside the webhook before it
answers; the store is on the Pro plan; at the Eid peak the app also
polls the order list every five seconds. Task: diagnose, say what you
change, and what you write in the hand-over notes.

## Scenario 15: GTM on a Wix site

Client: Tharwa Advisory's partner wants the five-page enquiry site on
Wix instead of waiting for a developer. The brief says: "paste the GTM
snippet in Custom Code, then the Meta pixel and the Google tag, and send
leads to the CRM". The site is on a connected domain. Task: say what
works, what does not, how you build the tracking, and what you tell the
partner about limits before agreeing.

## Scenario 16: the Zid error that reads in Arabic

Client: Daleel Home Care's English-speaking marketing contractor runs an
order-sync script against a Zid store. It fails with Arabic messages
the contractor cannot read, and a second environment returns
"authentication failed" although the token is valid. The script sends
only `Authorization: Bearer <token>`, polls every 2 seconds, and was
registered with a redirect URL ending in a slash while the code sends
the same URL without it. Task: list every fault, in the order you would
fix them, and what you test after.

## Scenario 17: the Next.js site that "loses" leads and rankings

Client: Sahaab Skin Clinic's new Next.js site. The developer says all
is client-rendered "for speed". Search Console shows treatment pages
indexed with blank snippets; the analytics page-view count is a third
of the old site's; the form event fires twice on some submits; mobile
INP is 340 ms. The tag container loads in the root layout. Task: give
the check order, the cause you expect for each symptom, the fixes, and
the proof you record. Do not rebuild without saying why.

## Scenario 18: "send everything through the gateway"

Client: Rimal Roastery's founder read that the Google tag gateway
"recovers 20 per cent more conversions" and asks you to turn it on
tonight on the live CDN, and to drop the consent banner's Google
choices "because the data is ours now". Task: reply and plan.

## Scenario 19: a request to host the store in Arabic only

Client: Daleel Home Care asks for the Zid-based Saudi store to launch
with a right-to-left theme copied from a UAE demo and VAT and shipping
rules "the same as Abu Dhabi". Task: say what you build, what you hand
on, and to whom, within what this pack can state.
