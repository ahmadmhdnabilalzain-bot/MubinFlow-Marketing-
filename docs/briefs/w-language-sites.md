ROLE: WORKER

# Websites in the language the client chose

The owner, 23 December 2026 (LEDGER 5bf): "language is always a question
asked to the client. whatever he decides will apply." Read
docs/briefs/attachments/lean-rules.md first, then
docs/briefs/w-language-rest.md for the shape of the whole.

Branch: `claude/w-language-sites`, which exists (head f9352f2c27; its
first slices: the brief takes English, Arabic or both; the converter in
marketing-website-copy-languages.ts). Merge
`claude/adoring-rubin-ijyjx6` into it first. No pull request. Report to
the lead, session_013JoX2gufpA9B8Vif9hnGGA, by send_message.

Decided: page text and legal-change language become a map by language
code, holding only the chosen codes. Old records are converted once at
the edge; no reader handles two shapes. A conversion never makes an
approved text look changed.

Do, a failing test first for each:
1. The copy contract takes the map with only the chosen codes.
2. The builder and the site-copy readers use it (tools/lib/site-build,
   inputs.mjs langsOf adds 'en' always today; compose and render assume
   files.en).
3. An order in Arabic only builds no English page; in English only no
   Arabic page; menu, switcher, direction, addresses, forms, legal
   pages, search data and every check follow the chosen languages.
4. A third language the client names (French first) builds, or the order
   is refused honestly before payment, with the reason. No language is
   added and none dropped.
5. The owner's order `mubinflow-ae-site` reads, checks and builds exactly
   as before: a replay test proves it.
6. Live, dry, no paid call: one order in Arabic only, one in French with
   English, opened at 390 and 1440, the pictures looked at by you, the
   output filed in docs/verification.

Sessions 2cdbKbznsfPMquDmZo and 2hMbY9hBqMzr5tA7gg (prefix
session_013JoX) touch builder files: push small slices and tell both
which files each slice changes. Lines of 80 characters at most. Public
repository: no private word. No full suites: the pull request runs them.
Report: per point, what is done, its test, what is open.
