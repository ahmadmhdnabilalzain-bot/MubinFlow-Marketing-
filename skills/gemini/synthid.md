# SynthID and watermarking

Verified: 2026-12-14. Pages: [S43][S44][S45][S46][S1][S13][S39][S38].
What SynthID is, which Gemini outputs carry it, who can check for it,
and what it cannot prove. Rules on labelling and client records are in
`terms-and-rights.md`; this file is the technical picture.

## What carries it

- Omni films: invisible, "detected programmatically" [S1].
- Nano Banana pictures: every image [S13].
- Lyria music and TTS speech, including replicated voices: an inaudible
  audio watermark [S39][S38].
- Google describes SynthID across images, video, audio and text from
  Gemini, Imagen, Lyria and Veo, and over 10 billion pieces so far
  [S44]. The text watermark covers text from the Gemini app and web
  experience; the pages read do not say API text carries it [S43]
  [unverified].
- Partners can embed it too (NVIDIA, and others) [S44][S43].

## Who can check

- The SynthID Detector portal: upload an image, video or audio file and
  it says whether a SynthID watermark was found and highlights the
  likelier segments or areas. It reads Google's marks and those of named
  partners (OpenAI, NVIDIA, Kakao; Apple said to follow) [S43][S44].
- Gemini, Search and Chrome: upload a file and ask whether Google AI
  made or changed it [S43].
- A programme cannot call a detector: no Gemini API page read offers one. A
  check is made only in the portal or the Gemini app [S43] [S1][judgment];
  nothing here can run it, so the sheet says "not checkable by machine" and
  claims no result. If the client runs it, record when, which file and what came
  back. Do not build a pipeline that assumes an automated verdict.
- The Gemini viewer cannot tell real from synthetic (`watch-and-hear.md`).
- Open-source SynthID Text exists for developers to add to their own
  models; it detects only text that was marked that way [S44][S46].

## What a "found" means

A positive result means Google's mark is present, so the file or a
close ancestor was made or edited with a marking Google tool. It does
not say how, by whom, or whether the claims in it are true [judgment].
A marked file may have been edited; the mark stays [S43].

## What a "not found" does not mean

- Not made by AI: any other tool, an unmarked model or a stripped file
  gives no mark. "Not found" never proves a file is real [judgment].
- Not made by Google: marks cover only some products and dates [S43].
- Weak or damaged marks may fail even on Google output; no failure rate
  is published in the pages read [judgment].

## Robustness, as stated

- Image and video: built to survive cropping, filters, frame-rate change
  and lossy compression [S43].
- Audio: survives added noise, MP3 compression and speed change [S43].
- Text: detection confidence falls sharply when text is thoroughly
  rewritten or translated, and is weaker on short or factual text
  because there is little room to carry the mark [S45][S46].
- The paper's authors warn marks can be stolen, spoofed or scrubbed by
  determined attackers, and that a watermark is one tool beside others,
  not a complete answer [S45][S46].
- No page gives numbers for heavy grading, screen recording, re-shooting
  a screen, AI upscaling or re-generation. Treat those as unknown and
  keep the original [S43][judgment].

## Working rules for the product [judgment]

1. Keep the unprocessed original and the interaction ID for every
   generated asset as provenance. That is stronger than any later check.
2. A film that mixes real footage and generated shots: the mark may sit
   only in the generated shots. Log which shots were generated.
3. A client asking "prove it is AI" gets the interaction record plus a
   a note that the portal check is the client's to run, with the caveat
   above.
4. A client asking "prove it is not AI" gets the shoot records. A
   detector cannot say that.
5. Do not remove, hide or try to weaken a mark, and do not describe a
   mark as a label. It is invisible; a visible AI label is a separate
   duty (`terms-and-rights.md`; UAE rules in `../compliance/SKILL.md`).
6. Never state or imply that a mark makes content compliant, certified
   or approved by any regulator.
7. Voice replication refuses input that already carries a SynthID or
   C2PA mark, so generated speech cannot be recycled into a new voice
   [S38].

## Measuring on the first real brief

- Whether the portal finds the mark in each tool's output after the
  product's own pipeline: trim, grade, scale to 1080p, re-encode H.264 at
  the delivery bitrate, upload to a social platform and download.
- Whether text from the API is marked.

## Traps

- Telling a client "it is marked, so it is labelled": the mark is
  invisible; a visible label is a separate duty.
- Promising a detector result in the sheet: nothing here can run the
  portal, so the sheet says "not checkable by machine".
- Running a "found" on a mixed film and calling the whole film AI:
  the mark may sit only in generated shots.
- Re-using generated speech as a voice sample: replication refuses
  input that already carries a mark.

## Choosing

- The client asks "was this made with AI": answer from the interaction
  record, kept with the original; offer the portal check as theirs to
  run, with the caveat above.
- The client asks "prove it is real": the shoot records and raw files;
  a detector cannot prove that.
- A platform asks for an AI label: apply the platform's own label and
  the compliance pack's rule; the invisible mark does not satisfy it.
- Whether to keep the original: always, with the interaction id; it is
  stronger than any later check.
- Not suited: using a mark as proof of compliance, certification or
  regulator acceptance; no such claim is ever made.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
