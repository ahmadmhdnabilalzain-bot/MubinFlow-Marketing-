# CC1 tables, part A: generation, video, film

Unit CC1 (Production), read 2026-12-10 against `packages/`.
Status: **in** = in code with a proving test; **part** = some of
it; **text** = no code does it. Prefixes: MG `packages/media-gen/src`,
ED `packages/edit/src`, ST `packages/studio/src`, FN `packages/finish/src`,
VA `packages/viewer-av/src`, MS `packages/media-studio/src`, DP
`packages/delivery-profiles/src`, BK `packages/brand-kit/src`. A test
name is a file in that package's `tests/`. "None" means a search of
`packages/` found nothing.

## generation-specialist
## generation-specialist

| Capability | St | File or gap |
|---|---|---|
| Submit picture or film to | in | MG/higgsfield.ts; |
| Higgsfield, one key per call |  | higgsfield.test |
| Price a request; refuse stale | in | MG/prices*.ts; cost-parts.test, |
| table or quote over estimate |  | higgsfield.test |
| Route model "auto" by job | in | MG/hf-routing.ts; |
|  |  | higgsfield-routing.test |
| Seedance 2.5 and 84 documented | in | MG/hf-rows-*.ts; higgsfield.test |
| workflows |  |  |
| First and last frame from an | in | MG/higgsfield.ts |
| accepted still |  |  |
| Other reference roles (product, | part | hf-types.ts names jobs, not |
| character, style) |  | roles; only frames sent |
| GPT Image 2.6 and Nano Banana | part | not served (HF_NOT_SERVED); |
| 2.1 via Higgsfield |  | direct in openai-image.ts, |
|  |  | google-image.ts |
| Product reference into GPT Image | text | openai-image.ts refuses: edits |
|  |  | endpoint not made |
| Speech to camera, lip sync, | text | HF_NOT_SERVED; no adapter |
| avatar |  | anywhere |
| Enlargement of a picture or film | text | HF_NOT_SERVED; ED/refuse.ts |
| Cancel a queued request | in | MG/higgsfield.ts (cancel |
|  |  | address) |
| Delete a finished request's | text | not found in higgsfield.ts |
| files |  |  |
| Webhook instead of polling | text | polling only; low value |
| Train a character or style | part | one train row; no flow that |
|  |  | holds it across shots |
| Judge the plan, keep two | in | marketing |
| attempts |  | toolhost-make-judge.ts; |
|  |  | mk-make.test, post-make.test |
| Viewer looks at each attempt | in | VA, viewer-frames; watch.test, |
|  |  | viewer.test |
| Provenance record of made | in | MG/provenance.ts |
| content |  |  |
| Content Credentials on the | text | no signer; only music asks for |
| finished film |  | C2PA |
| Variants and localisation in | part | one asset a call; no variant |
| bulk |  | matrix |
| Client's pictures leave only if | part | mayLeave in media-gen; no |
| allowed |  | contract field yet |

Counts: in 9, part 5, text 6.

## media-generation (shared)

| Capability | St | File or gap |
|---|---|---|
| Request sheet of fixed shape | in | MG/sheet.ts; router.test |
| Nothing but the sheet leaves (no | in | hidden-names.test |
| client name) |  |  |
| Pre-flight: key, price age, | in | MG/keys.ts, prices.ts; |
| limits |  | settings.test |
| Model per purpose (draft, | in | settings.test |
| finished) |  |  |
| Still request | in | google-image.ts, |
|  |  | openai-image.ts; google.test, |
|  |  | openai.test |
| Video from words or from an | in | google-film.ts, fal-film.ts; |
| image |  | google.test, fal.test |
| Video extend and edit (Omni) | text | google-film.ts makes none |
| Voice, English and Arabic | part | eleven-voice.ts: en ar hi ur; |
|  |  | mp3 only; no Gulf form, no |
|  |  | settings |
| Music and sound effect | in | eleven-music.ts, |
|  |  | eleven-sound.ts; eleven.test |
| Judge from analysed frames and | in | MS/analyse*.ts; analyse.test |
| sound |  |  |
| Second attempt changes one thing | in | make-attempts.ts; post-make.test |
| Fall back to a second provider | part | models setting swaps one; none |
|  |  | on failure (by design) |
| Never in a request: text, logos, | part | words never asked in routing; no |
| real people |  | prompt scan |
| Loudness of made audio | in | ED/loudnorm.ts; loudnorm.test |

Counts: in 10, part 3, text 1.

## video-production (shared)

Mostly human judgement (idea, script, shoot, consent). Machine parts only.

| Capability | St | File or gap |
|---|---|---|
| Storyboard or shot list as a | part | video-brief, production-plan |
| document |  | artifacts; no board drawn |
| Captions burned in, bilingual | in | ST/families/type-in-motion |
|  |  | (active-caption); families.test |
| Caption file (SRT, VTT) for | text | none; connect-linkedin only |
| upload |  | sends one |
| Captions from speech | text | no recogniser (ED/refuse.ts) |
| Programmatic video from data | part | composition JSON renders; no |
| rows |  | row-to-film batch |
| Repurpose one film to many | part | reframe on a clip; ratio set not |
| shapes |  | automated |
| Contact sheet and measures of | in | ED/look.ts, shots.ts; look.test |
| footage |  |  |
| Cover frame choice | part | stills at given times; no |
|  |  | scoring of best frame |
| Software demo screen capture | text | no capture of an app or site as |
|  |  | film |
| Accessibility: alt text, | part | alt fields; contrast.test; no |
| contrast |  | caption file |
| Delivery profile check on the | in | DP/check.ts; check.test |
| file |  |  |
| Whole-film quality score | part | measures only; no whole-film |
|  |  | score |

Counts: in 3, part 6, text 3.

## video-editing (shared)

| Capability | St | File or gap |
|---|---|---|
| Look at footage: size, loudness, | in | ED/look.ts; look.test |
| shots |  |  |
| Trim, split, order, remove | in | ED/cut.ts; film.test |
| Beat grid, cut on beat | in | ED/audio.ts; look.test |
| Angles aligned by sound, | in | alignByEnvelope; look.test |
| multicam |  |  |
| Compare takes side by side | in | ED/takes.ts; look.test |
| Speed, ramp, hold, reverse | in | ED/speed.ts; film.test |
| Grade, match, expose, look as | in | ED/grade.ts, lut.ts; colour.test |
| LUT |  |  |
| Grade inside a mask on Blender | text | Blender refuses local |
| Stabilise, denoise at finished | part | draft FFmpeg only; Blender |
| quality |  | refuses fix |
| Mix with duck, fades, loudness | in | ED/mix.ts, loudnorm.ts; |
| pass |  | loudnorm.test |
| Dialogue clean-up (noise, level) | text | no filter; isolator not called |
| Music edit: fit to length, loop | text | none |
| Speech to text, word timing | text | refused: ED/refuse.ts |
| Titles, Arabic titles | in | studio layers; families.test |
| OTIO, FCPXML, EDL, CDL | in | ED/otio.ts, fcpxml.ts, cdl.ts; |
|  |  | interchange.test |
| Export to a profile | in | ED/deliver.ts; deliver.test |
| Resolve finishing engine | part | ED/resolve.ts; stand-in proof |
|  |  | only |
| More than one picture track | text | "not built" (edit README) |
| Proxies, media management, | text | none |
| archive |  |  |
| Scopes (waveform, vectorscope) | part | luma percentiles, balance; no |
|  |  | scope image |

Counts: in 11, part 3, text 6.

## film-editor

| Capability | St | File or gap |
|---|---|---|
| Rough cut from a timeline | in | film_finish conform; |
|  |  | FN/proof.test |
| Export; refuse a file off its | in | film_finish export; proof.test |
| profile |  |  |
| edit_look, edit_try, edit_render | part | ED/tools.ts built; not in |
|  |  | contract or host |
| Pick a take, record why | in | choose op; look.test |
| Auto captions | text | no recogniser |
| Cover frame | part | see video-production |
| Versions by platform | part | one export per profile; reframe |
|  |  | by hand |
| Hand-over to a person's editor | in | OTIO, FCPXML, EDL; |
|  |  | interchange.test |
| Detect generated-footage faults | text | viewers ask a model; no frame |
|  |  | check |
| Picture lock record | part | pass documents; no timeline hash |
|  |  | lock |
| A pass needs the earlier pass | in | marketing finish-gate.ts; |
| signed |  | ff-finish.test |

Counts: in 5, part 4, text 2.

