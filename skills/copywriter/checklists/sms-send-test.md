# Checklist: SMS send test, handsets and the STOP reply

Verified: 2026-12-14

Run before a marketing SMS or a short WhatsApp template goes to a list,
and after any change of text, sender, link or tool. We send no
marketing SMS or WhatsApp ourselves: this is advice for the client's own
send. Plan sends 09:00 to 18:00 UAE time; wider only with the client's
written confirmation, never beyond 07:00 to 21:00. The legal rules
(consent, the hours, the AD- prefix, the free stop) are the
compliance pack's [electronic marketing](
../../compliance/electronic-marketing.md); this checklist proves the
message works on a real phone and that the stop works.

## Test handsets
1. Send to at least one handset on each UAE operator the list uses,
   one iPhone and one Android, in the language of the message. Done
   when each handset's result is on the sheet: arrived or not, time.
   The vendor's test number is not a handset.
2. Look at each screen. Done when the sender shows with the AD-
   prefix, the Arabic runs right to left, digits and the link are in
   order, no letter shows as a box or question mark, and the first
   line reads on the lock screen.
3. Count the parts the handset received. Arabic text is sent as
   Unicode, so it splits into more parts than a Latin text of the same
   length; ask the vendor for the part size and price per part before
   the send. [judgment]
4. Open the link on the handset. Done when it lands on the right page
   in the right language and the offer, price and dates equal the copy.
5. Send at the scheduled hour for a test list, not only at once. Done
   when the vendor's schedule shows the UAE time, not a default zone.

## STOP reply test
1. Use a handset whose number is on the test list with a recorded
   consent. Reply with the stop word printed in the message.
2. Reply once more with the word in the other language (`إيقاف` for
   `STOP`) and with a lower-case form. Done when the vendor's
   documentation or a test shows which words it honours; a word it
   ignores is not printed. [judgment]
3. Confirm the reply cost the sender nothing and that a confirmation
   arrives, if the tool sends one.
4. Check the tool: the number shows as opted out, in the list and in
   the vendor's block list. Done when a screenshot or an export line
   shows it.
5. Send the campaign again to the test list. Done when the stopped
   handset receives nothing, and the others do.
6. An opt-out is honoured at once, never later than 24 hours. Send to
   the test list again after 24 hours. Done when the stopped
   handset still receives nothing, and the provider confirms the block
   spans every list of the client. A message after that is a breach:
   report it ([compliance](../../compliance/electronic-marketing.md)).
7. Re-add the test number only with new consent; keep both records.

Output: one sheet with the handsets, screenshots, the stop result, the
vendor's reply on stop words, and who ran it, dated. A send with any
failed line waits and goes back to the Account Manager.

Worked (invented): a Ramadan SMS reads "للإيقاف أرسل STOP". On the
second handset the Arabic word is ignored by the vendor. Result: the
text is changed to "أرسل STOP للإيقاف" with the one word the vendor
honours, and the retest passes.
