# Example: tracking build, B2B accounting firm, DIFC, 12 staff

Verified: 2026-12-14. An invented business; figures are examples.

## The business

A firm selling company set-up and audit support. A lead is a contact-form
enquiry or a booked call; the sale takes 3 to 8 weeks and closes by email and
phone.

## Decisions the numbers serve

1. Which campaign brings qualified enquiries, not any enquiry.
2. Which pages the won clients read.
3. Cost of a qualified lead.

## Events

- `generate_lead`: form success push.
- `qualified_lead`: sent later from the CRM as an offline event when the sales
  lead is accepted ([offline events](../../offline-events-to-ga4.md)).
- `book_call`: calendar tool thank-you, on another domain, so cross-domain is
  set.

## Choices and why

- Lookback 90 days; the sale cycle is long.
- User-ID not used: no login; reporting identity device based.
- Measurement Protocol for `qualified_lead` with the stored `client_id` and
  `session_id` from the form.
- Attribution reported two ways: GA4 data-driven and CRM first source.

## Settings read 2026-12-14

- Lookback: Google's attribution page gives 90 days as the default for
  key events other than first visit or first open, with 30 and 60
  days as the other choices; the choice also applies to session
  attribution [S19518]. This build uses 90 days.
- `waitForUpdate` 500: Google's consent guide shows 500 milliseconds
  as the wait that lets a slow banner call update before tags fire
  [S19520]. `updateOnReturn` is our own test, not a vendor setting
  [judgment]. Consent mode modes: [consent mode](../../gtm-consent-mode.md).
  "advanced" below assumes the client's lawyer accepted cookieless pings
  in writing; until then the plan says "basic".

## Choosing

- Long sale cycle: 90 days, and the CRM source beside GA4, since
  neither sees a 3 to 8 week cycle alone.
- Qualified lead from the CRM: Measurement Protocol with the stored
  client_id and session_id ([offline events](../../offline-events-to-ga4.md)).
- Booking tool on another domain: cross-domain set before launch; if
  it refuses the tag, measure to the click.

## Plan and checker

The check runs on your text (`scripts/check-tracking-plan.mjs`).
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
      "qualified_lead",
      "book_call"
    ],
    "lookbackDays": 90,
    "internalFilter": {
      "state": "active",
      "testedInDebugView": true
    },
    "bigqueryLinked": true,
    "externalHosts": [
      "calendar.example-firm.ae"
    ],
    "crossDomains": [
      "calendar.example-firm.ae"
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

A form enquiry is a lead; a lead the sales team accepts is a qualified lead. We
show both, because the second is the one that becomes revenue.

Playbook: [GA4 and GTM build](../../playbooks/gtm-ga4-build.md).
