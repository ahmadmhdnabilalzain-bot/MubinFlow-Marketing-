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

By cause, then whether it is red on main; the count is of tests.

### fault: a bare loop run has no job folder for its talk (main: green)

audit-social-rehearsal 1, plan-trace 1, social-languages 1, social-layout 2.

### fault: a scan or list is behind the new code (main: green)

arabic-bypass 1, flow-agent-code 1, model-door 1, order-context 1,
prompt-cache 1, w-door-batch 1, weak-tests 1.

### fault: behaviour; the test says why (main: green)

build-rehearsal 1, pool-exam 1, read-back-default 2, retrieval-rerank 1,
retrieval 2, rules-4up 1, social-guides 1, social-order-rehearsal 1,
website-flow 4.

### fault: behaviour; the test says why (main: not there)

screen-choice 1.

### machine: PostgreSQL refuses to run as root (main: not there)

clean-pool-sheets 1.

### machine: red on main here too, cause not found (main: red)

build-rehearsal 1.
