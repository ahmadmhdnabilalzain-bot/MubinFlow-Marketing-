# Playbook: tracking implementation

Verified: 2026-12-14 (Google limits re-read; S16107 to S16112)

**Trigger**: a `measurement-plan` arrives for a page or site, an ad
platform needs a new conversion, or a report shows events missing.
**Inputs**: `measurement-plan` (events, names, UTM rules),
`access-checklist` (tag manager, analytics, ad accounts),
`website-build` in progress; ask the ppc-specialist for the pixel
IDs.
**Output**: tracking section of the `website-build` and a
tracking test log inside the `qa-report`.

## Steps

1. **Read the plan.** List every event: name, trigger, parameters,
   which platform receives it. Done when each row has an owner and an
   exact name from the plan. Missing names go back to the
   marketing-analyst; never invent names.
2. **Create a workspace.** In the tag manager, one workspace per task
   with a descriptive name. Done when the workspace's change list is
   empty before you start.
3. **Build the consent gate first.** Set consent defaults before any
   tag loads, then the update on the banner choice. See
   [consent](../frameworks/consent-and-data-layer.md). Done when, with
   consent denied, preview shows ad tags blocked.
4. **Add the data layer.** The page pushes the event and its
   parameters; the container reads them. Initialise with
   `window.dataLayer = window.dataLayer || []`; assigning a new array
   later overwrites it. [S16]

```js
window.dataLayer = window.dataLayer || [];
dataLayer.push({ event: "generate_lead", form_id: "consult",
  lead_value: 650, currency: "AED" });
```

   Checked: ES2015 syntax. Push on the success response of the form,
   not on button click. Done when preview shows the push once.
5. **Base tags.** Google tag and analytics config on all pages; Conversion
   Linker if no Google tag is on every page. [S68] Done when page view
   fires once per page in preview.
6. **Event tags.** One analytics event per plan row; recommended
   names where they fit (`generate_lead`, `purchase`,
   `begin_checkout`). [S63] Event names up to 40 characters (a key
   event name over 40 is not reported as one), 25 parameters per
   event, parameter values up to 100 characters (page_location 1,000).
   [S58][S16107] Custom dimensions on a standard property: 50
   event-scoped, 25 user-scoped, 10 item-scoped, and 50 custom
   metrics (read 2026-12-14); register only the parameters a report
   needs. [S59][S16108] Set data retention to 14 months in Admin,
   since 2 months is the shorter option and age, gender and interest
   data stay 2 months regardless. [S16109] [judgment on the setting]
7. **Ad platform tags.** Each platform's page-view base and the lead
   or purchase event. For Meta pass an `eventID` for de-duplication
   when the server also sends the event. [S18] Standard events:
   `Lead`, `Purchase`, `InitiateCheckout`, `Contact`, `Schedule`.
   [S18] Done when each platform's own helper shows the event.
8. **Enhanced conversions and click IDs.** Our forms carry no
   `gclid`, `fbclid` or UTM field ([forms](forms-crm-whatsapp.md)); a
   lead is matched only through the page's tags. For enhanced conversions,
   hash with SHA-256 after trimming and lower-casing; phone in E.164.
   [S17]
9. **Server-side events.** Only where the plan asks or ad blockers
   and browser limits cost more than the setup. See
   [server-side and dedup](../frameworks/server-side-and-dedup.md).
10. **Test every event.** Procedure below. Done when the test log shows
    each event exactly once per action on mobile and desktop, in both
    languages.
11. **Publish a named version**, after the client releases it. Version
   name states what changed and the date. Done when you recorded the
   version number in the build.
12. **Watch** (our own site; a client gets these checks, 4rz). Compare event
    counts with the prior week after 24 hours
    and after 7 days; investigate any difference over 20%. [judgment]

## The test that closes the playbook

For each event:

1. Open the tag manager preview (Tag Assistant) on the staging or live
   URL; it shows whether each tag fired and what triggered or blocked
   it. [S61]
2. Perform the action once. Done when the event appears once in the
   summary and the tag's status is "fired" once.
3. Check the analytics debug view with `debug_mode` on for your
   session; it lists the last 60 seconds and 30 minutes of events and
   shows nothing when analytics consent is denied. [S65]
4. Check each ad platform's helper or test-events tool; for Meta use
   the test event code and remove it before production. [S20]
5. Repeat with consent denied: ad events must not fire.
6. Repeat after a page reload on the thank-you page: a conversion must
   not fire again. (See below.)
7. Record in the log: event, URL, device, consent state, result, tool,
   time, tester.

## Decision points

- **Event or thank-you page?** Prefer an event on the form's success
  response when the form is submitted by script, because the
  thank-you page can be reloaded, bookmarked or reached by search and
  counted twice [judgment]. Use the thank-you URL as a fallback or a
  second check when the platform needs a page and the page is reachable
  only after submission and fires once per session.
- **WhatsApp click as conversion?** A click is intent, not a lead.
  Send `click_whatsapp` as a secondary event, and count a lead only
  when the CRM receives a message; confirm with the marketing-analyst.
- **Phone call clicks**: send `click_to_call` for `tel:` taps; call
  tracking numbers need the ppc-specialist. Event names come from the
  event taxonomy of the [measurement](../../measurement/SKILL.md) pack
  (`generate_lead`, `click_to_call`, `click_whatsapp`,
  `booking_confirmed`); the plan's names win if they differ.

## Keeping campaign parameters

Browsers and platforms limit cookies: Safari deletes script-set
cookies after 7 days without interaction, and 24 hours when the visit
came with link decoration such as a click ID. [S73] So:

1. On the first page view, read `utm_*`, `gclid` and `fbclid` and store
   them in first-party storage.
2. Hand them to the page's tags with the form event.
3. Keep redirects from stripping parameters; the Google `gad_*`
   parameters must also survive redirects. [S69]
4. The enquiry e-mail carries none of them; say so in the hand-over.

## Failure modes

- Tag installed, never tested: the usual failure. Do not hand over
  without the log.
- Two containers on one page (a plugin plus manual code): events double.
  Search the page source for every container ID.
- Event fires on button click while validation fails: counts failed
  submissions.
- Consent banner loads after tags: ad tags fire before consent.
- Parameter names with different case in page and container.
- Test traffic counted: exclude internal IPs or use a test property.

## Effort

A landing page with analytics, one ad platform and a form: two to four
hours including the test. Each added platform: one hour. Server-side:
one day or more [judgment].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

- **Tag manager, or code in the page**: a tag manager for sites with
  marketing tags that change; code in the page for one or two tags on
  a site with developer control. Never both for the same event.
- **Client-side only, or add server-side**: add server-side events
  only where the plan asks or ad blockers lose a measured share of
  purchases; it adds hosting, consent handling and deduplication work.
- **Consent gate first**: defaults before any tag; test denied, then
  granted, then a page change.
- **Event names**: the plan's names, not each vendor's; map once in
  the data layer.
- **Test with a real order**: a preview-mode click is not proof.
- **Does not fit**: a site with no consent banner design yet; do the
  consent design first.
- **Trap**: a purchase event firing again on a reload of the thank-you
  page; deduplicate with the order id.
