ROLE: WORKER

# W-CODE-SERVICE: the ordering code says what was decided

Read `docs/briefs/attachments/lean-rules.md` first. Do the work yourself,
start no sub-sessions. Never read `HANDOVER.md` or `LEDGER.md`: the rules you
need are here; the full answers are in `org/settled/` (`README.md` stands
above the rest).

The line audit found code that still does what the owner ended. Merge
`origin/claude/w-settled-code` and `origin/claude/w-every-no` into your
branch first: they may have done a point; say so and go on. Each point with
a test seen failing first.

1. **One free round on a social post**, two on a website or a logo:
   `revisions.ts` (`REVISION_ROUNDS`), `build-role`, the flow graph's
   requirements, the pool audit's rounds, the billing order, the wording
   checks that look for "free rounds".
2. **Nothing is sent to a list**: no email, WhatsApp or SMS campaign, flow
   or one-off send in `org/product.json` ("approved-message-flow"), the
   product-policy sources, `org/artifacts.json` ("email-campaign",
   `inProduct`) or any order. The order's own service mail stays.
3. **No price moved by hand**: `proposal-change.ts` (change orders), any
   bonus, credit, discount or chase for payment (`marketing-policy.ts`).
4. **Prices told**: only the two content packages (AED 5,000 for 16 pieces,
   AED 8,000 for 30). `apps/web` and the sign-up tiers show no other price.
5. **Language**: the client's answer decides. The brand sheet's register
   list (`marketing-art-arabic-brand-sheet.ts`) must hold any dialect the
   client asks for, formal Arabic the default; a Meta ad's languages come
   from the order.
6. **Send and call hours**, default 09:00 to 18:00: `preflight-consent.ts`.
7. **Print**: the profiles, FOGRA51 and 52; the business card 90 x 50 mm;
   Arabic type IBM Plex Sans Arabic by default.
8. **Lists that lost an agent or a pack**: `packs.json` lacks
   judge-standards, web-blocks, studio-catalogue and external;
   crm-email-specialist as a reader of its artefacts.
9. **Generated wording**: the product-policy generator prints "undefined"
   and still names the change screen and the weekly update; the
   judge-standards generator holds old limits. Mend the source, then
   generate.
10. Any "or a shoot" in `intake-plain` and its tests: we shoot nothing.
11. `docs/benchmarks/raw/*/gemini/*.md` say "unedited" though names are
    masked: the writer of that header says "names masked" from now on. Do
    not touch the saved records.

Never weaken a test: where one asserts the old answer, turn it to the new
and say so. Live proof (4kg): one free order through the real flow; output in
`docs/verification/w-code-service.txt`. Not yours: website limits, card
checks and `tools/lib/ui-bans-look.mjs` (`claude/w-site-rules`), film code
(`claude/w-code-films`), the skills folder.

Checks: the suites you touched, side by side with the base; `node
tools/check-lines.mjs`; `node tools/weak-tests.mjs`. Branch
`claude/w-code-service` from `claude/adoring-rubin-ijyjx6`, push only there,
after each point; no pull request. 90 minutes, points in order. Report to
session_013JoX2gufpA9B8Vif9hnGGA: per point what was, what is, the test.
