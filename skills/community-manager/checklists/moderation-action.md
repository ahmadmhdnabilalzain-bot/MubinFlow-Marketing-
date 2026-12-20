# Checklist: before a hide, delete, block or report

> Part of the ads management service (LEDGER 4uo), not content creation.

Run before each moderation action. Stop at the first item that fails.

- [ ] A written rule covers the comment; its number is in the note.
- [ ] The comment is not honest criticism of the client, however sharp.
- [ ] The comment does not contain a threat, a legal claim, a press
      query or an allergy or safety report; if it does, hand up first.
- [ ] The whole thread above it was read; it is not a reply to a real
      question.
- [ ] The language passed the automated check if not English or Arabic.
- [ ] Evidence is saved for any deletion, block or report: screenshot with
      time, handle and link, in the client's system.
- [ ] The lowest action that works was chosen: hide before delete, delete
      before block.
- [ ] A block of someone with a live complaint, order or job has the
      Account Manager's yes.
- [ ] The action was taken by the client's named user for that action,
      or by the agent under a released standing release.
- [ ] A log row exists with class, rule, action and time.
- [ ] The weekly review of filter catches is booked.

## Numbered checks added 2026-12-14

1. Who owns the post? On a collab post only the account that published
   it hides or deletes; a collaborator reads only. Done when the owner
   is named. Case: a hide on a Reel we are tagged in is a request to
   the owner, not an action.
   [collab and Live](../frameworks/collab-and-live-comments.md)
2. Is the comment the owner's own? A hide on it changes nothing; it
   shows. Delete is the only removal.
3. Is it a Live? Reply and hide are not available on live media; delete
   or comments off are. Log which was used.
4. Is the action a keyword filter change? Run the
   [filter test](../playbooks/test-a-keyword-filter.md) first: plural,
   suffix, exception and exact-match checks, with the result in the log.
5. Is a send or hide sent again after a timeout? Read the thread first;
   same key, same body ([retries](../frameworks/idempotency-and-retries.md)).
6. Is it a block through the WhatsApp API? Only people who wrote in the
   last 24 hours; 1,000 per request; list cap 64,000; read
   `failed_users` for each error ([block API](
   ../library/j5/whatsapp-business-setup.md)).
