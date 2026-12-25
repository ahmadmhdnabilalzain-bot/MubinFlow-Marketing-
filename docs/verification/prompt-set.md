# A job's prompts as one set (5bq, 4ty, 4tz)

One write and one reading for up to twenty pictures, a record each; a
record whose quoted lines are refused is asked for again alone.

    node tools/prompt-set.mjs <set.json> --estimate
    node tools/prompt-set.mjs <set.json> [--model id]

Then, in the process that pays, `fileSet(records.prompts)` from
`tools/lib/prompt-set.mjs` before the pictures are asked for, under the
same job number.

The writer's cached text holds the picked model's guide pages, the
realism guide and the lines that bind every film and picture (about
41,000 characters for Nano Banana 3); the brand and brief follow.

The set is then read once by the shared rule reader (5br): the service's
whole `rules` sections, `docs/standards/maker-refusals.md` and the
maker's guides, judged by meaning. Only a prompt with a finding goes back
to the writer and is read again; one still open is refused. Each record's
`rulesHeld` counts the files and lines the reading held. On the single
road (`media_make`) the second reading goes through the whole knowledge
door. The card and concept preview roads are unchanged.

## Estimate, `prompt-set/furniture.json` (five pictures, no call made)

- claude-opus-5-6 writing: 1.17 US dollars, 0.235 a prompt
- the reading is most of it and is paid once a set, so it falls a prompt
  as the set grows

## Not yet run

No live run of this command is filed: no actual cost or output, and the
seat's model is unchanged. The planted break is shown with a stand-in
reader (`tools/prompt-set.test.mjs`), which proves the path, not the
model's judgement.

## Paying for a set prompt (4tz)

A set writer's call carries no pool, so a render names it as its plan and
the job's usage lines must also hold a rule reading that carried the
pool's `rules` sections and passed the very words sent. The gateway
writes both marks on the reading's line (`rules`, `read`, `passed`).
Records written before these marks are refused; read them again, writing
nothing anew, in the same jobs folder:

    node tools/prompt-set.mjs <set.json> --reread <records.json>

`node tools/prompt-pair-scenario.mjs`, on the five filed furniture
records, stand-in reader and vendor:

- as filed: 5 refused, "no rule reading of a set prompt in this job"
- reread: 5 passed, 37 files and 7,344 lines held
- each with words added after the reading: 5 refused
- each as read: 5 paid; vendor calls that went out: 5
