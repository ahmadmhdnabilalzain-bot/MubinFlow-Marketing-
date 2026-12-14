# Language preference: capture, store, route

Verified: 2026-12-14

Read when a CRM holds contacts in more than one language, or when a
client asks for "Arabic and English" without saying who gets which.
The capture order is in the [UAE file](../../uae.md); this file is the
full rule: the field, the capture points, the routing and the repair of
a list with no value.

## When to use, and when not

Use for any programme of more than 500 contacts, any bilingual client,
and any WhatsApp programme. Do not use to choose the register or write
the copy ([languages](../../../uae-market/languages.md)).

## 1. The field

- One field, `preferred_language`, holding a code (`ar`, `en`, and any
  other the client can serve such as `ur` or `hi`) plus `unknown`.
- Three companions: `language_source` (form, reply, tap, agent, import),
  `language_date`, and `language_channel` (the channel it was given on).
  A preference on WhatsApp is not proof for email.
- A second field, `content_languages`, only if a person reads both and
  wants both stacked. Default: one language per message.
- Never derive the value from a name, a phone country code or a browser
  locale as the stored value. A guess can sit in a separate
  `language_guess` field used for nothing but the first prompt.

## 2. Capture points, in order of strength

1. **Asked on the form** with the options in each language: strongest.
   Put the question where the person signs up, not in the footer.
2. **A choice in the sign-up page's language**: medium; the page they
   chose is a signal, not an answer. Store it as `source=page`.
3. **Their last typed reply** in a language, on a channel they started:
   medium; re-read the last two messages, not one.
4. **A one-tap link or button** in the next message they already agreed
   to: "العربية | English" as two quick-reply buttons (up to three buttons,
   20 characters each [S10105]) or two links; store the tap with the date.
5. **An agent's note** after a call or a chat: store with `source=agent`.

Trap: a separate "which language do you prefer?" message to someone with
no consent for that channel. It is a message; consent first.

## 3. Routing rules

1. `ar` or `en` with a source and date: send that language only.
2. `unknown`: send the sign-up language and nothing promotional in the
   other; add the one-tap prompt to the next permitted message.
3. Conflict (form says `ar`, last three replies in English): do not
   switch alone. Send in the stored language and add the prompt;
   change the value only on a tap or an agent note.
4. A language the client cannot serve (a Urdu reply to an Arabic
   and English team): reply in English with one line offering a
   named person who can; log `needs_language` for the team. No bot
   translation of anything commercial without the client's reader
   ([chatbots](chatbot-voice-callback.md)).
5. Transactional and service messages follow the same field; a
   receipt in the wrong language is a support ticket.

## 4. Repair of an existing list

1. Count by value. Over 30 per cent `unknown`: run the one-tap prompt
   to the engaged segment first.
2. Never bulk-fill `unknown` from names. Done when `language_source` is
   never empty for a non-unknown value.
3. Re-ask a stored value older than 24 months at the next natural
   touch; people move languages with jobs and schools [judgment].
4. Report each month: share known, share by language, prompt response
   rate, and the count of messages sent in a language that disagrees with
   the field (target zero).

## Choosing

- **Ask-on-form** fits any new acquisition path. Not for imports
  with no form: use the one-tap prompt.
- **One-tap prompt** fits an engaged list on WhatsApp or email.
  Not for a cold or lapsed list; it adds a message.
- **Page-language inference** fits a first send for a site with
  separate language paths. Not as the stored value.
- **Inference from name or number**: do not use. A Gulf-sounding name
  can belong to an English reader and the reverse.
- **Agent capture** fits high-touch sales (property, clinics).
  Not for volume.

## Quality gate

Pass when: the field and three companions exist; every value has a
source and date; routing is written for known, unknown and conflict;
no send to a contact ran in a language that disagrees with the field
in the last month; the repair counts are on the sheet.
