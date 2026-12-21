ROLE: WORKER

# FIX-SEAT-FILM: seats judge films from a written description

Read `docs/briefs/attachments/lean-rules.md` first. FIX-SEAT-SEES
(docs/verification/fix-seat-sees.txt) gave the social creative
director a reel's contact sheet and three frames. The owner's rule
forbids that.

Rules quoted:
- 4or: Gemini Flash "should watch all the videos and mention a
  detailed description of them so that opus can read them"; "frames
  for me dont make sense". Motion is judged by Opus from Gemini
  Flash's written description plus figures measured by code (frame
  rate, duration, dropped frames).
- 4os: a description has at least 300 words, plus 150 for every 10
  seconds after the first 20. Its timeline leaves no gap over 2
  seconds.
- 4vc: maker, reviewer and judge share the same knowledge. Pictures
  and descriptions sit after the cache boundary.

Do:
1. Every seat that reviews or judges a reel, a story, an ad video or
   any other film gets the film's written description from
   tools/lib/motion-gemini.mjs (or its current home) and the code's
   measured figures, in place of frames or a contact sheet. Stills
   (posts, banners, pages) keep their pictures as now. A seat asked
   about a film with no description refuses in words.
2. The description is made once per film, filed beside it, and reused
   by every seat. It is never made again per seat.
3. AdsCreative gains a picture field, as a file path for a still or a
   description for a video, so the campaign-build seat can see each
   creative. Wire adLook to it.
4. Tests that fail before and pass after: no frame or contact sheet
   reaches a film seat; the description meets 4os; the cached prefix
   is unchanged.
5. Live: one real reel from the studio (not a test pattern). Make its
   Gemini description, then run the social seat on it on the session,
   without an API key. Quote the verdict in
   docs/verification/fix-seat-film.txt. Spend at most USD 3. If no
   Gemini key is configured, stop and report that. Do not fall back
   to frames.

Scope: tools/lib/seat-eyes.mjs, order-look.mjs, motion-gemini.mjs,
the runner social seat, the ads contract and adLook, plus their tests.
Not in scope: LEDGER.md, HANDOVER.md, org/judging-hold.json.

Checks: `node --test tools/seat-sees.test.mjs`, the runner vitest
suite, tsc for the packages you touch, `node tools/check-lines.mjs`.

Branch claude/fix-seat-film, from origin/claude/magical-wright-yhgtbn.
Push there only. Open no pull request and start no sub-sessions. Time
limit: 120 minutes. Report to session_01MHFn2qZfGw49HcEZ9PSRiG with
send_message: what changed, the test counts, the live verdict and the
spend.
