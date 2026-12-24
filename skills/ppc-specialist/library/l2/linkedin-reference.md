# LinkedIn Campaign Manager: formats, forms, bidding, budgets

Use when you build B2B lead or awareness on LinkedIn beyond the steps
in [LinkedIn build](../../playbooks/linkedin.md). Account-based
targeting logic is in [audiences](../../frameworks/audiences.md).

Decision rule: spend on LinkedIn only where a lead is worth several
times the Meta or Google lead; pick the format by the asset you have,
then the bid by how much conversion data exists.

Map: formats from "Formats"; forms from "Lead Gen Forms"; bids from
"Objectives and bids"; budget from "Budget".

## Formats

Specs from LinkedIn's Ads Guide (about 15 months old on the day read;
verify in Campaign Manager) [S9134]:
- Single image: 1200 x 627 px, PNG or JPG, under 5 MB; needs headline,
  text and call to action.
- Video: MP4, under 500 MB, up to 30 minutes.
- Carousel: 2 to 10 cards, 1080 x 1080 recommended, JPG or PNG, up to
  10 MB each.
- Event: 4:1 image from the event page, intro text to 600 characters.
- Document: PDF, DOCX or PPTX, up to 100 MB and 300 pages.
- Thought leader ads: promote a verified employee's post, including
  from first, second or third-degree connections.
- Job ads: use an existing job post; intro text up to 150 characters.
Starting point: document ads plus a Lead Gen Form for a guide; single
image plus a form for a webinar. Depart: no document asset exists, so
use a single image. Trap: sending to a page that needs a login.

## Lead Gen Forms

Form limits [S9133]: headline up to 60 characters, details up to 160,
up to 12 profile fields (custom questions up to three, 100 characters
each, counting in the 12), privacy policy URL required, optional
privacy text to 2,000 characters; up to five disclosure checkboxes of
500 characters each [S9133]. Only account or campaign managers create
forms [unverified]. Forms cost nothing beyond the ad set [S9133].
Profile fields autofill from the member,
which lifts completion and the chance of a fake job title; check the
title field [judgment].

## Objectives and bids

Lead generation ad sets support single image, carousel, video, event,
document, message, conversation and newsletter formats (some depend
on the ad set type) with bidding by maximum delivery (automated), cost
cap, or manual bidding; changing the optimisation goal to clicks or
impressions leaves manual only [S9132]. With the Conversions API
connected, "qualified leads" becomes the recommended goal and the only
bid is maximum delivery [S9132].

Rule: start on maximum delivery with a form and 2 to 3 audiences of
at least a few tens of thousands of members [judgment]; add a cost cap
only after 30 or more leads; send qualified-lead data back through the
Conversions API when the client can ([offline import
logic](offline-conversion-import.md) applies; same CRM stage rule).

## Budget

LinkedIn's budget page: minimum daily budget USD 10 for any format
(USD 30 with Dynamic Group Budget); minimum lifetime for a new
campaign USD 100 [S9135]. Default budget suggestions exist for USD
and EUR only [S9135], so none is shown for AED; confirm the minimum
in the account. Daily budget is an average; lifetime
spreads over the dates [S9135]. Dynamic group budget moves spend
inside a group [S9135].

Rule: B2B cost per lead on LinkedIn is several times Meta's; budget
for the number of leads the sales team can work, not for reach.
Starting point: a month of 20 to 30 leads' worth of budget
[judgment].

## UAE points

LinkedIn reach in the UAE is in the [UAE angle](../../uae.md). Target
by job function and seniority, company size and industry; use
"UAE" or emirates and exclude interest-only location. The language is
the client's choice on the order (5bf); English suits most B2B
audiences [judgment].

## Choosing

- Document ad plus form: fits a guide, report or checklist.
- Single image plus form: fits an event or offer.
- Conversation or message ads: fit warm lists; do not fit cold B2B at
  scale.
- Thought leader ads: fit a founder with a following; not a brand
  with none.
- Maximum delivery: fits a new campaign; cost cap fits one with
  lead history.

Failure modes: wide audience with a small budget; no CRM link, so
leads are never qualified; a form asking twelve things.
