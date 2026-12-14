# Local, call and lead-form assets

Use when the goal is a visit, a phone call or a form from a Search or
Performance Max ad. Lead quality bidding is in [Google lead
signals](../../frameworks/google-lead-signals.md); WhatsApp is in [WhatsApp
lead forms](../../playbooks/whatsapp-lead-forms.md).

Decision rule: pick the asset by where the customer completes the
action; then check the measurement for that action before spending.

Map: call from "Call assets"; location from "Location assets"; forms
from "Lead form assets".

## Call assets

1. A call asset adds a number or call button; pair it with location
   assets when stores should send callers to one central line
   [S9107].
2. Call reporting needs a call asset or a location asset with a
   verified number, and call reporting switched on in account
   settings [S9111]. New calls then count under "Calls from ads"
   in the Conversions column [S9111].
3. Call recording and AI quality scoring were limited to calls where
   both parties are in the US or Canada [S9111]. For a UAE number the
   system falls back to call duration, so set a duration that means
   a real enquiry (starting point 60 seconds [judgment]).
4. Trap: counting every call as a conversion, so Smart Bidding buys
   wrong numbers and short calls. Set the minimum duration, or import
   calls that became a sale ([offline import](offline-conversion-import.md)).

## Location assets

Show address, call button and a link to the business details page
(hours, photos, directions) [S9107]. They need a linked Business
Profile. Starting point: link the profile for each branch and check
the hours before a holiday. Depart: a service-area business with no
shopfront hides the address in the profile. Trap: a profile with
wrong Friday hours.

## Lead form assets

- Requirements: good policy history, an eligible vertical (sensitive
  verticals are not), and a privacy policy link shown at the form end
  [S9109][S9110].
- Where a form is attached to Video or Display, or a headline opens
  the form directly, the policy page asks for more than USD 50,000
  total account spend; an older help page said USD 1,000 per account;
  read the live policy page the day you plan [S9109][S9110]. The
  figures are in USD; the AED equivalent was not shown.
- Alcohol, gambling and healthcare and medicines ads are not allowed
  on lead forms; affiliates and lead aggregators are refused [S9110].
  A UAE clinic cannot use this route; see
  [regulated ads routing](../../frameworks/regulated-ads-routing.md).
- Delivery: CSV (the last 30 days only; Google stores leads for 60
  days), email per lead, API, webhook or Zapier [S9109]. For a
  client with no CRM start with email plus a daily sheet check;
  waiting a week to download is how leads are lost.
- Search and Performance Max allow one form per campaign [S9109].
- Spam: add a verification step if offered (one-time code) [S9109];
  see [spam leads](../../playbooks/spam-leads-fake-forms.md).

## Choosing

- Call asset: fits plumbers, clinics (approved), movers; not a
  business with no one to answer.
- Location asset: fits a shop, branch or restaurant with a verified
  profile; not an online-only brand.
- Lead form asset: fits a low-risk offer where speed matters, such as
  a quote; does not fit a regulated sector or an offer needing a
  long qualifying chat, where a call or WhatsApp does better.
- Landing-page form: fits when pages, language and tracking are ready
  and you need full enhanced conversion data ([lead
  signals](../../frameworks/google-lead-signals.md)).

Failure modes: leads aged out of Google's 60-day store; calls
counted at 1 second; a form that lands in an inbox nobody reads.
