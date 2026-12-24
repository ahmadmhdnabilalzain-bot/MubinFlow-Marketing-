# Example: tracking build, Neighbourhood cafe, Abu Dhabi, one branch

Verified: 2026-12-14. An invented business; figures are examples.

## The business

A cafe with a menu page, a table-booking link and a delivery-app link. Visits
are impulse and local; the question is which posts bring people through the
door.

## Decisions the numbers serve

1. Which Instagram post or QR code sends menu views.
2. How many people tap Book a table or Order.
3. Which day of the week to promote.

## Events

- `book_table`: click on the booking link; the booking system is third-party and
  cannot be tagged, so the click is the measure and the plan says so.
- `begin_order`: click on the delivery-app link; again a click only.
- `view_menu`: page view of the menu, not a key event.

## Choices and why

- Lookback 30 days: impulse food.
- Basic consent mode: the client prefers nothing sent before a choice.
- QR codes carry UTM source `qr`, medium `print`, campaign `menu-table`.
- Departure: delivery app cannot be tagged, so orders are counted in the app and
  matched weekly by the agent from the client's export.

## Settings read 2026-12-14

- Lookback: Google's attribution page gives 90 days as the default for
  key events other than first visit or first open, with 30 and 60
  days as the other choices; the choice also applies to session
  attribution [S19518]. This build uses 30 days.
- `waitForUpdate` 500: Google's consent guide shows 500 milliseconds
  as the wait that lets a slow banner call update before tags fire
  [S19520]. `updateOnReturn` is our own test, not a vendor setting
  [judgment]. Consent mode modes: [consent mode](../../gtm-consent-mode.md).

## Choosing

- Third-party booking or delivery link you cannot tag: measure the
  click, say so, the agent reconciles it weekly.
- Client wants nothing sent before a choice: basic mode, and accept
  fewer observed visits; do not mix with advanced pings.
- Print and QR traffic: fixed UTMs per placement
  ([UTM](../../utm-convention.md)).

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
      "begin_order",
      "book_table"
    ],
    "lookbackDays": 30,
    "internalFilter": {
      "state": "active",
      "testedInDebugView": true
    },
    "bigqueryLinked": true,
    "externalHosts": [],
    "crossDomains": []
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
    "mode": "basic",
    "waitForUpdate": 500,
    "updateOnReturn": true
  }
}
```

## Non-expert version

We measure taps on Book and Order, because the booking and delivery apps are not
ours. Real orders come from the delivery app report; we compare both once a
week.

Playbook: [GA4 and GTM build](../../playbooks/gtm-ga4-build.md).
