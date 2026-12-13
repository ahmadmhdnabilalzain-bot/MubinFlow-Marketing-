# U-packages-connect: content and campaigns; one-click connect

ROLE: WORKER

Branch `claude/u-packages-connect`, from `claude/adoring-franklin-htqrwx`
(at or after `999f8785`). Time limit 90 minutes. Push within 45
minutes. Open no pull request. Report to the lead session
`session_01CnH9wt6XhAcUhHV3HNiWX3` with `send_message`: files changed,
checks with output.

Read first: `CLAUDE.md` (Worker, Everyone); `LEDGER.md` 4gj, 4gl, 4gm,
4gn, 4go; `docs/plan/app-connect.md`.

## Decisions already made (owner)

1. Services on the dashboard, each on its own: UGC content, website
   design, SEO, logo and brand identity, the business kit, and two
   social media packages (4gk, 4gl).
2. **Social media content** package: the agency makes the posts and
   reels; once paid, the client downloads one zip from the app,
   organised for any scheduling tool (named, ordered, captions and
   hashtags beside each file, a posting calendar). The agency says
   plainly it does not post. No account is connected.
3. **Social media campaigns** package: the client connects its
   accounts; the agency checks and sets the profile and its settings,
   then runs the campaigns: asks whether the client has something in
   mind, else picks which post or reel to boost, the campaign's aim
   and where people go (the booking link or WhatsApp the client chose
   at intake). Ad spend stays on the client's own ad account. The
   agency never answers DMs or WhatsApp; it replies to comments only
   if the client said yes, within the details confirmed (4gj).
4. The dashboard shows engagement before the agency started and
   after: for the content package from the public profile at
   sign-up (last 30 posts); for campaigns from the connected insights.
5. Access is one click (4gm): a Connect button, the platform's own
   consent page, yes, pick the Page, Instagram and ad account. No
   client is ever asked to add a partner, invite an admin, open
   Business Manager or share a login. The client needs a Meta
   business portfolio, a Page and a card on its ad account for
   campaigns; where one is missing the app links straight to that
   one Meta screen.

## Work

- `skills/client-onboarding`: `platform-access-models.md`,
  `collect-access-assets.md`, `templates/access-checklist.md`,
  `welcome-and-setup.md`, the access examples, `question-banks.md`
  and `scope-and-rounds.md`: rewrite access to rule 5 and the
  package shapes to rules 1-4. Content-package clients get no access
  step at all.
- `skills/ppc-specialist` (`playbooks/meta.md`, `checklists/
  pre-launch.md`), `skills/performance-lead/checklists/
  launch-readiness.md`, `skills/social-media-manager` (posting and
  hand-off playbooks): the campaigns package as above; add a
  "content package hand-off" playbook to social-media-manager for the
  zip (folder layout, file names, caption file, calendar, a note that
  the agency does not post).
- Any other pack line that tells a client to add a partner, invite an
  admin or share a login: `grep -rn -i "partner\|invite .*admin\|
  business manager\|share .*login" skills` and fix each client-facing
  one. Agency-internal mentions of Business Manager as a tool may stay.
- Out of scope: `org/`, `packages/`, `protocol/`, `agents/` sources
  other than through `pnpm gen`, `skills/account-manager/templates/`,
  LEDGER, HANDOVER. Name no vendor in packs (the app plan holds that).

## Checks

`pnpm install --frozen-lockfile`; `node tools/validate-pack.mjs --all`;
`node tools/check-lines.mjs`; `node --test tools/*.test.mjs`;
`pnpm gen` then `pnpm gen:check`. Paste the outputs in the report.
