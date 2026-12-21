ROLE: WORKER

# W-LOGO-SCOPE: the owner's logo-scope exception (4wy)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Standards: docs/standards/judge-standards.md.

Owner, verbatim: "exclude all four from the logo service at launch,
because they are separate services and we don't offer them" (naming,
brand strategy, packaging design, digital business-card platforms).

Do:
1. tools/lib/rival-gaps.mjs: add `EXCEPTIONS_4WY = ['logo-scope']`
   beside EXCEPTIONS_4WD, with a one-line comment quoting 4wy, and
   accept it wherever the other owner kinds are accepted, only with
   `ledger: '4wy'` and only in the logo service.
2. tools/rival-gaps.test.mjs: planted tests: a logo row with
   {ledger:'4wy', kind:'logo-scope', why} passes; the same kind with
   another ledger, or in another service, fails.
3. org/rival-gaps/logo.json: set status exception, exception
   {ledger:'4wy', kind:'logo-scope', why:<one line>} and drop
   needs/needsNote on: every open row of logo.blinq.me.* and
   logo.hihello.com.* (cap-wallet-pass included), and the `.work` rows
   of logo.skyne.com, logo.marrow.red, logo.vowels.ae and
   logo.aimstyle.com. Leave their `.price` rows as they are (4ro).
   Read each row first; if one is plainly not naming, strategy,
   packaging or a card platform, leave it and say so.
4. Regenerate: `node tools/rival-gaps-index.mjs`.

Checks: node --test tools/rival-gaps*.test.mjs; check-lines;
`node tools/pool.mjs ingest-check`. Time limit 45 minutes. Never
LEDGER.md, HANDOVER.md, docs/briefs. No sub-sessions. Branch
claude/w-logo-scope, push there only, no pull request. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: rows changed,
tests.
