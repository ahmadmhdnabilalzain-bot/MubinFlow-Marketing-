# Example: tracking build, Home cleaning and AC servicing, Dubai

Verified: 2026-12-13. An invented business; figures are examples.

## The business

A service company taking requests by phone, WhatsApp and a quote form. Calls are
the main lead; most customers are on mobile and on Google Search ads.

## Decisions the numbers serve

1. Which keyword group brings calls that book.
2. What a booked job costs.
3. Which service area page performs.

## Events

- `generate_lead`: quote form success.
- `phone_call`: click on the tel: link, tracked as event; call tracking numbers
  are counted as a separate source ([tracking stack](../../tracking-stack.md)).
- Calls that start from the Google Search ad call asset are counted in Ads, not
  GA4.

## Choices and why

- Server container proposed and declined: spend too low.
- Consent mode advanced; update on return visit tested.
- Sector lookback 30 days.
- Weekly check: calls logged by the office against `phone_call` events.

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
      "phone_call"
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
    "mode": "advanced",
    "waitForUpdate": 500,
    "updateOnReturn": true
  }
}
```

## Non-expert version

We count quote forms and phone-link taps. Calls from an ad call button are in
the ads report. The office sheet of booked jobs is the final check.

Playbook: [GA4 and GTM build](../../playbooks/gtm-ga4-build.md).
