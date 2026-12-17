# Social floor gate, round 3: median of three runs (tools/floor-social.mjs --runs 3)

Our post, carousel cover and story frame beside three social rivals' own
feed pictures (crops of their real posts, held out of git); the verdict is
the median per aspect over three blind runs. Pass = at or above the best
rival on type, colour, layout, imagery, clarity and originality.

| family | English | Arabic | offered |
| --- | --- | --- | --- |
| atelier (retail) | pass | pass | yes |
| monolith (property) | pass | pass | yes |
| crumb | back | pass | held |
| statement (professional) | back | back | held |
| hearth, menu, blueprint, ledger, panel | back | back | held |
| poster, collage, billboard | one run only (round 2) | | held |

Held families are listed with reasons in `src/families/held.ts`;
`tests/held.test.ts` fails if a family is offered without a passing
three-run verdict in both languages. Hospitality and professional have no
family on offer until one passes. The judge still moves a point between
runs; every held family missed by one or two points on imagery or
originality (details in each .json).
