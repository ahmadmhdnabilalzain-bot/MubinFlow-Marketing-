# Scenarios (Higgsfield model and tool choice): generation-specialist

Each scenario gives the full input. The agent under test has only the pack
(`frameworks/higgsfield/`, `sample-patterns.md`, the cookbook). All
clients are fictional. Numbered HF1 to HF12. They test that the agent
picks the right model or tool, sets it, and writes a prompt that meets the
bar.

## Scenario HF1: nine shots in one pass

Client: Rimal Roastery. A 40-second brand film, nine shots, one barista
and one roaster in the same room throughout, with sound. Pick the model
and mode, give the settings, write the prompt blocks, and say what you
prove first and what the estimate rests on.

## Scenario HF2: the real tin

Client: Daleel Home Care. A 15-second 9:16 ad for a real product (three
photographs held), sound on, no words on the product. Pick the model, mode
and references with roles, settings (resolution, bitrate), the order of
drafts, and how the real packshot is kept true.

## Scenario HF3: Arabic headline

Client: Rimal Roastery. A 4:5 poster picture: a hand holding a cup, with
the Arabic line "قهوة طازجة" large across the top. Say which model makes
the picture, who makes the words, and the prompt data for the picture.

## Scenario HF4: a new person, then the same person

Client: Daleel Home Care. A new adult technician character for a
campaign: first one still, then the same person in eight stills and two
films. Say the models in order, how identity is held, what consent and
records are needed, and the settings that matter.

## Scenario HF5: a brand vector

Client: Rimal Roastery. A set of six simple icons in the brand's three
hex colours, and the logo on a mock-up. Pick the models, the model type,
the colour inputs, and say how the real logo is placed.

## Scenario HF6: cut-out

Client: Daleel Home Care. A real bottle photograph must be cut out and
placed on three generated scenes. Compare Higgsfield's background remover
with our own cut-out; say how you decide and what you claim today.

## Scenario HF7: one fault in a good shot

A 12-second accepted-looking shot has the wrong light (flat, midday) and a
stray sign on the wall; the rest is right. Say whether you regenerate or
edit, which tool and mode, its limits, and the proof you keep.

## Scenario HF8: a small photograph

Client: Rimal Roastery. A 900-pixel photograph of the founder is wanted as
an A3 print. Pick the tool and variant, the settings, and the checks; say
what it cannot repair.

## Scenario HF9: nine by sixteen from sixteen by nine

Client: Daleel Home Care. A finished 20-second 16:9 film must also run
9:16. Choose between reframe and regeneration, and say how you check
each shot.

## Scenario HF10: spokesperson

Client: Rimal Roastery. A 20-second talking-head from one approved still
and a recorded Gulf Arabic voice-over. Pick the route (model or lip-sync
tool), the inputs, the language limits, and the checks on the mouth.

## Scenario HF11: ad variants

Client: Daleel Home Care. One winning 25-second ad (ours, cleared) must
become variants with a new opening and a new call to action for two
audiences. Pick the tool and mode, the inputs, the charge logic, and the
checks.

## Scenario HF12: 4K

The client asks for 4K delivery of a 12-second product film. The model
page and the catalogue show a 4k option for Seedance 2.5; the API price
page says up to 1080p. Say what you do before promising 4K, and the
fall-back.
