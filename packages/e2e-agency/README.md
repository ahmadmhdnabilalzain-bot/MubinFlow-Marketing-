# @payroll/marketing-e2e-agency

One test that takes one invented client (Nuqta Coffee Roasters, a
speciality roaster in Dubai, English and Arabic, a site on 127.0.0.1)
through the real code path as far as it reaches today: intake,
onboarding, strategy, the content calendar, two posts (one generated),
post-production, the client's approval, publishing to the demonstration
Instagram, the Arabic review and the first report.

- The pilot's driver (`@payroll/marketing-pilot`) walks the documents and
  enters the client's decisions. The worker service's tick makes the
  posts; the action worker publishes them.
- Model answers are recorded in `src/recorded.ts`; nothing calls a model.
  Media is the host's own stand-in; the picture file, the platform's
  daily limit and the publishing log are put in by hand (`src/later.ts`),
  each named as a finding.
- `FINDINGS.md` lists every break, ranked by how far it stops a real
  client. The test fails if a break it saw is not named there, or a file
  named does not exist.

Run: `pnpm --filter @payroll/marketing-e2e-agency test`. No other
package is edited.
