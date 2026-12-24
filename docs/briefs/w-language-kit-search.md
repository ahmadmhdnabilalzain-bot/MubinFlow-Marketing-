ROLE: WORKER

# Logo kit, search and dialect in the language the client chose

The owner, 23 December 2026 (LEDGER 5bf): "language is always a question
asked to the client. whatever he decides will apply." Read
docs/briefs/attachments/lean-rules.md first, then
docs/briefs/w-language-rest.md for the shape of the whole.

Branch `claude/w-language-kit-search` from
`claude/adoring-rubin-ijyjx6`. No pull request. Report to the lead,
session_013JoX2gufpA9B8Vif9hnGGA, by send_message.

A failing test first for each:
1. Search: packages/worker-service search-set.ts and search-report.ts
   write both languages always. Set, pages, words and report follow the
   chosen languages.
2. Business kit: no cards are made today unless both languages are there
   (tools/lib/logo-kit.mjs makeKit; cardRecords, surfaceRecords). A kit
   in one language gets its own card layout, one side designed for that
   language and never the two-language card with a hole. Guide, README
   and routes follow. Agree the shape with session
   session_013JoX2g5VszfLxJ3EUazuuA, which builds the lettering and the
   fact sheet: sheet.languages holds the codes, fields hold {en?, ar?}.
   It owns the lockup; you own the kit's languages.
3. Dialect in social: the client may ask for a dialect in words on
   screen and captions (4rh, org/settled/README.md); no generated voice
   speaks Emirati dialect in an advertisement. Today the Arabic gate
   takes formal Arabic only and the writer never hears the answer. Pass
   the client's answer to the writer, the rules and the gate; until the
   gate can judge a dialect, the order is held with that reason before
   payment and never written in formal Arabic silently. The graded test
   in tools/social-briefing-prompts.mjs (about line 141) must refuse an
   Emirati voice even when a client names it.

No paid call. Each point run live once, dry, its output filed in
docs/verification. Lines of 80 characters at most. Public repository: no
private word. No full suites: the pull request runs them. Report: per
point, what is done, its test, what is open.
