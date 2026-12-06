# Phase 3: delivery profiles, so that no platform compresses twice

ROLE: WORKER

Branch `claude/p3-delivery`. Time limit 120 minutes.
`docs/briefs/p-common.md` binds you (how you work, adapters,
checks, rules, report). Report to the lead (the session named in
your kickoff message).

Read first: `docs/briefs/p-common.md` and what it names;
`docs/research/s3-formats.md`, `-1.md`, `-2.md` (what was read of
the platforms' formats; read their own pages again now); the
contract's output profile record and its fixtures; how the studio
and `packages/media-studio` choose an output today;
`skills/social-media-manager/` and `skills/video-editor/` or the
packs that state formats (find them with a search for "1080").

## Why

The owner's direction: every file is made to the platform's own
standard, at the highest quality the platform keeps, so that the
platform does not compress it again. Today a piece is rendered to
one general profile.

## Goal

A delivery profile, as data, for every platform and placement the
product names, each from the platform's own page, and a checker
that refuses a file that does not meet its profile.

## Decisions already made

1. **One row for each platform and placement**: a picture in the
   feed, a carousel, a short vertical film (reel, short, the
   platform's own name), a story, a longer film where the platform
   has one, a cover or thumbnail, a profile picture; advertising
   placements where their rules differ. For each: shapes, the size
   to deliver and the largest accepted, frame rates, codec and
   container, bit rate or the platform's stated ceiling, colour,
   sound (codec, rate, channels, loudness where stated), the
   longest and shortest length, the largest file, the zones the
   platform's own buttons and captions cover, the cover's rules.
2. **Each figure has its address and date.** Where a platform
   publishes no figure (the bit rate above which it re-encodes is
   the usual case), the row says "not published" and gives the
   value the product uses with its basis; a figure from a forum or
   a third party is marked as that and never stated as the
   platform's.
3. **What an interface offers to keep quality** (a setting for
   high-quality upload, a size or bit rate at which the platform
   says it does not re-encode, the upload route for large files)
   is recorded for each platform, for the connectors to use.
4. **The encoder's settings follow from the row**: for each
   profile the settings a finishing engine exports with, as data
   beside it.
5. **A checker** takes a file and a profile, measures the file
   (the container's and streams' facts, the loudness, the shape),
   and answers pass, or each difference in words. It is a function
   other packages call before a file is uploaded; tests make small
   files that pass and that fail each rule.
6. **Profiles go stale**: each platform's rows carry the date
   read; older than an option's number of days, the checker says
   so in its answer.
7. Where the rows live (the contract's data, a package of its own)
   is yours to choose: say why.

## Out of scope

The connectors; the finishing engine; the studio's renderer except
where it must read a profile; `HANDOVER.md`, `LEDGER.md`.
