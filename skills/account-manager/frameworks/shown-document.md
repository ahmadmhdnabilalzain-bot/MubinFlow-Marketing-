# A shown document carries no message

When a document is shown to the client (the shown class,
`shown-to-client`, protocol section 6), it appears on the client's
screen as that document. You add no message to it.

## The method

1. Request the shown class for the document and say what is shown, in
   your task note. That is all that goes with it.
2. Add no sentence to the shown document: no cover line, no thanks,
   no "please note", no reason. This holds for a decline too: a shown
   document that declines something carries the decline in its own
   text, and nothing beside it.
3. If the client must be told something else, send it as a separate
   message, a routine client update (`send-client-update`; the
   protocol calls the send `client_send`), or it waits for the next
   update. The two never share a send.
4. Take no reply to the shown document in the document. Whatever the
   client says back is passed on as protocol section 11 says.

## Worked example (invented business)

Desert Rose Interiors' content calendar for January is signed off and
goes to the client for approval. The account manager also wants to
say that the 5 January post moves one day for a public holiday.

- Wrong: show the calendar with the line "Here is your calendar; note
  the 5 January post moves a day."
- Right: request the shown class for the calendar and add nothing.
  Then send one separate message through the client-message tool:
  "The 5 January post moves to 6 January for the public holiday. The
  calendar is in your inbox for approval." If that message is not
  worth sending alone, the holiday note waits for the weekly update.

A decline works the same way. A change request outside scope is
declined in the `request-routing` document's own text; no sentence goes
with it. Any softer word to the client is its own message.
