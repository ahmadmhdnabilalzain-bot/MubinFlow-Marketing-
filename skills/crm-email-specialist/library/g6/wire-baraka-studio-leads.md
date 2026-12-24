# Example: Baraka Studio, a lead from form to first reply

**Advice only: not a service we sell.**

Verified: 2026-12-13

Fictional client: Baraka Studio, a boutique fitness studio in the
UAE with two branches. Invented; no real firm is meant.

## Brief

Trial-class leads come from a website form and an Instagram ad form
into Zoho CRM (standard edition, 8 users). The owner wants a WhatsApp
first reply in 10 minutes and a branch owner assigned.

## Decisions and why

- **Connector: Zoho's native web form and the ad platform's native
  Zoho connection,** plus n8n self-hosted on the studio's own
  server for the WhatsApp step. Fits because the volume is under 200
  leads a month and the studio keeps the data; a hosted Zap would
  add a monthly fee for no need. The client's adviser confirms n8n's
  fair-code terms cover an internal business use [S6115].
- **API budget:** 52,000 credits a day on this edition (50,000 plus
  8 users times 250 = 52,000) [S6112]. The flow uses about four
  calls a lead, so under 1,000 a month; no risk.
- **Fields:** lead source picklist, UTM set, language, branch,
  consent source, date and wording; internal api names recorded
  ([Zoho](zoho-reference.md)).
- **Routing:** by branch field; fallback owner is the studio manager.
- **First touch:** a utility-style booking confirmation is not
  allowed to carry a promotion, so the first message is a
  marketing template with an opt-out button, sent only to people who
  ticked WhatsApp consent on the form ([template
  API](whatsapp-template-api.md)).
- **Why not a CDP:** one CRM and one number; identity work would add
  cost and no benefit ([identity](identity-and-cdp.md)).

## Four-case test

Normal lead: record, owner and template in 2 minutes. Duplicate (same phone):
updated, no second message. Missing phone: flagged; no email without email
consent. Opted out: record kept, nothing sent.

## Report at week one

Leads in 41, created 41, routed 41, first touch median 3 minutes,
errors 0 (invented figures for the worked example).

## Choosing

- This build suits low volume, one CRM and one number. For several
  brands or channels with the same people, read
  [identity](identity-and-cdp.md) first.
- If the studio had no server, a hosted automation plan would be
  chosen and the monthly cost stated.
- Over 200 leads a month: revisit the connector and credit use.

## Traps

- Assuming an API credit limit from memory: read it from the edition
  page at build.
- Sending the first message to the duplicate as well.
- A branch field left free text, so routing misses.
