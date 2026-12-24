# The answer bank and its governance

Use when the same questions keep coming, a bot or a new person will
answer, or answers differ between agents. Not a script to paste; a
reply is still adjusted to the person.

Decision rule: an answer enters the bank only when it is true today,
approved by the client for that wording, dated, owned and in each
language the client chose; an unowned answer is removed at its review date
[judgment].

Map: entry from "An entry"; governance from "Keeping it true";
method choice from "Choosing".

## An entry

Question forms (Arabic, English, Arabizi), the answer in each language,
facts used (price, hours, policy), source (where the fact lives),
owner, approved on, review by, level (green: send; amber: adjust;
red: person only). Green only for plain facts.

## Keeping it true

1. Review date: 30 days for price, hours and stock; 90 days for
   policy.
2. Source change: when the client changes a price or hours, the owner
   edits the entry the same day and the old text is retired, not
   deleted, with a date.
3. Add from data: each week take the top five questions from
   [comment coding](comment-coding.md) with no entry; draft, approve.
4. Retire answers that caused a complaint.
5. Version note: who changed what and why.
The bank also feeds the client's own [chatbot](chatbot-handoff.md) and
[WhatsApp quick replies](whatsapp-business-setup.md); we do not answer
WhatsApp chats.

## Choosing

- Green: fits hours, address, booking link, delivery area.
- Amber: fits price with conditions, stock, returns.
- Red: fits health, money, law, complaints, minors.
- A bank of under 15 entries fits a small client; over 80 needs
  tagging by topic.

Trap: an old price served to a hundred people. Failure modes: no owner;
no review date; one language; answers copied from another client.

## Platform limits on use (read 2026-12-14)

- A bank entry is sent only where the channel allows it: free text on
  WhatsApp inside the 24-hour window, templates outside [S5][S15054];
  one private reply per comment within seven days [S3]. Mark each
  entry with the channels it may travel on.
- Prices and stock change on the client's side, not the platform's:
  review dates are the control.

## Advanced method: the use audit

Every month count uses per entry from the log. Retire entries with no
use in 90 days; promote the top five to a pinned comment or highlight;
list questions asked with no entry. An entry used often and edited each
time is a bad entry: rewrite it. An entry past its review date is
removed from green until re-approved.

## Traps

- A green entry for a price that moved yesterday.
- One language only in the bank.
- No owner.
- An answer pasted to a complaint.
- Arabizi forms missing from the question list.

## Choosing (additional)

- A plain fact: green. Not amber.
- A fact with a condition (delivery area): amber, adjusted per person.
- Health, money or law: red, a person only.
