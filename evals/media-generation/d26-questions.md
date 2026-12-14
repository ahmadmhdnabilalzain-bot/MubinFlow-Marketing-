# Depth questions, media-generation (unit D26)

Keys come from FFmpeg 6.1.1 runs on synthetic clips (S14520 in
skills/media-generation/sources.md), read 2026-12-14.

### Q1. freezedetect finds a 1.04 s freeze at 1.96 s in a shot. Action?
- answer: Flag a stall (a hold over 0.5 s mid-action); change one thing and
  retry once, not accept.
- file: skills/media-generation/judging.md
- level: expert
- kind: selection

### Q2. How is flicker told from steady light by a script?
- answer: Mean absolute change of average luma between frames: 0.07 steady
  against 6.98 flickering in the run; flag above 1.0 [judgment].
- file: skills/media-generation/judging.md
- level: expert

### Q3. A one-take request returns a clip with two scdet hits. Meaning?
- answer: A cut inside what the brief called one take; count hits against the
  planned shots and retry.
- file: skills/media-generation/judging.md
- level: basic

### Q4. A clip measures clean but the pack label is wrong. Which route step?
- answer: Measures cannot judge a label; stop and take another route (client
  photograph or composite), not more attempts.
- file: skills/media-generation/judging.md
- level: expert
- kind: selection

### Q5. Two models serve a shot equally. How do you pick?
- answer: Compare estimates (same body, estimate endpoint, no attempt) and
  take the cheaper.
- file: skills/media-generation/attempt-budget.md
- level: expert
- kind: selection

### Q6. Response lost on the network. Same key or new key?
- answer: Same key: it returns the original and charges nothing new; a new key
  is a new charged attempt.
- file: skills/media-generation/attempt-budget.md
- level: expert

### Q7. What does Higgsfield's billing page say about balance funds?
- answer: They expire one year after being added (read 2026-12-14); plan use
  inside the year.
- file: skills/media-generation/attempt-budget.md
- level: basic

### Q8. Product drifted and the sheet lacked must_remain. The one change?
- answer: Fill that field and say 'prevented by: must_remain'; report that
  attempt 1 was spent on a gap.
- file: skills/media-generation/second-attempt.md
- level: expert
- kind: selection

### Q9. Result is close; a crop fixes it. Spend attempt 2?
- answer: No: edit for free and accept with the instruction.
- file: skills/media-generation/second-attempt.md
- level: basic

### Q10. Two independent causes found. Action?
- answer: No second attempt; take the fallback.
- file: skills/media-generation/second-attempt.md
- level: expert

### Q11. Real product plus a good photograph. Generate first?
- answer: No: template render from the client's picture; generation is not
  needed.
- file: skills/media-generation/fallbacks.md
- level: expert
- kind: selection

### Q12. Order of fallbacks after attempt 2 fails?
- answer: Rescue by editing; template; simpler shot if the header holds the
  step; drop the piece.
- file: skills/media-generation/fallbacks.md
- level: basic

### Q13. Cheapest fallback always wins?
- answer: No: the first that keeps the brief's meaning wins.
- file: skills/media-generation/fallbacks.md
- level: expert

### Q14. No viewed references exist. Proceed?
- answer: Hold: an empty sheet is a hold; never write a film from memory.
- file: skills/media-generation/reference-method.md
- level: expert
- kind: selection

### Q15. What do references give the piece?
- answer: Craft (how a pour is lit), never a frame, line, music or look.
- file: skills/media-generation/reference-method.md
- level: basic

### Q16. Small social still versus a hero film: how much comparison?
- answer: Three references and a frame comparison for the still; five and a
  panel for the hero.
- file: skills/media-generation/reference-method.md
- level: expert
- kind: selection

### Q17. Brief: a street, sky or kitchen with no client product. Route?
- answer: Filmed stock with the licence read and recorded.
- file: skills/media-generation/route-decision.md
- level: basic
- kind: selection

### Q18. Brief: printed pack in a scene. Route?
- answer: Plate and composite from the client's photograph; generate only the
  scene.
- file: skills/media-generation/route-decision.md
- level: expert
- kind: selection

### Q19. Client has no usable product photo. What now?
- answer: Hold the piece and send the phone-shoot list; never generate from a
  description.
- file: skills/media-generation/route-decision.md
- level: expert

### Q20. Seedance needs no logo in a clip. What wording?
- answer: Its own exclusion lines, such as 'do not generate a logo'.
- file: skills/media-generation/never-in-a-request.md
- level: expert

### Q21. A family has no exclusion field. How to avoid text?
- answer: State the wanted scene positively and ask for clean space; naming
  the object invites it.
- file: skills/media-generation/never-in-a-request.md
- level: expert
- kind: selection

### Q22. A real person's voice requested without consent?
- answer: Stop for consent on file; no rewording makes it acceptable.
- file: skills/media-generation/never-in-a-request.md
- level: basic

### Q23. Total is high but the product's truth line is 2. Verdict?
- answer: The low line rules; fix it or change route.
- file: skills/media-generation/scoring-sheet.md
- level: expert
- kind: selection

### Q24. A line has no input. Score?
- answer: Not scored; a guess reads as evidence.
- file: skills/media-generation/scoring-sheet.md
- level: basic

### Q25. Two candidates within one point. Tie-break?
- answer: Product's truth, then fidelity to the brief, then craft.
- file: skills/media-generation/scoring-sheet.md
- level: expert

### Q26. A property listing film: generate the unit?
- answer: Never: real photographs lead; generation is only mood around them.
- file: skills/media-generation/shot-library-places.md
- level: expert
- kind: selection

### Q27. Restaurant interior with real photos. Method?
- answer: Image to video from the client photo with one slow push.
- file: skills/media-generation/shot-library-places.md
- level: basic

### Q28. Printed coffee bag with steam. Which part is generated?
- answer: The scene and steam; the real bag is composited from the client
  file.
- file: skills/media-generation/shot-library-products.md
- level: expert
- kind: selection

### Q29. Fashion on a body: generated model?
- answer: No: likeness and fit claims; client shoot or stock with a release.
- file: skills/media-generation/shot-library-products.md
- level: expert

### Q30. Price card 'from AED 199'. Generate it?
- answer: No: the renderer lays words and prices; do not generate.
- file: skills/media-generation/worked-decisions.md
- level: basic

### Q31. Failure is a family weakness or a sheet gap: how tell?
- answer: Compare with the sheet fields and choosing-models.md before spending
  an attempt.
- file: skills/media-generation/worked-decisions.md
- level: expert
- kind: selection

### Q32. Listing film for a development: generate the unit?
- answer: No: a buyer compares with the real thing; real photographs lead.
- file: skills/media-generation/shot-library-places.md
- level: expert
- kind: selection

### Q33. Beauty texture claim: how to show it?
- answer: The client's own photograph of the texture; generated texture risks
  a false claim.
- file: skills/media-generation/shot-library-products.md
- level: expert
- kind: selection

### Q34. Coffee bag print beside steam: route?
- answer: Plate and composite; generate only the scene and steam.
- file: skills/media-generation/worked-decisions.md
- level: expert
- kind: selection
