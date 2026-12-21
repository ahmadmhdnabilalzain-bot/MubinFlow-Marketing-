ROLE: WORKER

# W-SCRIPT-FIRST: plan and scripts first, 5 working days to start

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Standards: docs/standards/judge-standards.md.

Owner rules (LEDGER, quoted):
- 4xa: "48 hours. And build it ya. Basically 2 working days. Weekends
  or holidays don't count" (on sharing social media scripts for
  approval before making).
- 4xb: "So now its of 72 hours we change it to 5 working days" (the
  earliest first publishing day after payment).

The flow to build, in the social media packages (16 and 30 pieces):
1. On payment: the month plan is made at once (every piece: date,
   time, hook, caption, hashtags) with the script of every video
   (motion and cinematic), and shown to the client in the order view.
   Static posts and carousels are made at once, with no script step.
2. The client approves or edits each script. A script not answered
   within 2 UAE working days counts as approved, and the client is
   told so in plain words when the window opens and when it closes.
   An edited script is re-checked by the writer's own checks before
   it is approved (no unchecked client text reaches a prompt).
3. A video is made only from its approved script, never before.
4. The finished month is shown for the client's review as today.
5. Earliest first publishing day: 5 UAE working days after payment,
   in place of 72 hours. The calendar places no video earlier than
   its script deadline plus its making plus one working day of client
   review; statics and carousels fill the first days.

Working days: Monday to Friday; Saturday and Sunday and UAE public
holidays do not count. Use the UAE holiday data already in
packages/engine/src/marketing/gulf-calendar-*.ts (UAE entries only,
4fq); if a moving holiday's date is only estimated, treat it as a
holiday and say so in a code comment. Time zone Asia/Dubai.

Where: packages/worker-service/src/social-first-day.ts,
social-calendar.ts, social-window.ts, social-order*.ts and the
order view's copy (follow the code; keep files under about 300 lines
and functions under about 30). Replace every 72-hour rule and its
words; leave no screen saying 72 hours.

Done when:
- Tests (vitest) that fail without the change: working-day counting
  across a weekend and a UAE holiday; first day = 5 working days; no
  video made before approval; auto-approval at the deadline; the
  calendar keeps videos after their deadline; an edited script that
  fails the checks is returned, not used; the 18-hour owner alert and
  capacity check still hold for statics.
- A live proof today: run a 16-piece order and a 30-piece order on
  recorded stand-ins for every paid model call (no spend), from
  payment to the review screen, with one script edited, one approved
  and one left to expire; file the timeline at
  docs/verification/w-script-first.txt.
- tsc --noEmit and vitest for worker-service, check-lines,
  `node tools/pool.mjs ingest-check`, all pass.

Rules: no price anywhere (4ro). UAE only (4fq). British spelling. No
claim of compliance. No Anthropic API key (4us). Workers never call a
visual good (4tr). Never LEDGER.md, HANDOVER.md, docs/briefs. No
sub-sessions; contact nobody. Merge origin/claude/magical-wright-yhgtbn
before you start and before you push. Branch claude/w-script-first;
push there only; no pull request. Time limit 180 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: files, tests,
proof path, anything still on 72 hours.
