ROLE: WORKER

# W-TALENT-SIGNUP: talent can register at launch (LEDGER 4wc)

Read `docs/briefs/attachments/lean-rules.md` first (token use).

## Goal

The launch app gets a sign-up for outside talent. Talent registers;
clients cannot order their work yet. The owner (4wc, 21 Dec): "For ugc
and photo video sign up, we will have it in the launch. Its just a
sign up, not a big deal. However clients cant use the service".

Two kinds of talent:
- **UGC creators** (4ga, 4gb): their social accounts; their price for
  every option (a review reel of up to one minute, a story only, and
  so on); age; nationality; languages; availability; postal address
  (clients ship products to them); IBAN; and the UAE advertiser
  permit as an upload. There is no sign-up without the permit.
- **Photographers and videographers** (4gc): the same account and
  payout fields, their prices by kind of shoot, and sample photos and
  videos uploaded by category.

## Decisions made

- Pages sit under `apps/web/src/app/join/` (`/join/creator`,
  `/join/shooter`). Reuse the client sign-up's e-mail code step
  (`apps/web/src/app/sign-up/actions.ts`, `server/signup.ts`) and its
  rate limits. A talent account is a new role, not a client seat.
- Followers and engagement: store what the creator states, marked
  "stated, not checked". Reading them from the profile comes later.
  Say so in your report.
- The IBAN and the permit are sensitive. Store the IBAN sealed with
  the existing secrets helper (`packages/host-prod/src/secrets.ts`,
  `masterKey`, or the repository's existing seal for personal data if
  you find one). Never log it, and never show it back except as its
  last four characters. Uploads go through the existing file store
  (`apps/web/src/server/files.ts` pattern), private to the agency.
- Prices: the creator states their own price. The client price is
  theirs plus 20% (4hp), but no client sees it yet, so only store the
  creator's price.
- Clients cannot order UGC, influencer or shoot work. Check that the
  client order flow refuses these services (they are 4so exceptions),
  and add a test that fails if one becomes orderable.
- English only at launch (4wa). Add no Arabic text: new Arabic would
  fail the Arabic gate tests.
- Contact nobody. Send no real e-mails in tests: use the existing
  test mailer.

## Done when

1. Both sign-ups work end to end in a browser against the dev app:
   code by e-mail (test mailer), the form, uploads, a saved talent
   record, and a "thank you, we will be in touch" end page.
2. Unit tests cover validation: no permit means no UGC sign-up, the
   IBAN format is checked, prices are positive AED amounts, and the age
   is 18 or over.
3. A test proves a client cannot order UGC or a shoot.
4. Live proof: a Playwright run of both sign-ups with screenshots,
   filed in `docs/verification/talent-signup.txt` with the screenshots
   beside it. Do not call the visuals good (4tr); only report what ran.
5. `pnpm typecheck`, the web app's tests and `node tools/check-lines.mjs`
   pass.

## Out of scope

Matching, briefs, chat, payouts and client choice of talent (4gb):
these come after the launch. The marketing site link to the sign-up
is not part of this unit.

## Rules

Lines at most 80 characters, files under about 300 lines, functions
under about 30. British spelling. No compliance or certification
claims. UAE only. Do not weaken a check or a UI ban.

## Branch and report

Branch `claude/w-talent-signup`, from `claude/magical-wright-yhgtbn`.
Push only there; open no pull request. Time limit 90 minutes. Report
to the lead with send_message: files, tests with output, the live
proof file, and anything left open.
