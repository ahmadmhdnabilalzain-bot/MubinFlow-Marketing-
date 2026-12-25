# Playbook: wire a lead from form to CRM to first message

**Advice only: not a service we sell.**

Verified: 2026-12-13

For a client who needs a form, a CRM, an owner and a first reply to
connect without gaps. Uses the platform references and the
[integrations playbook](integrations.md).

## When to use, and when not

Use to connect a web form, an ad lead form or WhatsApp click to a CRM
record and a first touch. Not for migration
([migration](../../playbooks/platform-migration.md)).

## Inputs

The client's CRM and its tier, the form and its fields, the consent
wording, the sales owner list, the first-touch minutes from the
[SLA](../../frameworks/sales-marketing-sla.md).

## Steps

1. **List the fields** and map each to a CRM property by internal
   name ([HubSpot](hubspot-reference.md), [Zoho](zoho-reference.md),
   [Salesforce](salesforce-reference.md)). Add source, UTM set,
   language, consent source, date, wording.
2. **Choose the connector** by the Choosing part of the
   integrations file. Record why.
3. **Build the entry** with a secret URL or the native form, a
   duplicate rule on email and phone, and an event id.
4. **Set routing:** owner by region, language or product; a fallback
   owner; a rule for out-of-hours.
5. **First touch:** one email or WhatsApp template, inside the
   consent and the service-window rules ([template
   API](whatsapp-template-api.md)).
6. **Add the error path:** stored payload, alert to a named person,
   daily count of received against created.
7. **Test the four cases:** a normal lead, a duplicate, a missing
   field, an opted-out person.
8. **Switch on** only through the pack's go-live checklist
   ([flow go-live](../../checklists/flow-go-live.md)); document the stop.
9. **Report at week one:** leads in, created, routed, first-touch
   minutes, errors.

## Quality gate

Every field mapped; duplicate rule tested; fallback owner exists;
consent recorded from the form, never invented; error path proved by
a bad payload; stop documented; limits checked.

Worked example: [Baraka Studio](wire-baraka-studio-leads.md).

## Choosing

- Native CRM form and native ad connection: first choice; fewest
  moving parts.
- Needs a second system or a WhatsApp step: a self-hosted or hosted
  automation tool, with the error path.
- Over 1,000 leads a month or many sources: add a queue and a daily
  reconciliation; not a bare webhook.
- No sales owner exists: do not wire routing; name an owner first.

## Traps

- No duplicate rule: one enquirer, three records, three messages.
- First touch that is a marketing message to someone who ticked no
  consent.
- An error path with no named person.
- Time zone of the timestamp not set, so the clock reads wrong.
