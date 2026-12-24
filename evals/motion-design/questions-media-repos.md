# Questions (media repositories): motion-design

Questions for `repo-patterns.md`. The count in `questions.md` is the one
`org/packs.json` asks for.

### Q101
What is a "3D scroll" page made of, and how is the frame chosen?

Expected answer: A canvas drawing numbered frames cut from a clip; the
frame index is the clamped scroll progress times the frame count minus
one, with progress measured inside a sticky section 420 to 600 viewport
heights tall. It is not a 3D library [S73][S74].
File: `repo-patterns.md`

### Q102
What does the footage for a scrubbed film have to be?

Expected answer: One continuous move with no cuts, a centred hero with
clean space for copy, a dark seamless background, slow even speed, locked
exposure, a last frame unlike the first, and no text or logo in the
footage [S77].
File: `repo-patterns.md`

### Q103
When is a multi-leg scroll journey chosen and what is its seam rule?

Expected answer: Only when the story needs several worlds. Each leg starts
from the real last frame of the one before, and each seam is checked
played forward and backward for position, scale, light and direction
[S77][S74].
File: `repo-patterns.md`

### Q104
Why is scroll distance not set from clip length, and what is a hold?

Expected answer: A six-second clip can span several screens; text needs
reading time. Use a piecewise map with more distance for important motion;
a hold maps a scroll interval to one frame [S74].
File: `repo-patterns.md`

### Q105
What is the default delivery for a new launch film adapted from a look?

Expected answer: 15 seconds, 16:9, 30 fps, licensed instrumental music (no
generated music before the Scale plan) with matching effects, no narration
unless asked [S72].
File: `repo-patterns.md`

### Q106
What is the meaning test for a generated shot?

Expected answer: Hide the headline and ask what in the shot ties it to
this product or claim; if only colour or logo, strengthen the action [S72].
File: `repo-patterns.md`

### Q107
How many corrective generations does the review method allow, and what is
kept?

Expected answer: One corrective full-film generation or targeted edit,
unless the user sets a limit; keep the first result and report what
remains [S72].
File: `repo-patterns.md`

### Q108
What is the lock gate in the gated film method and what does a character
need?

Expected answer: No scene starts while any asset in it is not locked. A
character needs ten of ten static stress-test passes (angles, shot sizes,
scene light, two-shots); a place or prop needs the client's decision;
every state is its own asset [S75].
File: `repo-patterns.md`

### Q109
When is code motion better than a generated film?

Expected answer: When text must stay crisp and editable, colours exact and
timing controlled; the file is the deliverable. Words sit in named slots
[S78][S76].
File: `repo-patterns.md`

### Q110
What are the fast-flow rules for a kinetic launch film?

Expected answer: Silhouettes, chrome figures or abstract 3D instead of
realistic people; a static logo hold of about 1, 2 or 2 to 3 seconds for
5, 10 or 15 second clips; a storyboard as one sheet of six, eight or nine
panels [S78].
File: `repo-patterns.md`
