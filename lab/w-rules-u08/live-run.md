# U08 live run, 2026-12-17

## creator-price.mjs, realistic UAE cases (4ga, 4gc, 4hp)
$ node skills/quality-reviewer/scripts/creator-price.mjs 300
{"creator":300,"margin":60,"client":360}
payout column: state due on success or as it stands
$ node skills/quality-reviewer/scripts/creator-price.mjs 1200
{"creator":1200,"margin":240,"client":1440}
payout column: state due on success or as it stands
$ node skills/quality-reviewer/scripts/creator-price.mjs 4000
{"creator":4000,"margin":800,"client":4800}
payout column: state due on success or as it stands
$ node skills/quality-reviewer/scripts/creator-price.mjs 12000
{"creator":12000,"margin":2400,"client":14400}
payout column: state due on success or as it stands
$ ... --shoot 800 450 250  (restaurant: session, extra location, retouching)
{"lines":1500,"margin":300,"client":1800}
payout column: state due on success or as it stands

## runtime.json Opus set (4hg, 4fn, 4fr)
opus: managing-director, account-manager, client-onboarding, creative-director, graphic-designer, generation-specialist, sound-designer
sonnet: 24 agents; haiku: 0

## rules-u08 tests
ok 1 - 4fn: CLAUDE.md and HANDOVER.md hold the worker rules
ok 2 - 4fn: dropping "up to 20" or "never fast mode" is caught
ok 3 - 4fn: no brief asks for the fast mode
ok 4 - 4fr: runtime.json holds no Haiku off a mechanical seat
ok 5 - 4fr: Opus is for the named set; every other agent is Sonnet
ok 6 - 4fr: HANDOVER.md keeps "Haiku for mechanical work"
ok 7 - 4hg: the Opus set is these seven and the runner note says so
ok 8 - 4fl: the lead step "check the toolbox" stays, with its order
ok 9 - 4fo: HANDOVER.md tells the lead to report only when done
ok 10 - 4fv: HANDOVER.md keeps the order, and the gate is closed
ok 11 - 4fk: no mark sheet or marking key is tracked in this repository
ok 12 - 4fk: HANDOVER.md records the Sonnet markers and the private repo
ok 13 - 4ga/4gc: the creator and shoot prices are flat 20 per cent
ok 14 - 4fq: no pack or agent gains a mention of another country
# pass 14
# fail 0
