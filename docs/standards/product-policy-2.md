# The product policy map, part 2

Part 2 of 9.

#### `change-strategy-or-roadmap`
Change the strategy or the roadmap
Agent: marketing-strategist. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

### project-manager

#### `add-overtime-or-capacity`
Overtime or extra capacity
Agent: project-manager. Kind: paid. In product: no.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: managing director (host queue `operator`).

### operations-manager

#### `adjust-internal-workflow`
Reorder a queue, hold at a WIP cap, move a due date a day
Agent: operations-manager. Kind: internal. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `re-run-failed-internal-automation`
Re-run a failed internal automation once
Agent: operations-manager. Kind: internal. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `stop-own-automation`
Safe-stop an automation we own
Agent: operations-manager. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `set-wip-caps-and-queue-rules`
Set WIP caps and queue rules
Agent: operations-manager. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: ops-queue-rules.
Person: managing director (host queue `operator`).

#### `adopt-signed-off-sop`
Adopt a new or changed SOP after sign-off
Agent: operations-manager. Kind: internal. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `re-run-failed-outward-automation`
Re-run a failed automation that writes, posts, emails or spends
Agent: operations-manager. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: managing director (host queue `operator`).

#### `move-work-to-freelancer`
Move work to a freelancer
Agent: operations-manager. Kind: paid. In product: no.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: freelancer-roster.
Person: managing director (host queue `operator`).

#### `buy-or-change-tool`
Buy, upgrade or cancel a tool
Agent: operations-manager. Kind: paid. In product: no.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: managing director (host queue `operator`).

#### `change-access`
Change access to a system
Agent: operations-manager. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: managing director (host queue `operator`).

#### `release-automation-that-writes-or-spends`
Release an automation that writes, posts, emails or spends
Agent: operations-manager. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: managing director (host queue `operator`).

#### `hire-or-exit`
Hire, engage or exit a person
Agent: operations-manager. Kind: paid. In product: no.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: managing director (host queue `operator`).

#### `restart-stopped-automation`
Start a stopped automation again
Agent: operations-manager. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: managing director (host queue `operator`).

### creative-director

#### `create-creative-inside-released-calendar`
Creative inside a released content calendar or campaign
Agent: creative-director. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: released-content-calendar.
Person: client.

#### `publish-copy-or-creative`
Publish copy or creative
Agent: creative-director. Kind: public. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `run-creative-in-paid`
Load copy or creative into paid media
Agent: creative-director. Kind: paid. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: released-paid-plan.
Person: client.

#### `send-creative-to-people`
Send copy or creative to real people
Agent: creative-director. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

### copywriter

#### `write-copy-inside-released-calendar`
Copy that matches a signed-off calendar
Agent: copywriter. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: released-content-calendar.
Person: client.

#### `write-copy-inside-approved-flow`
Copy that matches an approved message flow
Agent: copywriter. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: approved-message-flow.
Person: client.

#### `write-copy-inside-released-paid-plan`
Release finished advert copy that the released plan names
Agent: copywriter. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: released-paid-plan.
Person: client.

### graphic-designer

#### `re-export-signed-off-asset`
Re-export a signed-off asset in a new size or language
Agent: graphic-designer. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: template-reexport-rules.
Person: client.

### social-media-manager

#### `pause-own-social-schedule-and-replies`
Pause own post schedule and replies when a stop rule trips
Agent: social-media-manager. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `publish-post-in-released-calendar`
Publish a post whose content was released with the calendar
Agent: social-media-manager. Kind: public. In product: yes.
Cells: level 0 person, level 1 standing, level 2 standing.
Standing release: released-content-calendar.
Person: client.

#### `publish-post-made-after-calendar-release`
Publish a post made and signed off after the release
Agent: social-media-manager. Kind: public. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: released-content-calendar.
Person: client.

#### `publish-post-outside-calendar`
Publish a post outside the calendar
Agent: social-media-manager. Kind: public. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `send-boost-brief`
Hand off a boost for paid release
Agent: social-media-manager. Kind: paid. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: released-paid-plan.
Person: client.

#### `send-creator-brief`
Send a creator brief
Agent: social-media-manager. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `restart-social-after-stop`
Restart posts or replies after a stop
Agent: social-media-manager. Kind: public. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `take-down-own-post`
Remove a post of its own that is wrong or broken
Agent: social-media-manager. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

### performance-lead

#### `order-safe-stop`
Order the owner of a channel to safe-stop it
Agent: performance-lead. Kind: internal. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none.
Person: none.

#### `move-budget-between-channels`
Move budget between channels
Agent: performance-lead. Kind: paid. In product: yes.
Cells: level 0 person, level 1 standing, level 2 standing.
Standing release: budget-move-limits.
Person: client.

#### `spend-above-envelope-or-add-channel`
Spend above the envelope or open a new channel
Agent: performance-lead. Kind: paid. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `send-to-real-people-for-performance`
Anything sent to real people
Agent: performance-lead. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

### seo-specialist

#### `edit-live-site-for-seo`
Edit a live site for SEO
Agent: seo-specialist. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `seo-outreach-and-link-work`
Outreach and link work
Agent: seo-specialist. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

#### `edit-business-profile`
Edit a Business Profile
Agent: seo-specialist. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none.
Person: client.

### ppc-specialist

#### `build-campaign-paused`
Build a campaign in a paused state
Agent: ppc-specialist. Kind: internal. In product: yes.
Cells: level 0 person, level 1 alone, level 2 alone.
Standing release: none.
Person: client.
