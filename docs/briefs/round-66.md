ROLE: WORKER

# Round 66: download what we study, and a deep report per piece

Owner direction: `LEDGER.md` 4fa (read it, with 4ez, 4dc and 4ev).
Base branch `claude/r66-base`, which holds `packages/ig-study`
(round 63 A3). Two units, with file sets that do not overlap.

## Rules for both units

- No live call to Instagram, Gemini or any paid service, and no key.
  Every outside service sits behind an interface with a recorded
  adapter (tests) and a live adapter that is off unless switched on.
- Fixtures are written by you: JSON shaped like the responses the
  studied code expects, and media made with ffmpeg (`testsrc2`,
  `sine`). Nothing downloaded from Instagram or any site is
  committed, ever.
- Downloaded files and reports live in a store directory given at
  run time, never inside the repository.
- No client or rival names; the test case is the invented
  "Nursery Nook" and its invented rivals, as in round 63.
- Lines at most 80 characters, files about 300 lines, functions
  about 30. British spelling. No claim of compliance anywhere.
- Checks: `npx tsc --noEmit -p .` and `npx vitest run` in each
  package you touch, `node tools/check-lines.mjs`,
  `node --test tools/*.test.mjs`.
- Time limit 3 hours. Commit, push to your branch only, open no pull
  request, and send the report to the lead with send_message:
  what was built, files, check results with counts, and anything the
  brief got wrong.

## B1 ig-fetch: our own downloader (new package only)

Files: new `packages/ig-fetch` only. It implements the `PostSource`
and `MediaFetcher` interfaces exported by `packages/ig-study`.

- Study Instaloader 4.16.1 (MIT; github.com/instaloader/instaloader)
  for how it reads a public profile signed out: the profile request,
  the paging request and cursor, the fields of a post, a carousel's
  children, the best video and image addresses, the cover image, and
  the music attribution of a reel. Write our own TypeScript; credit
  Instaloader in the package README. Do not copy from GPL projects
  (gallery-dl). Reading their code from the web is allowed; nothing
  of theirs is committed except the credit line.
- `instagramSource(opts)`: a `PostSource` for a public handle,
  paging to the end. Each `Post` also carries, where given: the
  post address, cover image address, music title and artist or
  "original audio", duration, width and height, location name,
  hashtags parsed from the caption, and whether it is pinned.
  Extend the shapes by a new `PostDetail` type in this package that
  extends ig-study's `Post`; do not edit ig-study.
- Pacing: one request every 3 s at most per host by default; on 429
  or a "please wait" answer, back off (doubling, up to 10 min) and
  give up after a set number of tries with a reason.
- A sign-in wall, a challenge page or a block is detected and
  returned as a typed result (`walled`, with what was seen). It is
  never worked around: no log-in, no made-up accounts, no rotating
  addresses, no solving of challenges.
- `storeFetcher(dir)`: a `MediaFetcher` that downloads to
  `<dir>/<handle>/<postId>/<n>.<ext>`, writes the SHA-256 of each
  file, and keeps a `manifest.json` per account (post id, address,
  date, kind, file paths, fingerprints, byte sizes, fetched at).
  A file already present with the same fingerprint is not fetched
  again. Partial downloads are not left behind.
- Live adapters are off unless `enabled: true` is passed.
- Tests on recorded responses: two pages and an end, a carousel of
  three, a reel with music attribution, a reel with original audio,
  a 429 then success, a wall, a repeat run that fetches nothing new,
  and an interrupted download that leaves no partial file.

## B2 piece-dossier: one deep report per watched piece

Files: `packages/ig-study` and `packages/viewer-av` only.

- A `PieceDossier` per post, written as JSON and as markdown, saved
  in the store next to the post's files. Fields:
  - reference: handle, post id, post address, date, file paths,
    SHA-256 fingerprints, stills (path and timecode) for the first
    frame, each shot, and the 0.5 s, 1 s and 2 s marks;
  - what it is: kind, topic, product or offer shown, call to action;
  - structure: per shot, start and end, framing, camera move,
    subject and action, transition into the next shot, text on
    screen, and whether it looks filmed or generated;
  - effects: speed ramps, zooms, overlays, filters, text animation,
    stickers, split screens, each with timecodes;
  - sound: music (title and artist from the post where given, else
    "unknown"; mood; tempo in beats per minute; whether cuts land on
    the beat), voice (none, human or synthetic; language and
    dialect; a transcript with timecodes), sound effects with
    timecodes, integrated loudness and true peak;
  - hook (what happens in the first 2 s), cover, caption, hashtags;
  - results: likes, comments and views, and each as a ratio to the
    account's median;
  - the scores per `Dimension`, each with its reason;
  - what works, what is weak, and the direction to beat it.
- Measured fields come from ffmpeg and the frames (shots, stills,
  loudness, tempo by onset detection, motion). Read fields come
  through interfaces: `Describer` grows a structured
  `describeDetail` returning the structure, effects, sound and hook
  fields as typed JSON. viewer-av's Gemini route (live, off) asks
  for that schema over the whole local file; add the schema and its
  parser in viewer-av, with a recorded reply in the tests.
- Watched once: dossiers are cached by the media fingerprint; a
  second study of the same file makes no describe call and the test
  proves it. Each describe call records its estimated cost (seconds
  of video x a rate passed in), and the account report totals it.
- The account report (round 63) links each piece's dossier and adds
  a "direction" section built from the dossiers: what the account
  does best per `PieceKind`, what it never does, and the bar to beat.
- `compareSheet(ourFile, refIds)`: a side-by-side markdown with our
  piece's stills next to the stills of the named reference pieces at
  the same marks, for the reviewers who rate what we make.
- Tests on the round-63 fixture account: every post gets a dossier
  with every field filled or marked unknown with a reason; the
  cache test; the compare sheet; the direction section.
