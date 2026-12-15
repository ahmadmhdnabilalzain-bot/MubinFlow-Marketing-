# Questions (fix pack): web-developer

Answer from the pack alone. Files are under
skills/web-developer/library/craft/.

### Q1
Level: senior. A hero needs a photographed-looking product picture.
Which tool orders it, and what must exist before you call it?

Expected: `media_make` act `make`, under the landing page build task. A
  signed generation plan must list the picture as an asset with the
  setting `need: site-imagery`; you never write the plan.

File: art-ordering.md

### Q2
Level: senior. The picture was made. What brings it into the site, and
which three limits apply?

Expected: `site_workspace` act `import` with `ref` and `path`. It copies
  the bytes; 60 imports a task, 25 MB a file, and only the listed
  extensions (png, jpg, webp, glb, mp4, wav and so on).

File: art-ordering.md

### Q3
Level: senior. The slot needs art and neither tool can make it. What do
you do?

Expected: Report the empty slot and build so the page still works. Never
  draw a placeholder (blobs, arches, grey boxes); it is banned (4iy).

File: art-ordering.md

### Q4
Level: senior. How does a page get sound, and what is the default?

Expected: Web Audio synthesis in code by default (no file, no licence);
  recorded or composed sound is asked of the sound designer through the
  generation plan. The first screen stays silent, with an off switch.

File: art-ordering.md

### Q5
Level: senior. Which pages must go through the review loop, and how many
rounds?

Expected: A premium page (`grade.premium` true). At least three rounds,
  numbered 1 to n; every round but the last verdict `fix`, the last
  `accept`.

File: review-loop.md

### Q6
Level: senior. `site_check` with `film` shows `film-gpu` FAIL, renderer
llvmpipe. Does the round count?

Expected: No. A software-drawn film is not evidence; the round is void
  and not recorded. Fix the cause or report it.

File: review-loop.md

### Q7
Level: senior. Name the fields of one `reviewLoop` round and the minimum
number of films.

Expected: round, films (at least 2), referenceFilms (at least 1),
  critique, critiqueBy (always quality-reviewer), verdict (fix or
  accept), fixes, date.

File: review-loop.md

### Q8
Level: senior. How many reference addresses may `site_check` film, and at
what size are the page and the references filmed?

Expected: 0 to 3 public https addresses. The page at 1440x900 and
  390x844; each reference at 1440x900.

File: review-loop.md

### Q9
Level: senior. A client wants "agency-scale". What grade do you write
and when may it change?

Expected: "weekend" by default. "Agency-scale" only when real authored 3D
  files (glb or gltf from the Blender starter, or supplied) are listed
  in `grade.authored3d`. Never promise it without the assets.

File: study-set.md

### Q10
Level: senior. Does a rendered video or a generated picture of an object
make a page agency-scale?

Expected: No. Only a glb or gltf model counts as authored 3D.

File: study-set.md

### Q11
Level: senior. Which of the 20 studied sites is built from plain CSS and
illustration, and what is its grade?

Expected: Family: bespoke illustration with CSS drift and no animation
  library; weekend if the set is generated consistently.

File: study-set.md
