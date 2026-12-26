# Film Editor: rating against the senior bar

Rated 2026-12-10 from the pack files, not from the agent running. Blind
tests (scored 0 to 3 against the pack's own rubric, same model family,
so lenient): scenario 1 = 3, scenario 15 = 3 (leaned class B where the
rubric says C), scenario 19 = 3. No other scenario has a recorded score.
No keys are connected in the app yet, so no real export has been run.
Blender part 2 is arriving and is not credited anywhere below. The agent
has no tool called edit_look, edit_try or edit_render in its tool list
or contract (skills/film-editor/tools.md): the edit-suite playbook
describes tools the agent cannot call; it has film_finish.
Paths are under skills/ unless shown.

## Cutting Craft & Retention

1. End-to-end short-form & long-form video
senior: takes rushes to a locked, delivered film, short or long.
agent: rough-cut and video-deliverable procedures, numbers by length.
rating: Matches
evidence: film-editor/playbooks/build-the-rough-cut.md, fine-cut-and-lock;
  video-editing/long-form.md (head read only); blind test scenario 1 = 3.
  Shooting is not this bullet. Long-form beyond 60 s is shared-pack only.

2. Retention & hook engineering
senior: hook in 1 to 3 s, pacing, captions, B-roll, read from curves.
agent: frame-numbered hook rules, change rate 1.5 to 3 s, cover test.
rating: Matches
evidence: film-editor/frameworks/short-film-structure.md,
  pace-by-platform.md, attention-in-the-emirates.md. Numbers marked
  judgment; no retention data exists to check them.

3. Take selection & footage triage
senior: picks takes by usable seconds, logs selects.
agent: fault-free window rule, takes table with in, out, reason.
rating: Matches
evidence: film-editor/playbooks/choose-takes.md, frameworks/
  generated-faults.md; blind test scenario 1 = 3 (frame arithmetic).

4. Cutting to voice, music & speed
senior: J/L cuts, beat nudges, ramps, bar-length music edits.
agent: voice first, grid within 2 frames, retime rules, music bars.
rating: Matches
evidence: film-editor/playbooks/cut-to-voice-and-music.md,
  frameworks/speed-and-time.md, cuts-and-joins.md;
  video-editing/music-editing.md. Sound is judged from measures only.

5. Cutdowns, versions & covers
senior: one master to many lengths, ratios and covers.
agent: master then cutdowns by rule, frames per version, 120 px cover test.
rating: Matches
evidence: film-editor/playbooks/versions-and-cover.md,
  frameworks/cover-frame.md, reframing.md; examples/rimal-video-
  deliverable.md (three destinations with measures).

6. Creator-style & UGC-native cutting
senior: native look, moving captions, rights and label kept.
agent: playbook turns the look into frames; rights and permit checks.
rating: Untested
evidence: film-editor/playbooks/cut-creator-style.md. Owner ruling 4bv
  requires one real test per film type; none is recorded.

## Tools, AI-Assisted Post & Hand-offs

7. Premiere Pro
senior: uses it for assembly, multi-sequence work, client hand-over.
agent: no Premiere seat; owner ruling 4bv says Adobe is not bought.
rating: Missing
evidence: video-editing/tool-map.md and conform-and-interchange.md map
  its controls for a person; film-editor/tools.md lists OTIO, FCPXML and
  EDL hand-over. The route does not cover use of the app itself.

8. DaVinci Resolve
senior: uses it for cut, colour, Fairlight, Studio AI tools.
agent: Resolve Studio not bought; free Resolve in reserve; colour and
  sound go to other agents. tools.md still calls Studio licence open.
rating: Missing
evidence: blender/vse-versus-resolve-premiere.md; film-editor/tools.md.
  The two files differ on Studio; the ledger (4bv) governs.

9. Final Cut Pro
senior: uses it for fast Mac turnarounds and FCPXML hand-over.
agent: no route; FCPXML 1.10 is read and written as an interchange.
rating: Missing
evidence: film-editor/tools.md (Interchange); video-editing/tool-map.md.

10. After Effects
senior: titles, motion graphics, compositing, logo reveals.
agent: hands motion and composite to the film editor; motion-design pack
  gives numbers; Blender compositor named, part 2 not credited.
rating: Partial
evidence: motion-design/principles-as-numbers.md, logo-reveals.md;
  film-editor/playbooks/take-in-the-passes.md. No After Effects use.

11. CapCut
senior: quick vertical edits, templates, auto-captions.
agent: the look is covered; the app and speech-to-caption are not.
rating: Partial
evidence: film-editor/playbooks/cut-creator-style.md; tools.md says
  speech as timed words is refused (not connected); tool-map CapCut
  column is thin and marked unverified.

12. AI-assisted post & QC
senior: uses AI for rough cuts and captions, never ships raw output.
agent: fault naming, hide or expose rules, provenance item A12.
rating: Untested
evidence: film-editor/frameworks/generated-faults.md,
  playbooks/hide-generated-faults.md, checklists/final-film-audit.md.
  The agent cannot watch motion or hear; it judges from stills and
  measures (tools.md). No test of fault detection is recorded.

13. Hand-offs to specialists
senior: sends to colour, sound, VFX with a lock; checks what returns.
agent: lock list, per-pass return checks, frame counts, who is told.
rating: Matches
evidence: film-editor/frameworks/picture-lock.md,
  playbooks/take-in-the-passes.md, checklists/passes-and-lock-check.md.
  Scenario 2 exists in the rubric but has no recorded score.

## Captions, Language & Delivery

14. Arabic & English captions, RTL
senior: timed, shaped, mixed-direction captions in both languages.
agent: strong rules (0.3 s + 0.3 s a word, isolates, no letter-by-letter);
  cannot time words from audio; a person reads every Arabic line.
rating: Partial
evidence: film-editor/uae.md, playbooks/words-and-captions.md,
  frameworks/reading-time.md; blind test scenario 15 = 3 (Arabic hold
  arithmetic). elevenlabs transcription-and-alignment exists but is not
  in the agent's skill list.

15. Bilingual versions & localisation
senior: re-times for Arabic, dubs, subtitles, mirrored layouts.
agent: bilingual timing rule, picture-side-of-a-dub framework.
rating: Untested
evidence: film-editor/frameworks/picture-side-of-a-dub.md (not opened in
  full), uae.md. Scenario 20 has no recorded score.

16. Delivery specs & export
senior: right codec, rate, ratio, bitrate, scripted names, probes.
agent: probe row per file, scripted names, platform-specs; exports go
  through film_finish; none run yet (no keys).
rating: Matches
evidence: film-editor/playbooks/deliver-the-film.md,
  examples/rimal-video-deliverable.md; platform-specs/delivery-ceilings.md.

17. Loudness (EBU R 128)
senior: meters the export to BS.1770; -23 broadcast, platform for social.
agent: measure the exported file, platform figure overrides R 128.
rating: Matches
evidence: video-editing/loudness-standards.md, film-editor/tools.md
  (Probing and loudness); example row -14.1 LUFS, -1.5 dBTP. EBU page
  read for the bar; Netflix specs not read.

18. Final QC of exports
senior: frame-by-frame review of every file before release.
agent: audit list, each item pass, fail or not checked with evidence.
rating: Matches
evidence: film-editor/checklists/final-film-audit.md,
  video-editing/final-check.md; blind test scenario 19 = 3.

## Client Process, Rights & Leadership

19. Client feedback & revision handling
senior: one numbered list, classed by cost, cost said first.
agent: class A, B, C with passes that re-run, cheaper options first.
rating: Matches
evidence: film-editor/playbooks/change-after-lock.md;
  video-editing/feedback-notes.md; blind test scenario 15 = 3.

20. Version control, lock & archive
senior: locked versions, changelog, archive another editor can open.
agent: lock and changelog are strong; no archive or close-out step in
  the film-editor pack; archive rules sit in the shared pack only.
rating: Partial
evidence: film-editor/frameworks/picture-lock.md;
  video-editing/media-management.md (three copies, checksums).

21. Rights & music licence
senior: a rights row per asset; licensed music only.
agent: no licence record, no timeline; one row per track, font, clip.
rating: Matches
evidence: film-editor/playbooks/cut-to-voice-and-music.md,
  deliver-the-film.md step 6; compliance/licence-record.md.

22. UAE advertiser permit & disclosure awareness
senior: knows permit, label and filming-permit duties; escalates.
agent: routes claims and people to compliance; lists disclosures per
  destination; creator permit status checked; no legal claim made.
rating: Matches
evidence: compliance/advertiser-and-creator-permits.md,
  content-types-and-disclosure.md, ai-generated-content.md;
  film-editor/playbooks/cut-creator-style.md. Regulator page not read.

23. Team leadership & mentoring
senior: supervises juniors, reviews cuts, sets the standard.
agent: none, and cannot. The app covers it: the Creative Director signs
  the cut, the quality-reviewer judges the film, specialists own colour,
  sound and effects, the lead briefs workers.
rating: Missing
evidence: none in the pack; film-editor/SKILL.md names the hand-offs.

24. Same-day event & live-coverage edits
senior: edits on site from launches and activations.
agent: no route for this; a person must be in the room.
rating: Route
evidence: video-production/live.md (agent plans, person goes live).
  The pack does not tell the agent how to direct this route: no ingest
  brief for a person on site, no same-day turnaround steps.

## Gaps to close

- Premiere Pro: keep OTIO/FCPXML hand-over and add a client-project
  hand-over check; owner ruling 4bv means no seat; pack: film-editor
- DaVinci Resolve: settle the Studio line in tools.md against ledger 4bv;
  pack: film-editor
- Final Cut Pro: state that FCPXML is the only route and what it loses;
  pack: film-editor
- After Effects: map each use to Blender compositor once part 2 lands,
  not before; pack: blender
- CapCut: add an auto-caption route (speech timing, then check); pack:
  film-editor
- Arabic & English captions, RTL: add speech alignment route and put
  elevenlabs in the agent's skill list; pack: film-editor
- Version control, lock & archive: add a close-out step with checksums,
  copies and a hand-over note; pack: film-editor
- Team leadership & mentoring: state in SKILL.md that none exists and
  who covers it; pack: film-editor

Ratings count: Exceeds 0, Matches 12, Partial 4, Missing 4, Untested 3,
Route 1 (24 bullets).
