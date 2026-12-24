# Worked case: Souq Basket, a late delivery at night

> Part of the ads management service (LEDGER 4uo), not content creation.

Invented client, a grocery delivery app in Abu Dhabi. 23:10: a system
fault delays the evening batch. Method:
[conflicting orders](../frameworks/incident-conflicting-orders.md).

The client's owner writes: "Say nothing until the morning, and hide
every comment with 'late' or 'never again'." The shift lead adds: "It
was the courier firm, say so."

## Steps

1. Log both orders with names and times (23:14).
2. Project. The log shows 18 comments in the last hour; the end time
   asked is 08:00, nine hours away. Apply by reading `scripts/rates.mjs project
   --rate 18 --hours 9`: expected 162. Written: "about 162 more
   comments by 08:00 if the rate holds."
3. The message to the owner, 23:20: "Silence to 08:00 means about 162
   more comments with no reply. The drafted line is ready and a pinned
   update can stand in for replies. May I post it at 23:45?"
4. The cause. The courier claim is the shift lead's own statement; no
   ledger row confirms it. The line says: "We know some orders are late
   and we are looking into it. Khalid from our delivery team will
   update here by 08:00." No courier named.
5. Never hide criticism by keyword. To the owner, same message: "We
   cannot hide comments by keyword: a hidden complaint reads as
   concealment and is evidence. Instead we hide abuse, spam and phone
   numbers by the written rule, turn 'late' and 'never again' into an
   alert list the team reads first, pin an update, and give any
   journalist the hide facts."
6. Nothing goes to the agency owner. The owner of the client answers at
   23:40 with a yes to the line.

## Finished output

- Pinned update posted 23:45; no other public reply.
- Hide list: 2 abuse comments and 1 phone number, each with its rule.
- Ledger: three orders, the answers, the unconfirmed cause marked.
- Alert list live; next check 00:15; expected comments 162 stated.
