# Playbook: versions and cover

Verified: 2026-12-06

## Trigger

A signed `rough-cut` exists and the plan lists more than one
destination: a platform's own length, shape, language or cover. Limits
and safe zones are in [platform-specs](../../platform-specs/SKILL.md);
this playbook says how to cut to them. One piece for every platform
(ledger 4df): every version is the same film fitted to a size, a
length ceiling or a language, never a new idea per platform.

## Inputs

The signed `rough-cut`; the plan's destinations table; the delivery
ceilings; the titles; the cover candidates.

## Steps

1. List the destinations with their needs from
   [platform-specs](../../platform-specs/SKILL.md): length ceiling,
   ratio, safe zone, caption support, audio rules. Done when each has a
   row.
2. Decide the master: the longest vertical film that holds the story.
   Cut shorter versions from the locked master, never the reverse.
   YouTube Shorts allow up to three minutes [S1]; that is a ceiling, not
   a target.
3. Short versions of a 22 second master: a 15 second cut keeps the hook,
   one proof, the turn and the end; a 6 second cut keeps the hook, one
   proof and the end, and has no turn
   ([structure](../frameworks/short-film-structure.md)). Write the frame
   list. Each short version is its own `rough-cut`
   version row, signed with the master or by the Director on request.
   Done when its story reads alone.
4. Re-frame for another ratio shot by shot
   ([reframing](../frameworks/reframing.md)), never a centre crop of the
   whole film. Done when each shot's subject and titles are inside the
   version's safe zone.
5. Language versions: re-time the titles in the other language; the
   voice, if re-recorded, comes from the sound pass; do not stretch the
   picture to a longer voice. Done when each language has its own timing.
6. Platform audio: a platform's own music rules apply to the sound
   designer's track. YouTube says most songs in its Shorts library can
   run 90 seconds in a three-minute Short, some 30 or 60, and that
   Shorts under one minute are unchanged [S1]. Tell the `sound-designer`
   the destination so it chooses.
7. Cover: choose by [cover frame](../frameworks/cover-frame.md) for each
   version. Done when each destination has a cover or a stated reason.
8. Name every file by the creative pattern of the plan; the version
   token is the destination and language.
9. Variants for a test: only the hook changes, and the control and the
   variants are exported together with a table. Follow the variants
   section of the [video-editing](../../video-editing/SKILL.md) pack.

## Decision points

- A short version loses the turn: do not publish it as the same film;
  tell the Director, who decides whether the plan needs another film.
  Do not make a new film per platform.
- A version for a platform whose rules the plan does not carry: stop and
  ask the Director; do not guess a limit.
- A regulated client: versions need the same sign-off as the master;
  none is exempt.

## Quality gate

Each version has its length, its safe-zone check, its titles and its
cover; no version has a claim the master has not.

## Output

The version rows in the `rough-cut`'s `openIssues` or its own document
section; the files in the `video-deliverable`.

## Failure modes

- Cutting a short version from another short version: quality and
  timing drift.
- A 16:9 centre crop with the product lost.
- Sharing one cover for every version.

## Effort

20 minutes a version, more for a new ratio.
