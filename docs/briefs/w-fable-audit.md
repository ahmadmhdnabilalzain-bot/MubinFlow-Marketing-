ROLE: WORKER

# W-FABLE-AUDIT: audit the whole code before launch

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
You run on Fable by the owner's ruling (LEDGER 4vw: "let Fable audit
the whole code in general and check the report and the bugs it found,
the audit, the upgrades that he will suggest"). You read, run and
report; you change no product code. Sonnet workers apply your
findings.

## The owner's bar (quoted)

"We're aiming for 0 bugs. Everything has to be tested. Nothing just
get merged like that and then we struggle in the troubleshooting."
And 4vy: no website design and no video type a top rival makes that
we cannot.

## What to audit

The integration branch: `apps/web`, `packages/*`, `tools/`, the order
flows (website, logo-and-identity, social-content, social-campaigns,
seo-geo), the knowledge pool and door, billing and sign-in (Supabase,
Stripe), the runner and host. Run `pnpm install`, `npm run check`,
`pnpm -r typecheck` and the package suites; read the failures.

For each finding: severity (bug, risk, debt), evidence (file and
line, or a command and its output), the fix, its size, what it
depends on, and whether a Sonnet worker can do it alone. Group the
fixes into units whose file sets do not overlap.

Cover at least: correctness of every order flow end to end (run one
live per service where no spend is needed); security (secrets, auth,
payment webhooks, input from clients and the web); resource leaks
(browsers, WebGL, temp files); failure handling of paid steps (no
double charge, no paid step that stalls); Arabic and right-to-left;
tests that pass trivially; files over 300 lines and functions over
30; dead packages no order reaches; launch readiness on Render.

## Output

Write the full report to `lab/private/fable-audit.md` (git-ignored:
the repository is public, weaknesses stay out of pushed files). Push
nothing else. Then send it to session_01MHFn2qZfGw49HcEZ9PSRiG with
send_message in numbered parts under 60 KB each: first the units
ready to brief, ranked by impact on launch, then the rest.

Rules: UAE only (4fq); no client names or figures; no Anthropic API
key (4us); no paid calls of your own. No sub-sessions. Time limit 4
hours.
