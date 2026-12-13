# Example: tracking build, Online shop selling abayas, Sharjah

Verified: 2026-12-13. An invented business; figures are examples.

## The business

A small ecommerce store with 60 products, cash on delivery and cards, WhatsApp
support. Average order AED 320. Ads run on Meta and Google.

## Decisions the numbers serve

1. Return on ad spend by channel after discounts.
2. Which product page leaks most.
3. Do repeat buyers return within 60 days.

## Events

- `purchase`: pushed on the order-confirmed page, with `transaction_id`,
  `value`, `currency` AED, `items`; cash-on-delivery orders get a `payment_type`
  parameter.
- `begin_checkout`: pushed on the checkout page; a funnel step, kept as a key
  event because the client optimises ads to it while purchases are few.
- `add_to_cart`, `view_item`: events, not key events.

## Choices and why

- Ecommerce object cleared before every push.
- Enhanced conversions: email hashed by the Google tag; one Primary conversion
  in Ads, the other Secondary.
- Attribution: paid and organic, data-driven, 30 days (impulse fashion).
- No server container yet; revisit when the monthly spend passes the point where
  10 percent recovery pays hosting.
- BigQuery daily export on; Dubai date used in queries.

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
      "purchase",
      "begin_checkout"
    ],
    "lookbackDays": 30,
    "internalFilter": {
      "state": "active",
      "testedInDebugView": true
    },
    "bigqueryLinked": true,
    "externalHosts": [
      "pay.example-shop.ae"
    ],
    "crossDomains": [
      "pay.example-shop.ae"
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
      "ecommerce": true,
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

We count paid orders once each. Cash-on-delivery orders are included when the
order is placed; returned orders are removed in the monthly report.

Playbook: [GA4 and GTM build](../../playbooks/gtm-ga4-build.md).
