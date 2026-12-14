# Questions D67: quality-reviewer depth pass, third part

Answer from the pack alone. Sources S18600 to S18613, read 2026-12-14.
Expert items are marked (expert); selection items (selection).

### Q1
What reading speeds does the Arabic timed text guide set?

Expected: adult 20 and children's 17 characters a second; 42 a line;
  two lines; SDH raised to 23 and 20.

File: frameworks/words-on-screen-and-captions.md

### Q2 (expert)
Why does the pack not quote the 23 a second figure for a social caption?

Expected: it is the SDH limit for the deaf and hard of hearing; a social
  caption follows 20 and 17, or 17 with sound off [judgment].

File: frameworks/words-on-screen-and-captions.md Traps

### Q3 (selection)
A reel's Arabic caption sets a Latin URL. Keep it?

Expected: no; the guide forbids Latin letters for an email or website
  in Arabic subtitles; put it on the end card.

File: frameworks/words-on-screen-and-captions.md Traps

### Q4 (expert)
The old link for the Arabic guide opens a page titled English (USA).
What do you do?

Expected: check the page title, use the current Arabic guide URL
  (S18600), never cite the old id.

File: frameworks/words-on-screen-and-captions.md Traps

### Q5
What does the default video reading of the Gemini API sample?

Expected: one frame a second plus audio; `fps` above 0 up to 24 is
  settable.

File: frameworks/reading-the-viewer.md

### Q6 (selection)
A 10-second product film with a label the size of a thumbnail. How
  should the viewer be run?

Expected: ask the host to raise `fps` for that run; a clean answer at
  1 FPS does not cover it.

File: frameworks/reading-the-viewer.md Choosing

### Q7 (expert)
Why not ask the viewer which of two attempts is better?

Expected: position, verbosity and self-enhancement biases (S18605); ask
  the fixed questions of each separately.

File: frameworks/reading-the-viewer.md Traps

### Q8
What did the rubric study report for a model given a rubric and a
  reference answer?

Expected: Pearson 0.897 on 45 rubrics, GPT-4 0.882, ChatGPT 0.392.

File: frameworks/critique-rubric.md

### Q9 (selection)
A flagship launch film scores 4. Pass?

Expected: no; a pitch or flagship piece needs 5; return with the move.

File: frameworks/critique-rubric.md Choosing

### Q10 (expert)
Does a well-built rubric make a model judge trustworthy by itself?

Expected: no; the weaker model reached 0.392 on the same study, so check
  one answer by hand.

File: frameworks/critique-rubric.md

### Q11
What does TikTok do with an upload that carries Content Credentials?

Expected: may apply an auto label that the creator cannot remove.

File: frameworks/marks-through-the-chain.md

### Q12 (selection)
Meta post, realistic AI image, no label. What follows?

Expected: from the 2 December 2026 update it can lose recommendations
  and the poster is told reach is limited; label and self-disclose.

File: frameworks/marks-through-the-chain.md Choosing

### Q13 (expert)
Is a classifier's "no match" proof a voice is not synthetic?

Expected: no; the ElevenLabs classifier covers its own audio and not
  reliably v3.

File: frameworks/marks-through-the-chain.md Traps

### Q14
How many dimensions does the public video benchmark split quality into?

Expected: 16; the pack's fault codes are its own.

File: frameworks/fault-catalogue.md

### Q15 (selection)
Raw voice file has a true peak over the limit and no clipped samples.
  Which code?

Expected: not `CLIP`; note it for the mix.

File: frameworks/fault-catalogue.md Traps

### Q16 (expert)
What tolerance does R 128 (2023) give the -1 dBTP ceiling?

Expected: 0.3 dB; lower for some distribution systems.

File: frameworks/fault-catalogue.md

### Q17
What is a named move?

Expected: one direction aimed at one target, such as "quieter: the
  product tiles".

File: frameworks/named-moves.md

### Q18 (selection)
A level 2 piece needs a move. Which one?

Expected: none; reroute, name the default, stop.

File: frameworks/named-moves.md Choosing

### Q19 (expert)
Two moves on one page pull apart. What must the review say?

Expected: which part each addresses, or give the weaker part's move only.

File: frameworks/named-moves.md Traps

### Q20
What are the blackdetect defaults in the FFmpeg filters page?

Expected: `d` 2.0 s, `pic_th` 0.98, `pix_th` 0.10 (read 2026-12-14).

File: library/measured-qc/measured-qc.md

### Q21 (selection)
A voice clip has a 0.4 s dropout. Which `silencedetect` setting?

Expected: `d` near 0.3; the default 2 s hides it.

File: library/measured-qc/measured-qc.md Choosing

### Q22 (expert)
The host's FFmpeg is 6.1.1 and 9.1 is current. What do you do before
  using a filter option from a page?

Expected: read `ffmpeg -h filter=<name>` on the build; options can differ.

File: library/measured-qc/qc-tools-register.md Traps

### Q23
What licence is libvmaf under?

Expected: BSD-2-Clause-Patent, read from the repository licence file.

File: library/measured-qc/qc-tools-register.md

### Q24 (selection)
Printer needs a PDF/X check; veraPDF installed. Enough?

Expected: no; veraPDF checks PDF/A and PDF/UA; the printer's preflight
  decides.

File: library/measured-qc/design-print-qa.md

### Q25 (expert)
Which WCAG level is 44 by 44 CSS pixels, and what is the AA figure?

Expected: 44 is level AAA (2.5.5); AA is 24 by 24 (2.5.8).

File: library/measured-qc/design-print-qa.md Traps

### Q26
Which FFmpeg test source is named `colorbars`?

Expected: none; use `smptebars` or `smptehdbars`.

File: library/measured-qc/artefact-guide.md Traps

### Q27 (selection)
A grade shows contouring in a sky. Who gets the refusal?

Expected: banding goes to the grade or the bit depth; blocking would go to
  the encoder.

File: library/measured-qc/artefact-guide.md Traps

### Q28 (expert)
Why is a GPL build of FFmpeg a licence question for a client delivery?

Expected: if GPL parts are used the GPL applies to all of FFmpeg; name the
  build before shipping a binary.

File: library/measured-qc/qc-tools-register.md Traps

### Q29
How does Meta review an ad, and how soon?

Expected: mainly automated, typically within 24 hours, covering images,
  video, text, targeting and the landing page; it can be reviewed again
  at any time (S18619).

File: library/review-method/platform-policy-rows.md

### Q30 (selection)
A Meta ad was rejected. The maker wants it back as it was. What do you
  say?

Expected: an edited ad is a new ad and is reviewed anew; or request a
  review in Account Quality if the rejection looks mistaken.

File: library/review-method/platform-policy-rows.md Traps

### Q31 (expert)
The plain fetch of Meta's Advertising Standards returned nothing. What
  is the rule before writing "not read"?

Expected: use the render tool; write "not read" only if that also fails;
  never write pass on a page you did not read.

File: library/review-method/platform-policy-rows.md

### Q32
Which C2PA version did the pack read on 2026-12-14?

Expected: 2.5, the newest listed; earlier reading 2.1.

File: library/review-method/provenance-check.md

### Q33 (expert)
A file passes a presence sniff for a C2PA label. Is it valid?

Expected: no; presence is not validation; signature and trust checks are.

File: library/review-method/provenance-check.md Traps

### Q34 (selection)
An image arrives from a platform with no credentials. A fault?

Expected: no; platforms strip or re-encode; absence is expected.

File: library/review-method/provenance-check.md Choosing

### Q35
May a male visitor offer his hand to an Emirati woman?

Expected: he should not take the initiative; she will make it clear if she
  expects one; a smile is always accepted (S18620).

File: uae.md

### Q36 (expert)
What force has the Abu Dhabi dress page for an advertising review?

Expected: none; it is visitor courtesy; a stricter client brief wins.

File: uae.md Traps

### Q37 (selection)
A mass-audience Ramadan reel shows a handshake between a man and woman.
  Verdict?

Expected: hold; show a smile or hand on chest unless the sheet says
  otherwise.

File: uae.md Choosing

### Q38
What does a Content ID match do to a video on YouTube?

Expected: it can block, monetise or track it, and the action can differ by
  country (S18622).

File: playbooks/accept-voice-effects-music.md

### Q39 (selection)
A 45-second vertical reel with a licensed pop bed will run as a YouTube
  Short. A claim is active. What happens?

Expected: a vertical video of 1 to 3 minutes counts as a Short and is
  blocked on an active claim whatever the policy; replace the bed.

File: playbooks/accept-voice-effects-music.md Choosing

### Q40 (expert)
A Meta Sound Collection track is on the TV edit as well. Cleared?

Expected: no; the licence is for content on Meta products only (S18623).

File: playbooks/accept-voice-effects-music.md Traps

### Q41
What ppi does a trade-show graphic viewed at 1.5 to 3 m need?

Expected: 100 to 150 ppi; retail posters at 1 to 1.5 m 150 to 200
  (S18624).

File: playbooks/review-design-deliverable.md

### Q42 (selection)
A 3 m wide banner is viewed from 6 m or more. Demand 300 ppi?

Expected: no; 50 to 100 ppi is enough; 300 slows the RIP with no gain.

File: playbooks/review-design-deliverable.md Choosing

### Q43 (expert)
Why is the printer's stated minimum ahead of the table?

Expected: the table is the fallback when none is given.

File: playbooks/review-design-deliverable.md Choosing

### Q44
A plan's total equals the sum of its estimates. Is that enough?

Expected: no; work the worst case, each estimate times its attempts; the
  host stops a piece at twice its estimate.

File: playbooks/review-generation-plan.md Traps

### Q45 (selection)
A flagship piece scores 4 with one soft place. Verdict?

Expected: return with one named move; routine work would pass with a note.

File: playbooks/critique-rendered-work.md Choosing

### Q46
Which Google Misrepresentation area covers a promised offer not found on
  the landing page?

Expected: unavailable offers (S18625).

File: library/review-method/claim-substantiation.md

### Q47 (expert)
An ad says "results in 30 days" and the typical result takes 90. Which
  area applies?

Expected: unreliable claims; grade the typical result, not the best case.

File: library/review-method/claim-substantiation.md Traps

### Q48 (selection)
An ad shows "approved by" with a logo and no body named. What next?

Expected: ask for the document, not the logo; support by another
  organisation is an unacceptable business practice if untrue; route the
  legal reading to compliance.

File: library/review-method/claim-substantiation.md Traps
