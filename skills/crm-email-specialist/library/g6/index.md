# G6 index: email build, deliverability and CRM platforms

Verified: 2026-12-13

Twenty-one topic files, two playbooks, two worked examples and one
script. Each topic file holds what the best practitioner knows, each
method as rule, start, depart and trap, a "Choosing" part, and a
quality gate. Sources are S6100 to S6122 in the [sources](../../sources.md).
Script: `scripts/email-check.mjs` (structure of a built email and the
one-click headers of a saved message).

## Email build

- [Client rendering](email-client-rendering.md): read before choosing
  a layout; support table by client, run from the caniemail data.
- [MJML build](mjml-build.md): read to build a template family.
- [RTL email](rtl-email-build.md): read for any Arabic email; has the
  MJML direction trap found by running it.
- [Accessible email](accessible-email.md): read for contrast, alt
  text, reading order, dark mode.

## Deliverability

- [Bulk-sender thresholds](bulk-sender-thresholds.md): read for
  Gmail, Yahoo and Outlook lines with sources.
- [Inbox placement tests](inbox-placement-tests.md): read for seed
  tests and their limits.
- [Spam-filter model](spam-filter-model.md): read to diagnose spam
  placement layer by layer.
- [ESP and IP choice](esp-and-ip-choice.md): read for shared or
  dedicated IP and warm-up.
- [Sending-service reference](esp-reference.md): read for the twelve
  fields to read in each platform.

## Send craft and measurement

- [Send-time method](send-time-method.md): read to decide a send slot.
- [Transactional and newsletter](transactional-and-newsletter.md):
  read when one domain sends both.
- [Email attribution](email-attribution.md): read before reporting
  email revenue.
- [Flow holdouts](flow-holdouts.md): read to measure a flow's lift.

## CRM and channel references

- [HubSpot](hubspot-reference.md), [Zoho CRM](zoho-reference.md),
  [Salesforce](salesforce-reference.md): read to spec or audit an
  account; objects, limits, build rules.
- [WhatsApp template API](whatsapp-template-api.md): read to write,
  review or send a template.
- [Identity and CDP](identity-and-cdp.md): read when systems disagree
  about who a person is.
- [Pipeline reporting](pipeline-reporting.md): read for B2B stage
  conversion and forecast.
- [Push and RCS](push-and-rcs.md): read when a client asks for push
  or RCS.

## Playbooks

- [Integrations](integrations.md): Zapier, Make, n8n and webhooks.
- [Build and test an email](build-and-test-an-email.md): brief to
  hand-in.
- [Wire a CRM flow](wire-a-crm-flow.md): form to CRM to first reply.

## Worked examples (fictional clients)

- [Najd Dates](build-najd-dates-eid-email.md): bilingual Eid email.
- [Baraka Studio](wire-baraka-studio-leads.md): lead to first reply.
