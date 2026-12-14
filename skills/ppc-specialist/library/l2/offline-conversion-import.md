# Offline conversion import: files, fields and errors

Use when sales or qualified leads are known only in a CRM or sheet
and must reach Google Ads. The strategy and ladder are in [Google
lead signals](../../frameworks/google-lead-signals.md); this file is the
mechanics: set-up, columns, windows and error fixes.

Decision rule: capture the click ID with every lead, import each
stage as its own conversion action, upload at least daily, and mark
new actions secondary until they prove steady.

Map: set-up from "Set-up"; file from "The file"; windows from
"Windows and limits"; fixes from "Errors".

## Set-up

1. Auto-tagging on [S9120].
2. Code on all landing pages that captures the `gclid` URL parameter
   into a first-party cookie or hidden form field, stored with the
   lead record; the click ID is case sensitive [S9120]. Google's
   sample script keeps it for 90 days [S9120].
3. One conversion action per stage (qualified, booked, sold), source
   "import from clicks"; wait 4 to 6 hours after creating an action
   before the first upload [S9120].
4. Start each action as secondary for the first 2 to 3 weeks
   [S9122]; promote to primary when volume is steady.
5. Data source: Google's "Data Manager" connects Cloud Storage,
   Amazon S3, HTTP, SFTP and Sheets (90 days re-read each run), HubSpot
   and Salesforce (14 days first run, then changes), and warehouses
   (14 days each run) [S9120].
6. New advertisers are told to start with enhanced conversions for
   leads, which adds hashed user data to the click ID [S9120][S9122].

## The file

Each row needs a conversion time plus one identifier: click ID
(gclid, gbraid, wbraid) or user-provided data [S9121]. Add the exact
conversion action name, value and currency if bidding on value. Time
must carry a time zone; a missing or wrong zone is the usual error
[S9121]. A conversion cannot occur before the click [S9121].

Dedup: the key is click ID + conversion name + conversion time; a
repeat is dropped, so re-uploading history is safe and two different
conversions on one click need different times [S9121].

## Windows and limits

- Click ID uploads: up to 90 days after the click; with personal data
  for enhanced conversions: 63 days [S9121].
- Upload at least daily when Smart Bidding uses the data [S9121].
- Several accounts from one file: link them under one manager
  account [S9121].
- A click can still be "processing": re-upload after 12 hours [S9121].
- Reports by "conversion time" place the conversion on the day it
  happened, not the click day; compare to the results file, not the
  upload [S9121].

## Errors

| Message | Cause | Fix |
|---|---|---|
| Before click | zone or order | add 1 to 2 days, set zone [S9121] |
| Click still processing | too early | re-upload in 12 hours [S9121] |
| Unparsable time | no zone | add offset (+04:00 for the UAE) [judgment] |
| Duplicate | same key | none needed [S9121] |

UAE offset is +04:00 all year (no daylight saving).

## UAE notes

WhatsApp and phone leads have no click ID unless the page captures
it first: store the `gclid` before the WhatsApp redirect, and keep it
with the chat record in the CRM. Hashed phone numbers need E.164
format (+971...) [S9122]. See
[Google lead signals](../../frameworks/google-lead-signals.md) for consent.

## Choosing

- Click ID import: fits any lead site with a CRM; needs the page
  code and a stored ID.
- Enhanced conversions for leads: fits sites with an email or phone
  field and no stored ID; adds hashed data, SHA-256 [S9122].
- Calls import: fits phone-first services ([local and call
  assets](local-call-lead-assets.md)).
- CRM connector (HubSpot, Salesforce): fits a client already on
  one; does not fit a sheet-only client, who uses scheduled Sheets.
- Do nothing: fits a shop with online purchase events already tracked.

Failure modes: no click ID stored; imports weekly; a primary
action fed by a thin stage; a time zone left off.
