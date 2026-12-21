ROLE: WORKER

# W-ROWS-REACH: close capability rows that an order now reaches

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Your file is named in your kickoff message: one of
org/rival-gaps/{website,social-content,social-campaigns,logo,seo-geo}
.json.

## The rule (owner, LEDGER 4vy, quoted)

"there is no single design of a website ... that Horizon X can do and
we can't ... The same applies to the social media content ... it's
about how good is the reel they create and how good is our reel ...
the code builds is always first ... and then only once you're done
and everything is merged and green, that's when you actually start
doing judgment."

So a capability row (unit cm-*, cap-*, va-*, rv-*, gu-*) closes only
when all three hold, each checked by you today:

1. The technique is built and merged: its docs/verification/<unit>
   .txt shows passing tests and a live proof.
2. A client order can reach it: the reach proofs show an order used
   it. Website: docs/verification/w-reach-web-assemble.txt (a block
   from org/web-blocks.json mounted in a real order's page). Social:
   docs/verification/w-reach-social-video.txt (a reel rendered by a
   studio family in a real order). Knowledge: docs/verification/
   w-reach-pool.txt (the catalogue is in the service pool the maker
   reads). A technique missing from org/web-blocks.json or the studio
   catalogue does not close.
3. The row's `aspect` is the technique itself, not the look: a row
   whose gap is the quality of the look stays `building` with unit
   `owner:4sm` (judged runs come after this) and a note naming the
   reach proof.

Closed rows get status `closed-with-proof` and `proof` set to the
verification file and the line that shows it.

Leave untouched, and list in your report, rows held by `owner:4sm`,
`owner:4ro`, `owner:4uo` and `owner:4so`. `owner:by-design` and
`owner:human-call` rows become `exception` with the ruling quoted
from docs/plan/rival-units.md, if they are not already.

## Done when

Every capability row in your file is either closed with proof, or
listed in your report with the one of the three conditions it fails.
The rival-gaps check in `npm run check` passes; check-lines passes.
Report counts before and after, by cause.

Only your one file. Never LEDGER.md, HANDOVER.md, docs/briefs. No
sub-sessions. Merge origin/claude/magical-wright-yhgtbn first and
before you push. Branch `claude/rows-reach-<file stem>`; push there
only; no pull request. Time limit 75 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message.
