# Personal data: ask little, keep little

- Each field must be needed to do what the visitor asked. Name and one way to
  answer is usually enough. No date of birth, Emirates ID or health detail
  unless the service cannot be given without it.
- Say beside the button who will use the details and for what; an unticked
  box; keep when it was ticked. Our line: `packages/site-forms/src/consent.ts`.
- A privacy page in the site's languages: who the business is, what is asked,
  why, who receives it (name the form and mail services), how long it is
  kept, how to ask for a copy or removal. From the client's own answers;
  invent nothing (B20).
- Set a time after which enquiries are deleted, with the client, and say it.
- No personal data in addresses (`GET`), logs, analytics or error reports.
- A card number typed into a text box is refused whole:
  `packages/site-shop/src/card-guard.ts`.

## The law, as plain fact
The UAE has Federal Decree-Law No. 45 of 2021 on the Protection of Personal
Data, in force since 2 January 2022. It bars processing personal data without
the owner's consent, except in cases it lists (u.ae). The full text linked
there is in Arabic. Whether it, a free zone's own rules or a trade's rules
(health, finance) apply is for the client and their adviser. We build as
above and claim nothing (B35).

Checked by: reading every field name in the built forms against this list.
