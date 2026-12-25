# Red tools tests on the loop side

Head 38340093bc (claude/w-talks-h), main 918e661a94, 25 December 2026.
Each file in its own process, run the repository's way
(`node tools/tmp.mjs --tsx node --test <file>`) with no road to a paid
service. The whole suite (1,371 files) ran at 77ee89c982; the files red
then, and leg 1, ran again at this head. Test files added in between are
not covered. No "base" run: no commit or names were given for it.

## Gone once the machine was set up

Not faults of the code: `hunspell`, `espeak-ng`, the `tools/py` requirements
(`pysubs2`, OpenCV) and the studio assets (`npm run assets`). They were
behind arabic-dict, captions, captions-wiring, reframe, genfilm-assemble and
alpha-prores. CI must install them.

store-replay and review-expand are green here only with share D's replay
mend of consults kept before talks had turns.

## Still red

| file | test | main | cause |
| --- | --- | --- | --- |
| arabic-bypass | 4me: no client-facing Arabic in co | green | fault: a scan or list is behind the new code |
| audit-social-rehearsal | a rehearsal does not write to the  | green | fault: a bare loop run has no job folder for its talk |
| build-rehearsal | 4mn: a held review, or any model t | green | fault: 'the Arabic gate changed or refused word |
| build-rehearsal | 4wa: the working lines carry Arabi | red | machine: red on main here too, cause not found |
| clean-pool-sheets | PostgreSQL: kept apart from client | not there | machine: PostgreSQL refuses to run as root |
| flow-agent-code | the real chart: every node has age | green | fault: a scan or list is behind the new code |
| model-door | the scan finds no call site that b | green | fault: a scan or list is behind the new code |
| order-context | 4px: every file that asks Claude i | green | fault: a scan or list is behind the new code |
| plan-trace | retrieved: the writer keeps the se | green | fault: a bare loop run has no job folder for its talk |
| pool-exam | six services, 10 to 15 cases each, | green | fault: website + actual - expected + [ |
| prompt-cache | the scan: a path that files empty  | green | fault: a scan or list is behind the new code |
| read-back-default | read-back: an order on a signed in | green | fault: The input did not match the regular expr |
| read-back-default | a planted bypass is caught: no fla | green | fault: The input did not match the regular expr |
| retrieval-rerank | the step is searched once; its rec | green | fault: Expected values to be strictly deep-equa |
| retrieval | 4vc: the maker's sections go on it | green | fault: Expected values to be strictly deep-equa |
| retrieval | a record with no sections is not h | green | fault: Expected values to be strictly deep-equa |
| rules-4up | 4uq: every new w- brief mentions l | green | fault: Expected values to be strictly deep-equa |
| screen-choice | no record, or no stranger who got  | not there | fault: The input did not match the regular expr |
| social-guides | planted: the loop writer sends the | green | fault: 'The "string" argument must be of type s |
| social-languages | the prompts of an English order ne | green | fault: a bare loop run has no job folder for its talk |
| social-layout | planted: the held review stops the | green | fault: a bare loop run has no job folder for its talk |
| social-layout | the owner's lift for social-design | green | fault: a bare loop run has no job folder for its talk |
| social-order-rehearsal | the order runs from intake to deli | green | fault: Social order 1, rehearsal on stand-ins ( |
| w-door-batch | the strategy statements script met | green | fault: a scan or list is behind the new code |
| weak-tests | the repository has no new one and  | green | fault: a scan or list is behind the new code |
| website-flow | a step with an open blocking point | green | fault: Expected values to be strictly deep-equa |
| website-flow | a note never blocks; a closed poin | green | fault: Expected values to be strictly deep-equa |
| website-flow | a record without the order file ve | green | fault: Expected values to be strictly deep-equa |
| website-flow | the flow tool refuses a step out o | green | fault: Expected values to be strictly deep-equa |
