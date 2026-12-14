# Questions: generation specialist, depth unit D35 (part 1)

Technical questions with keys (4gs); a third are selection questions.

### GD136 (core)
What is a .lottie file?

Expected answer: A ZIP (Deflate) archive with manifest.json and an a/ folder of
Lottie JSON, plus optional i/, f/, t/, s/ folders. File:
`library/d35/vector-animation-lottie.md`.

### GD137 (expert)
Why does a theme rule do nothing on some property?

Expected answer: Only properties given a slot ID in the Lottie file can be
themed; without a slot ID the rule has no target. File:
`library/d35/vector-animation-lottie.md`.

### GD138 (selection)
Brief: a loader on a web page in three colourways. Format?

Expected answer: One dotLottie with themes; small and recolourable. Not three
files, not MP4, not GIF. File: `library/d35/vector-animation-lottie.md`.

### GD139 (expert)
Why can one small icon animation cost more in player than in file?

Expected answer: The dotlottie-web engine is about 500 KB compressed and loads
with the first player; one tiny file does not amortise it. File:
`library/d35/vector-animation-lottie.md`.

### GD140 (selection)
Brief: a photographic product reveal for Instagram. Lottie?

Expected answer: No; pixels, a film, since Lottie is flat vector and platforms
take video. Render or generate film. File:
`library/d35/vector-animation-lottie.md`.

### GD141 (core)
What should you do with Lottie expressions in anything rendered to video?

Expected answer: Avoid them; seeking can render them differently frame to frame
and flicker. File: `library/d35/vector-animation-lottie.md`.

### GD142 (core)
What must every Remotion animation depend on?

Expected answer: Only useCurrentFrame(); the same frame gives the same image,
with no timers or unseeded randomness. File:
`library/d35/code-rendered-video-remotion.md`.

### GD143 (expert)
Transparent WebM flickers on Lambda. Why and what instead?

Expected answer: Chunks are encoded apart and alpha depends on earlier frames;
use ProRes with alpha or render WebM in one pass locally. File:
`library/d35/code-rendered-video-remotion.md`.

### GD144 (selection)
Brief: 120 variants of an offer film in Arabic and English with exact prices.
Generate or code?

Expected answer: Code (Remotion): text and numbers are exact and variants are
data. Generated text would be wrong in some variants. File:
`library/d35/code-rendered-video-remotion.md`.

### GD145 (core)
Who may use Remotion free?

Expected answer: Individuals, for-profit teams of up to three, non-profits, and
evaluation; others need a company licence. File:
`library/d35/code-rendered-video-remotion.md`.

### GD146 (expert)
Why must a Remotion licence not be assumed for an agency?

Expected answer: Eligibility depends on organisation size; prices and terms
change, so read them on the day; the managing-director agent settles the spend.
File: `library/d35/code-rendered-video-remotion.md`.

### GD147 (selection)
Brief: one title card for one post. Remotion?

Expected answer: No; set it in a design tool or the edit bench; a code project
costs more than it saves. File: `library/d35/code-rendered-video-remotion.md`.

### GD148 (core)
When can layer 2 (beats) be skipped?

Expected answer: For one picture of one subject on a known model; layers 1 and 3
are enough. File: `frameworks/prompt-method.md`.

### GD149 (expert)
What does the layer rule forbid?

Expected answer: Writing in a lower layer what the layer above did not settle.
File: `frameworks/prompt-method.md`.

### GD150 (selection)
Brief: 40 variants of one offer film. Method?

Expected answer: Write the spec as data and vary one field per row; free prose
per variant drifts. File: `frameworks/prompt-method.md`.

### GD151 (core)
Where does a trace start when words were asked of a picture model?

Expected answer: Layer 1, intent; change the ask, not the wording. File:
`frameworks/fault-causes.md`.

### GD152 (expert)
A fault appears in two of three attempts. What does that show?

Expected answer: It is not a seed fault; change the layer or the route. File:
`frameworks/fault-causes.md`.

### GD153 (selection)
Brief: fingers merge in a still. Reroll or change?

Expected answer: Change the pose or shot; hands are a model limit, wording
rarely mends them. File: `frameworks/fault-causes.md`.

### GD154 (core)
What makes an accept row bad?

Expected answer: No result could fail it, such as 'good quality'. File:
`frameworks/accept-rows.md`.

### GD155 (expert)
Who is at fault when a brief line has no row?

Expected answer: The plan, not the reviewer. File: `frameworks/accept-rows.md`.

### GD156 (selection)
Brief: a premium feel is wanted. Row?

Expected answer: Not a row; rewrite as a visible condition or leave to client
confirmation. File: `frameworks/accept-rows.md`.

### GD157 (core)
Which model reads a prompt as a spec with constraints?

Expected answer: GPT Image 2.6. File: `frameworks/picture-prompt-anatomy.md`.

### GD158 (expert)
What is the commonest wasted attempt?

Expected answer: Writing one model's habit into the other. File:
`frameworks/picture-prompt-anatomy.md`.

### GD159 (selection)
Brief: a poster with an exact Arabic price line. First step?

Expected answer: Test the model on the exact line; if it fails, leave room and
set live type. File: `frameworks/picture-prompt-anatomy.md`.

### GD160 (core)
What is chosen before the prompt for a film?

Expected answer: The mode: image to video, reference to video or text to video.
File: `frameworks/film-prompt-anatomy.md`.

### GD161 (expert)
Why never text to video for a true product?

Expected answer: It carries the most drift; the product must come from a still
or reference. File: `frameworks/film-prompt-anatomy.md`.

### GD162 (selection)
Brief: a bottle that must stay exact in a 10 s clip. Mode?

Expected answer: Image to video from the supplied photograph. File:
`frameworks/film-prompt-anatomy.md`.

### GD163 (core)
What four things does every reference have?

Expected answer: A number, a role, what to use, what not to use. File:
`frameworks/reference-roles.md`.

### GD164 (expert)
Why does one reference for everything fail?

Expected answer: It brings the background and pose with the thing. File:
`frameworks/reference-roles.md`.

### GD165 (selection)
Brief: copy the mood of a poster, not its product. Role?

Expected answer: A style reference only, with a do-not-take line for the
product. File: `frameworks/reference-roles.md`.

### GD166 (core)
Which picture fault code is most common?

Expected answer: S4, seams and light that does not match. File:
`frameworks/fault-causes-pictures.md`.

### GD167 (expert)
Why is S8 never fixed by the prompt?

Expected answer: Text and logos are set as live type or supplied marks. File:
`frameworks/fault-causes-pictures.md`.

### GD168 (selection)
Brief: negatives ignored. Fix?

Expected answer: Write what is present, not what is absent. File:
`frameworks/fault-causes-pictures.md`.

### GD169 (core)
Which film code is the most common?

Expected answer: V2, clipping and contact. File:
`frameworks/fault-causes-film.md`.

### GD170 (expert)
Same code in three attempts of one shot. Action?

Expected answer: Stop spending; change the shot or route. File:
`frameworks/fault-causes-film.md`.

### GD171 (selection)
Brief: fire and sparks look wrong. Route?

Expected answer: Shorten the clip or composite a real element, not another
regenerate. File: `frameworks/fault-causes-film.md`.

### GD172 (core)
What is a case row?

Expected answer: A reading of one public sample, stated or inferred. File:
`frameworks/fault-causes-cases-pictures.md`.

### GD173 (expert)
May a case row be quoted to a client as proof?

Expected answer: No; it is a reading, not a test. File:
`frameworks/fault-causes-cases-pictures.md`.

### GD174 (selection)
Brief: need the cause chain, not an instance. Which file?

Expected answer: The picture faults file, not the cases. File:
`frameworks/fault-causes-cases-pictures.md`.

### GD175 (core)
What do the film case rows give?

Expected answer: Sample id, model, fault codes, layer, evidence. File:
`frameworks/fault-causes-cases-film.md`.
