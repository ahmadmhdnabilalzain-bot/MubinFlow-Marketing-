# E3 index: UAE content rules for the CRM and email role

Verified: 2026-12-14

Five topic files, one playbook and one script. Each topic file holds
what the best practitioner knows, each method as rule, start, depart
and trap, a "Choosing" part and a quality gate. Sources are S10100 to
S10106 in the [sources](../../sources.md). Script:
`scripts/merge-check.mjs` (plural forms, gender variants, fallbacks
and `<bdi>` around name tokens in a spec or an email).

## Topics

- [Arabic merge fields](arabic-merge-fields.md): read before any Arabic
  token carries a name, a count, a date or a gendered verb.
- [Language preference](language-preference.md): read to capture, store
  and route by language.
- [CRM send calendar](crm-calendar-uae.md): read to plan holidays,
  Ramadan, Eid, windows and suppression, and to run the late-date drill.
- [UAE benchmarks](uae-benchmarks.md): read when a client asks for a
  normal rate; says what to hand over instead.
- [Chatbot, voice and callback](chatbot-voice-callback.md): read to
  design a bot, a hand-over, a callback or a WhatsApp call.
- [Choosing channel and flows](choosing-channel-and-flows.md): read to
  pick the channel, the flow set and to record why not.

## Playbook

- [UAE content rules](uae-content-rules-playbook.md): brief to hand-in,
  with two worked examples (Wadi Fresh Grocers, Mirsal Physio).
