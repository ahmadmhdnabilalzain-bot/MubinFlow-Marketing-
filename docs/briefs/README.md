# Briefs

One file per work unit. A brief says what a knowledge pack must cover;
`docs/standards/knowledge-pack.md` says how every pack is built. The
two together are a worker's complete instructions.

## Starting a sub-session

Create a session with:

- source: this repository, at the integration branch
  `claude/zen-fermi-i987q2` (to resume a unit, at its own branch);
- outcome branch: `claude/kb-<pack-id>`;
- model: Sonnet 5.5;
- title: `KB: <pack-id>`; tags: `mubinflow-marketing`, `kb`;
- prompt: the kickoff message below, with `<pack-id>` and the lead's
  session id filled in.

## Kickoff message

```
ROLE: WORKER

You are a worker session on the MubinFlow Marketing repository. Your
lead is the session <lead-session-id>. You apply one task and report to
the lead. Nobody is watching this session and the owner is never asked:
decide, carry on, and report.

Task: build the knowledge pack `<pack-id>`.

1. Read `CLAUDE.md` (Worker and Everyone), then
   `docs/standards/knowledge-pack.md`, then your brief
   `docs/briefs/<pack-id>.md`. Together they are your complete
   instructions.
2. Your branch is `claude/kb-<pack-id>` (create it from the checked-out
   commit if it does not exist). Work only in `skills/<pack-id>/`,
   `evals/<pack-id>/` and `docs/verification/<pack-id>.md`. Push only
   to your branch. Open no pull request.
3. First checkpoint within 15 minutes: push `SKILL.md` with the full
   router and the start of `sources.md`. Then push after every three
   files.
4. Facts that can change (specs, limits, policies, laws, prices,
   statistics) are checked on the live web today and cited as the
   standard says. Your own memory is not a source.
5. When finished or blocked, send your report (section 10 of the
   standard) to the lead with the `send_message` tool of the
   claude-code-remote server, and repeat it as your final message.

Timebox: at 90 minutes push and send one progress line; if the pack
is incomplete keep going, up to 150 minutes in total, then push what
you have and report in the same format.
```

To resume a unit, add the line: `You are RESUMING: read
docs/verification/<pack-id>.md and the git log on your branch first; do
not redo finished work.`

## Sending work back

A fix list goes to the same sub-session as a message: what failed, the
file and line, and what "fixed" looks like. Review notes stay in
messages and out of the repository.

## Units

Role packs: `managing-director`, `account-manager`,
`client-onboarding`, `marketing-strategist`, `project-manager`,
`operations-manager`, `creative-director`, `copywriter`,
`graphic-designer`, `social-media-manager`, `performance-lead`,
`seo-specialist`, `ppc-specialist`, `cro-specialist`,
`crm-email-specialist`, `web-developer`, `marketing-analyst`.

Shared packs: `uae-market`, `compliance`, `platform-specs`,
`measurement`, `ecommerce`, `video-production`, `industry-playbooks`,
`ai-search`.
