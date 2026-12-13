# Example: tracking build, Dental clinic, Dubai, two rooms

Verified: 2026-12-13. An invented business; figures are examples.

## The business

A dental clinic that takes bookings by form and WhatsApp chat. A patient books a
first visit worth about AED 400; most come from search and Instagram.

## Decisions the numbers serve

1. Which channel brings booked first visits.
2. Which service page loses people before the form.
3. Cost of one booked first visit.

## Events

- `generate_lead`: form success page push, once per session, no health detail
  sent.
- `book_appointment`: booking tool thank-you, with `value` 400 and `currency`
  AED.
- `click_to_chat`: WhatsApp link click, tracked as an event, not a key event,
  because a chat is not yet a booking.

## Choices and why

- Consent mode: advanced, asked at intake; client adviser accepted pings.
- Google signals off: the notice does not name it; health pages make
  demographics unwise [judgment].
- No server container: ad spend too small to pay for hosting (decision rule).
- Parameters never carry symptoms, treatment names tied to a person, or any
  health detail; send `service_category` only (compliance pack for the rule).

## Plan and checker

Run `node skills/measurement/scripts/check-tracking-plan.mjs plan.json`.
Expected: `PASS: no flags`.

```json
{
  "ga4": {
    "timeZone": "(GMT+04:00) Dubai",
    "currency": "AED",
    "retentionMonths": 14,
    "googleSignals": false,
    "reportingIdentity": "device",
    "hasUserId": false,
    "keyEvents": [
      "generate_lead",
      "book_appointment"
    ],
    "lookbackDays": 90,
    "internalFilter": {
      "state": "active",
      "testedInDebugView": true
    },
    "bigqueryLinked": true,
    "externalHosts": [
      "book.example-clinic.ae"
    ],
    "crossDomains": [
      "book.example-clinic.ae"
    ]
  },
  "gtm": {
    "web": {
      "googleTagCount": 1,
      "hardCodedGtag": false,
      "ownedByClient": true,
      "admins": 2,
      "environments": [
        "qa"
      ],
      "consentInitTrigger": true,
      "ecommerce": false,
      "ecommerceCleared": true,
      "customHtmlTags": 0,
      "nonGoogleTags": {
        "total": 2,
        "withCheck": 2
      }
    },
    "server": {
      "planned": false
    }
  },
  "consent": {
    "mode": "advanced",
    "waitForUpdate": 500,
    "updateOnReturn": true
  }
}
```

## Non-expert version

We count a booked first visit, not every click. The report shows where bookings
come from. Visitors who say no to cookies are not counted, so true bookings are
a little higher than shown.

Playbook: [GA4 and GTM build](../../playbooks/gtm-ga4-build.md).
