# w-arabic-pending: live run, 2026-12-17

Gate run for `messages:ar:` signup.terms, signup.checkout, me.help and
me.assisted with LanguageTool 6.6 (local server), CAMeL Tools (MSA
morphology and dialect data) and the editor and second seats
(`spend.jsonl`: 28 seat calls, no token cost recorded by the tool).
All four APPROVED; records in
`apps/web/src/messages/arabic-records/`. me.assisted needed edits to
`done`, `running` and `stopped` (the editor found a real fault in
`stopped`); the final text is in ar.json.

Pictures (JPEG, phone 390 and desktop 1440, light and dark) from the
app on the demo run folder with `?lang=ar`: sign-up terms (business
step), checkout, client home with the help widget open. The assisted
paths panel shows only on a job at the hosting step, which the demo
run has none of: not pictured.
