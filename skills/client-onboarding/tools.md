# Tools for client onboarding

Verified: 2026-12-06. Per tool: use, settings that matter, what a
program can do through its API, limits, pitfalls. The agency chooses
the tools; this file says how the role uses them. For platform
sharing screens see
[platform access models](frameworks/platform-access-models.md).

## Forms (Typeform or a comparable form tool)

- Use: none in the product; the intake and set-up screens are the
  forms. Kept for reading a client's own form on its site.
- API: create and read forms and responses; webhooks push each
  submission to a public https endpoint, retry on failure and
  disable after sustained failures [S47]. Webhooks and hidden fields
  need a paid plan on this tool [S47].
- Limits: two requests per second per account [S47].
- Pitfalls: a form that asks for a password or customer list; store
  responses in the restricted client folder only.

## Scheduling (Calendly or similar)

- Use: none in the product; there is no discovery call or set-up
  meeting. Kept for reading a client's own booking page.
- API: subscribe to booking events; webhooks are available on every
  plan but only for events whose feature the plan includes [S48].
  Organisation scope needs an admin [S48].
- Pitfalls: default time zone; Ramadan and Friday availability set in
  the calendar rules.

## E-signature (DocuSign or similar)

- Use: none in the product; terms are accepted on the terms screen.
  Kept as reference for a client's own contracts.
- API: create an envelope from a template, receive status webhooks,
  default request limit of 3,000 per hour per account [S49].
- Pitfalls: signer identity versus licence signatory; save the audit
  trail.

## Shared drive (Google Drive or similar)

- Use: the agents' client folder tree; the client has no shared folder.
- API: create folders, copy files, set permissions by user or
  group [S50]. A folder has an item cap and a nesting depth cap [S50].
- Pitfalls: link sharing set to "anyone"; credentials stored in
  documents.

## Project tool (Asana or similar)

- Use: the timeline and tasks owned by the project manager.
- API: instantiate a project from a template as an asynchronous job
  that you poll until done [S51].
- Pitfalls: creating tasks with no owner or date.

## Dashboards (Looker Studio)

- Use: the analyst builds reports from the dashboard request.
- API: the Linking API opens a report copy in the browser and the
  user saves it; it is not a server-side create call [S52].
- Pitfall: a dashboard that the client's owner login created, with the
  agency unable to edit; build it in a shared space.

## Messaging (WhatsApp, email)

- Use: none. Welcome and reminders go to the client's inbox in the product
  and the sign-up email; we send no WhatsApp message. The rule below is for a
  client's own messaging.
- Rules: business messages outside a 24-hour customer window must use
  approved templates, and users must have opted in [S44].
- Pitfall: sending the access list as a chat screenshot containing IDs
  that should go by email too.

## Platform admin screens

Meta, Google (Ads, Analytics, Search Console, Business Profile),
TikTok, LinkedIn, Shopify, WordPress and the domain host each have
their own sharing screens; see the access models file and its
sources. Programs should read access state through each platform's
own API only with the client's granted permission; never ask for the
owner token.

Before the product reads a client's Google Business Profile listing,
YouTube channel or site speed, read [google-data](../google-data/SKILL.md)
for what each call returns, its limits and its cost.

## Failure modes

- Tool sprawl. One tool per job.
- Automation sending a message outside the signed flow before the
  client's release. The scope check runs after payment and accepted
  terms; nothing in a client's account changes before the plan is
  approved.
