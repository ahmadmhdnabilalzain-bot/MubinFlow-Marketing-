# Template: meeting-notes

Artifact id `meeting-notes`. Producer: Project Manager, who keeps the
record of every internal meeting whoever chairs it; the body names the
chair. No sign-off: the notes are the agency's own record, and they stay
inside the agency. The host writes them when the chair closes the meeting
with `meeting_close`; nobody types them. Rules of the meetings are in the
operating protocol, section "Meetings". Example:
[ideas session for Rimal](../examples/meeting-notes-rimal.md).

```
# Meeting notes (`meeting-notes`)

- Client: client name
- Version: v1, YYYY-MM-DD
- Author: `project-manager`
- Status: draft
- Built from: the documents the chair named to read, `<artifact>` v<n>

## Meeting
Meeting id; kind (kickoff, ideas, creative-review, wip or retro); chair (agent
id); attendees (two to six agent ids, never the chair); the agenda in at most
600 characters; rounds (1 or 2).

## Contributions
One row for each attendee for each round the attendee spoke: round (1 or 2),
who, the words (at most 800 characters) and the ideas (up to five, at most 160
characters each). Round 1 was written blind; round 2 built on or challenged
round 1.

## Decisions
Up to ten, one sentence each.

## Actions
Up to ten. Each: owner (an agent id), what, due (YYYY-MM-DD), the document it
touches if any, and the id of the task the host made for it.

## Dissent
Each attendee who disagreed, and why. Empty when nobody did.

## Open items
| Item | Owner | Due |
|------|-------|-----|
- One row for each action, in the words of the action; Owner is an agent id;
  Due is YYYY-MM-DD

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| the owner of each action | Does the action; says so with `task_update` | due |
```
