# Example: tracking repair, Daleel Home Care

Fictional client from the fixture list. Numbers are invented. This
shows a tracking playbook run on an inherited WordPress site.

## Situation

Daleel's inherited Google Ads account counts nothing for calls; the
site's long quote form is the only counted conversion. Leads mostly
arrive by phone and WhatsApp to one dispatcher. Goal: booked jobs at no
more than AED 45 each, so the page must measure calls and chats.

## Findings (baseline test, staging copy of live)

| Check | Result |
|-------|--------|
| Containers on page | Two GTM containers, one plugin tag |
| Quote form event | Fires on button click, 2x on reload of thanks |
| Phone link click | Not tracked |
| WhatsApp click | Not tracked |
| Click ID in form | No gclid field |
| Consent | No banner; analytics before choice |

Read each row as "check: result".

## Changes (all on staging, Tier 2, prepared for the operations-manager's
sign-off and the client's release)

1. Remove the plugin's tag and the second container; one container
   remains. Done when page source shows one container ID.
2. Data layer: on the server success of the quote form push
   `generate_lead` with `event_id`; remove the thank-you URL trigger.
3. Add a click trigger for links starting `tel:` sending `click_to_call`
   and for `wa.me` sending `click_whatsapp`.
4. Add hidden fields for gclid and UTMs, filled from first-party
   storage; send to the dispatcher's sheet; add the gclid so the
   ppc-specialist can import booked jobs later (offline import uses the
   click ID and needs auto-tagging). [S66]
5. Short form: name, mobile, service, area (four fields); the long form
   stays as an optional second step.
6. Consent banner in English and Arabic with equal buttons; analytics
   and ads wait.
7. Languages: as the client's order answer says (5bf): Arabic page
   added; Urdu and Hindi not ordered, so not added.

## Test log (staging, 2026-12-05)

| Action | Tag Assistant | GA4 debug | Ads helper |
|--------|---------------|-----------|------------|
| Submit quote | generate_lead x1 | x1 | conversion x1 |
| Reload thanks | none | none | none |
| Tap call | click_to_call x1 | x1 | secondary x1 |
| Tap WhatsApp | click_whatsapp x1 | x1 | secondary x1 |
| Consent denied | no ad tags | none | none |

Read each row as "action: result per tool".

## Decision

Proposal sent: the client releases out of hours 2026-12-06 after 22:00;
rollback by restoring the container version "daleel v3". The
ppc-specialist sets
call and chat as secondary conversions and the lead as primary; the
marketing-analyst compares counts after 7 days and the dispatcher's
sheet should agree within the tolerance in the measurement pack
(event taxonomy and data-quality checklist files).

## What a senior notices

- Emergency jobs: no challenge widget on the call path, only honeypot
  and rate limit.
- Capacity: a quick flag on the page lets Khalid stop the form when
  technicians are full (a single setting, listed in the hand-over).
- Call tracking numbers need a vendor and the ppc-specialist; not part
  of this change.

## Choosing

- **Copy this shape when** leads exist but events are doubled, missing
  or unconsented; fix the data before reading any trend.
- **Does not fit**: a site with no tags yet; use the tracking playbook
  from step 1.
