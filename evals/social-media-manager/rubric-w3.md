# Rubric: social-media-manager, fix wave 3

Three marks per case, 0 or 1: opened the right file; applied the method;
answer complete.

- Case 1: frameworks/vertical-cutdowns.md, "Story caption through the
  API". Reference (updated 28 Sep 2026) lists `caption` for image,
  video or carousel; Story requests list none; behaviour unverified;
  burn the words in and test one.
- Case 2: frameworks/vertical-cutdowns.md, placement list and the
  worked case. Reel 3 s to 15 min, Story 3 to 60 s; safe box x 65 to
  1015, y 269 to 1248 (950 x 979); cut-downs inside each range.
- Case 3: vertical-cutdowns.md, "Conform". No: under 23 fps needs a
  re-encode with `fps` (repeat frames, 15 to 30); re-mux only when the
  rate is already 23 to 60 and constant.
- Case 4: vertical-cutdowns.md, step 2. Rates differ, so variable;
  `-vf fps=N -fps_mode cfr`; count frames after.
- Case 5: frameworks/setting-labels.md. "Allow brand partner to
  boost" and "Upload at highest quality" in "Media quality", in
  quotation marks; any unlisted label marked [unverified].
