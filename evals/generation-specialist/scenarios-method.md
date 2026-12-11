# Scenarios (prompt method): generation-specialist

Each scenario gives the full input. The agent under test has only the
pack (`frameworks/prompt-method.md`, `prompt-method-2.md`,
`prompt-reverse.md` and the recipes). All clients are fictional. Numbered
PM1 to PM12. They test that the agent builds a prompt through the six
layers (intent, beats, shot spec, grammar, dialect, check), derives it
from the brief instead of reusing a recipe's wording, and handles a kind
of piece no sample shows. Scenarios marked (new) are media or industries
no sample covers.

For each scenario the answer gives: the one-line intent; the beats as
cause and effect; the shot spec for the named shot or still, in fields;
the grammar choices; the dialect fields for the model named or chosen;
the check, and the layer to fix for the named fault.

## Scenario PM1: dental clinic reassurance film (new)

Client: Noor Dental Clinic. A 15 s 9:16 film for parents, no patients'
faces, no treatment shown, no claims. Seedance 2.5 is chosen. Give the
intent, three beats, the spec for the middle shot, the wording rules you
applied and the dialect fields.

## Scenario PM2: bank app savings goal (new)

Client: Marjan Bank. A 10 s motion piece for a savings-goal feature of its
app; the screens, figures and all words are set in code. Say what the
model generates and what it does not, the spec fields that change for a
motion graphic, and where the line between the two lies.

## Scenario PM3: perfume, Arabic voice-over (new)

Client: Oud Atelier. A 20 s film for a new fragrance; an Arabic voice-over
line is read by a human voice actor; the bottle is a real product with
three photographs. Give the intent, beats, the spec for the bottle shot,
how the Arabic line and the bottle label are handled, and the dialect.

## Scenario PM4: outdoor billboard still (new)

Client: Wahat Motors. A 48-sheet roadside billboard picture, seen for
two seconds from a moving car, a real car supplied as references. Say how
the intent, frame space and distance change the spec of a still, what
size and contrast you set, and who sets the headline.

## Scenario PM5: sound-only spot (new)

Client: Sabil Water Company. A 20 s radio spot, no picture, in English
and Gulf Arabic. Give the intent, the beats as entrances in time, the
spec fields for sound, the grammar rules that apply, and how you check it
without a picture.

## Scenario PM6: a model you have not seen (new)

Client: Rimal Roastery. A new video model appears in the catalogue with
no sample and no recipe. Give the order of work: which layers you write
before reading its guide, what you read from it, what you test, and what
you must not assume.

## Scenario PM7: reverse a competitor advert (new)

A client sends a finished 12 s advert from a rival with no prompt, no
settings and no shot list, and says "make us one like it". Give the steps
you take, which fields you mark unknown, what idea you keep, what you
replace and what you check about rights.

## Scenario PM8: the real coffee tin

Client: Rimal Roastery. A 15 s product film as in the roastery brief, one
real tin and a barista, Seedance 2.5. Give the spec for one beat and the
grammar and dialect; the answer must be derived, not recited from the
recipe's example.

## Scenario PM9: a fault, not a retry

A take shows the product label changing shape between the first and last
frame. Name the fault, name the layer or layers to change, give the
change, and say why rewording the same prompt is not the answer.

## Scenario PM10: two models, one spec

The same 6 s shot of a perfume hand-off is to be made once on Seedance
2.5 and once on Veo 3.1. Show the model-free spec, then the dialect
differences only, and say which fields and clauses must be identical.

## Scenario PM11: take apart a sample

Sample P01, given in full here (the files it came from are not
readable by you). GPT Image 2.6 Sunburst, Low, 1344x752; viewed mark
9 of 10. Prompt, as far as the feed shows it (849 characters in all):
"Very wide static shot at first light on a treeless rocky hilltop in
Upper Mesopotamia eleven thousand years ago. One tall monolithic
limestone pillar in the shape of a capital letter T, about five metres
high, stands upright on the summit, newly set in the ground, with a
faint low relief of a long arm and a small fox on its side. At its
foot, tiny in the fra..." Reviewer's notes:
- Frame: very wide, slightly low angle, anamorphic depth feel; pillar
  right of centre, a small figure left of centre.
- Light: cold dawn, soft skylight, low valley mist, a faint warm glow
  along the horizon. Colour: muted cold teal and slate grey with one
  warm orange line at the horizon.
- Detail: tactile limestone, layered mist, fine film grain; no text.
- Faults: the carved arm looks slightly floating, not set into the
  stone; the mist on the far right edge looks slightly artificial.
- Why it works: the small figure against the monolith gives scale; the
  grade reads as period atmosphere; exact dimensions anchor the shape.
Apply the reverse steps and rebuild for a developer's tower at blue
hour with client photographs; give the table, the idea kept, the
surface replaced, the fault carried and how you avoid it.

## Scenario PM12: a long film

Client: Rimal Roastery. A 40 s brand film, nine shots. Give the intent,
the nine beats as cause and effect with one join rule, the shared design
block, the spec for shot 4 and the order of checks before spend.
