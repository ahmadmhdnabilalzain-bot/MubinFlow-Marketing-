# @payroll/marketing-site-forms

A form for a client's built site, and the handler that takes what a
visitor sends to the client's own CRM or inbox. It uses
`packages/connect-crm` and `packages/connect-email` through their
ports and keeps nothing itself.

## Parts

- `FormSpec` (`src/spec.ts`): form id, client, the business named in
  each language, languages, the post address, whether phone and message
  are asked, and the destination: `crm`, `inbox` or `both`.
- `renderBlock(spec, lang)` / `renderBlocks(spec)` (`src/block.ts`):
  plain HTML, one block per language, Arabic right to left. A trap field
  people cannot see, hidden ids and times filled by the site runtime's
  `site-form` block (the form holds no script), the consent line
  unticked and required. Classes only: nothing is styled or judged here (4tr).
- `consentLine(spec, lang)` (`src/consent.ts`): the line in English and
  Modern Standard Arabic. It says who may use the name, email and phone
  and for what, and that the visitor may ask them to stop. It claims
  no compliance.
- `judgeSpam` (`src/guard.ts`): trap filled, sent in under three
  seconds, opened over a day ago, more than one link, markup in the
  name or message.
- `createFormHandler(spec, doors).submit(post)` (`src/submit.ts`).
- `emailInbox(email, config)` (`src/inbox.ts`): the mail door over the
  email connector.

## What `submit` does, in order

1. The worker capability (`not-permitted` without it).
2. The post is read: strict fields, empty strings are absent, a phone is
   made `+` form (a number starting 0 is read as UAE). `invalid-input`
   names fields, never values.
3. The form id and language are the spec's (`wrong-form`).
4. The spam guard (`spam`, with reasons; nothing is stored).
5. The consent tick and the moment it was ticked (`no-consent`; a time
   from the future or over a day old is `invalid-input`).
6. Each door once: the CRM gets `writeLead` (source `website-form`,
   the form id as detail, basis `consent`, how `form`, when it was
   ticked); the inbox gets one plain note.
7. The answer: a receipt (form id, submission id, time, door states and
   provider ids; no word of the visitor) and the thanks in the visitor's
   language.

## Doors and holds

- A flagged lead (the CRM connector scores disposable addresses,
  repeats, odd names) is held for the client by the connector. The
  visitor is still thanked; the receipt says `held-for-client`.
  A second send of the same email and phone in a day scores 50, so it is
  held too, not lost.
- A door that fails gives `code: "held"` with `hold.failed` (door and
  the connector's code) and `hold.handed` (doors that took it). The
  reason is a code only, never the visitor's data.
- Keys are `form-<door>-<form>-<submission>`. A connector acts once per
  key and a refusal it recorded is final for that key, so a resend after
  a hold takes a fresh submission id (a reloaded page does). The CRM
  write is an upsert on the email, so a second try makes no second
  contact. The inbox note may arrive twice if the first try had already
  delivered it: `hold.handed` says so.

## Nothing is kept

No store, no file, no log, no copy: the handler holds the spec and the
doors. `tests/keeps-nothing.test.ts` fails if the source gains a
`Map`, `Set`, file write, browser storage or `console`, or if an answer
carries the visitor's words.

## The mail door: what to know

The email connector sends marketing mail only: each recipient needs a
consent record, the domain must be verified, a stop link is needed and
a weekly cap per address (at most 14) applies. `emailInbox`
sends the note to the client's own mailbox with the client's written
authorisation as the record, the list source `own-signups` (the nearest
allowed value), all-day hours and the cap at 14. So a client's mailbox
takes at most 14 notes a week through this door; the 15th is a named
hold (`weekly-cap-reached`). A plain transactional send on the email
connector would remove that limit; it is the lead's call.

## Not here

No live account: the doors are the connectors' recorded stand-ins in
tests. The runtime block that sets the ids needs a browser; a visitor with
scripts off is refused as `invalid-input`.
