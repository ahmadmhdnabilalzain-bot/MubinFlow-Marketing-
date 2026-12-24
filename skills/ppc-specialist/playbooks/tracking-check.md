# Playbook: check conversion tracking before launch

## Trigger

Before every launch, and after any site, tag, form or payment change.

## Inputs

`measurement-plan`, `access-checklist` (who holds which account
role), `campaign-build`, `qa-report` (page and form
checks), tag manager as the Connect
button gives it, else screenshots (no role or login), test device.

## Steps

1. List every outcome the plan counts (booking, call, WhatsApp chat,
   purchase, form). Done when each has an owner and an event name.
2. Fire each event once on the live site. Capture the evidence:
   platform diagnostic view for each event. Done when every event
   appears once.
3. Check values and currency: AED, tax-inclusive or not, same as the
   client's accounts.
4. De-duplication test (Meta): open Events Manager, Test events, send
   one action; confirm browser and server events show as one
   deduplicated event with the same event ID and name
   [S12][S8]. Do the same for TikTok and Snapchat
   [S80][S85].
   For any import file, confirm its time zone with the data owner
   ([file time zone](../frameworks/google-lead-signals.md)).
5. Google: confirm auto-tagging is on and the click ID reaches the form
   and the CRM; offline import needs it [S37]. Check primary
   against secondary actions [S38].
6. Calls and chats: read the last logged call and chat events; each
   lands as a conversion or a logged event. Nobody of ours calls or
   messages.
7. Match quality: record Meta's event match quality and add hashed
   email and phone where consent allows [S11]. Levers by Meta's priority:
   email and click ID are high; phone, external ID, browser ID, country
   and birth date medium; names and city low. The score runs 0 to 10 from
   the last 48 hours of server events with website source [S161]. Send
   the click ID and browser ID with every server event, and email and
   phone on forms ([signals](../frameworks/conversion-signals.md)). Done
   when the main event scores 6 or more or a reason is logged.
8. Consent banner: confirm tags fire after consent and not before
   where the client's policy needs it; record consent-mode choice
   [S35].
8a. Pixel install route: record how the pixel loads (store plugin, tag
   manager, head code), check with Meta's Pixel Helper that one fire shows
   per page, and that a plugin and manual code are not both installed
   [S175].
8b. Events: Meta no longer asks for a ranking of eight website events per
   domain (help page read 11 Dec 2026) [S145]; check the optimisation
   event is the deepest frequent one.
9. Reconcile five test conversions with the client's record (sheet,
   CRM). Done when the counts match.
10. Write the result in the build sheet, "Tracking verification".

## Decision points

- Any outcome not tracked: do not launch the campaign that optimises
  to it. Launch with a proxy only if the plan says so and the
  performance lead signs off.
- Sahaab case: "page views only" tracking means no launch until booking
  events work.

## Quality gate

[Pre-launch checklist](../checklists/pre-launch.md) tracking block
passes.

## Output

Evidence attached to the `campaign-build`.

## Failure modes

- Tags firing on the thank-you page when reloaded: duplicates.
- Event renamed after a site update.
- Form success page identical for success and error.

## Spend guardrail

No spend until this check passes. During the first 72 hours re-run
steps 2 and 9.

## Effort

One to three hours.
