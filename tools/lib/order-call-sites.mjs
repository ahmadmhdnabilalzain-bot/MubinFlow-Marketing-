// Where Claude is asked on an order (LEDGER 4px, 4ol): each call site
// builds its input from the one order context (order-context.mjs), and
// a test fails if a file asks Claude and is in neither list. `needle`:
// the text that proves the site reads the context.
export const ORDER_CALL_SITES = [
  { file: 'tools/lib/change-picture.mjs', call: 'change picture pick',
    needle: 'orderAsk(c.judge.ask ?? claudeAsk, c.file)' },
  { file: 'tools/lib/opening-talk.mjs', call: 'opening talk',
    needle: 'orderAsk(deps.ask ?? claudeAsk' },
  { file: 'tools/lib/adjust-check.mjs',
    call: 'adjustment check and its talk',
    needle: 'orderAsk(c.opts.ask ?? claudeAsk, c.file)' },
  { file: 'tools/lib/hand-over.mjs', call: 'hand-over confirmation',
    needle: 'orderAsk(claudeAsk, file)' },
  { file: 'tools/lib/site-used.mjs', call: 'source use and its talk',
    needle: 'orderAsk(claudeAsk, ctx.file)' },
  { file: 'tools/lib/studies-choice.mjs', call: 'studies chosen',
    needle: 'orderContext(ctx.order)' },
  { file: 'tools/lib/website-interaction.mjs', call: 'interaction plan',
    needle: 'orderContext(ctx.order)' },
  { file: 'tools/lib/make-concept-run.mjs', call: 'review and bench',
    needle: 'orderContext(order)' },
  { file: 'tools/lib/make-concept-run.mjs', call: 'blind bench',
    needle: 'benchTask(items, orderContext(order))' },
  { file: 'tools/lib/concept-wire.mjs',
    call: 'concept wire seats (input is wireCtx: the order context)',
    needle: 'study: ctx.study, brief: ctx.brief' },
  { file: 'tools/lib/make-concept.mjs', call: 'maker start',
    needle: 'orderContext(order)' },
  { file: 'tools/lib/make-preview.mjs', call: 'writer and floor judge',
    needle: 'withPool(orderContext(order)' },
  { file: 'tools/lib/visual-flow-council.mjs', call: 'council seats',
    needle: '${orderContext(order,' },
  { file: 'tools/floor-gate.mjs', call: 'floor judge',
    needle: 'withContext(judge, a.context)' },
  { file: 'tools/floor-all.mjs', call: 'floor judge',
    needle: 'orderAsk(raw, a.order)' },
  { file: 'tools/floor-social.mjs', call: 'social floor judge',
    needle: 'orderAsk(raw, a.order)' },
  { file: 'tools/cd-judge.mjs', call: 'rubric judge',
    needle: 'orderAsk(raw, a.order)' },
  { file: 'tools/concept-bench.mjs', call: 'blind bench (command)',
    needle: 'orderAsk(raw, a.order)' },
  { file: 'tools/lib/approval-seats.mjs', call: 'approval seats (4rd)',
    needle: 'orderAsk(call, order)' },
  { file: 'tools/lib/social-pictures.mjs', call: 'picture prompt writer',
    needle: 'orderAsk(claudeAsk, d.order)' },
  { file: 'tools/social-order-live.mjs', call: 'social copywriter (loop)',
    needle: 'orderAsk(claudeAsk, orderFile)' },
  { file: 'tools/lib/logo-ports-order.mjs', call: 'logo order agents',
    needle: 'orderAsk(raw, orderFile)' },
  { file: 'tools/lib/logo-symbol-ports.mjs', call: 'logo symbol seats',
    needle: 'orderAsk(net, orderFile)' },
  { file: 'tools/lib/website-makers.mjs', call: 'picture makers',
    needle: 'orderContext(ctx.order)' },
  { file: 'tools/lib/opening-receipt.mjs', call: 'opening receipt',
    needle: 'orderContext(ctx.order)' },
  { file: 'tools/lib/website-build-maker.mjs', call: 'build maker',
    needle: 'orderContext(ctx.order)' },
  { file: 'tools/lib/motion-write.mjs',
    call: 'motion writers\' one seat (scene, film script, model)',
    needle: 'withOrderTold(ctx, c)' },
  { file: 'tools/lib/website-motion-maker.mjs', call: '3D scene writer',
    needle: 'orderContext(ctx.order)' },
  { file: 'tools/lib/site-seat.mjs', call: 'website document writers',
    needle: 'sharedTask(ctx, spec)' },
  { file: 'tools/lib/gen-loop-chat.mjs', call: 'chat review (4ty)',
    needle: 'orderAsk(raw, o.orderFile)' },
  { file: 'tools/lib/prompt-write.mjs',
    call: 'maker prompt writer and its second reading (5bq)',
    needle: 'orderContext(order)' },
  { file: 'tools/media-review.mjs', call: 'media review',
    needle: 'orderAsk(claudeAsk, a.order)' },
  { file: 'tools/lib/second-read.mjs',
    call: 'second read (the brief is the order\'s shared brief)',
    needle: "brief: c.brief ?? ''" },
];

const LIB = 'builds the library\'s own packs and pictures, not an order';
export const NOT_ON_AN_ORDER = [
  { file: 'tools/lib/claude-run.mjs',
    why: 'the plain run itself; its callers bring the order' },
  { file: 'tools/claude-seat.mjs',
    why: 'the seat command: its caller writes the task, order and all' },
  { file: 'tools/social-briefing-ask.mjs',
    why: 'the briefing proof\'s own harness calls: no client order' },
  { file: 'tools/lib/open-talk-testkit.mjs',
    why: 'the stand-in for the model in the talk tests: no real call' },
  { file: 'tools/lib/talk-shelf.mjs',
    why: 'the ruler of a talk reads only what the two sides said; it '
      + 'writes nothing for the order' },
  { file: 'tools/lib/copy-review-command.mjs',
    why: 'one paid review of pages already filed, judged from each '
      + 'product\'s filed facts; it scores and writes nothing for the '
      + 'order' },
  { file: 'tools/lib/screen-choice-command.mjs',
    why: 'screens are read against the signed brief\'s stock line; the '
      + 'blind reader goes by the picture alone, so no order context' },
  { file: 'tools/lib/judge-talk.mjs',
    why: 'a ruling and its receipt read only the talk\'s own words, which '
      + 'come from calls already made with the order context' },
  { file: 'tools/lib/interaction-trial.mjs',
    why: 'the director sees filmed frames and the plan made from the '
      + 'order context; it scores and writes nothing for the order' },
  { file: 'tools/lib/own-module-step.mjs',
    why: 'the writer is given one need and the plan, made from the '
      + 'order context; the review sees only that need and its code' },
  { file: 'tools/lib/sector-bar-seats-testkit.mjs',
    why: 'a proof that the bar reaches the seats, its model a stand-in' },
  { file: 'tools/lib/bed-cast-seat.mjs',
    why: 'it picks one licensed track for the approved script; it writes '
      + 'nothing of the order' },
  { file: 'tools/lib/voice-cast-seat.mjs',
    why: 'it picks one voice row for the character the prepared list, '
      + 'written from the order, names; it writes nothing of the order' },
  { file: 'tools/lib/document-read.mjs',
    why: 'it reads a client\'s document into their profile, which the '
      + 'order context then carries; it makes nothing for an order' },
  { file: 'tools/lib/usage.mjs',
    why: 'the meter: its own ask only researches a missing guide' },
  { file: 'tools/lib/guide-audit.mjs',
    why: 'it checks a missing guide after the order; it makes no work' },
  { file: 'tools/lib/actions-scan.mjs',
    why: 'it reads call sites for their actions and asks nothing' },
  { file: 'tools/lib/build-match-command.mjs',
    why: 'the judge sees the built page beside the approved picture and '
      + 'reports differences; it writes nothing for the order' },
  { file: 'tools/lib/card-deps.mjs',
    why: 'it hands the live seam to the card steps and asks nothing; '
      + 'cards-command, card-preview-command and the flow\'s make ask' },
  { file: 'tools/lib/past-seats.mjs',
    why: 'it compares model names (servedAs) and asks nothing' },
  { file: 'tools/lib/card-preview-command.mjs',
    why: 'the reader sees one finished picture and the facts it must '
      + 'show, and reports faults; it writes nothing for the order' },
  { file: 'tools/lib/study-claude.mjs',
    why: 'the study reads a public profile before any order exists (the '
      + 'form step of 4uk); its input is the profile, not the order' },
  { file: 'tools/lib/social-seat-guides-cases.mjs',
    why: 'test cases: the model is stood in and no order is worked on' },
  { file: 'tools/social-film-board.mjs',
    why: 'the script writer is given the order\'s confirmed brief and '
      + 'ideas on file from its records, not the order context' },
  { file: 'tools/lib/people-read.mjs',
    why: 'the adults-only reading sees one picture prompt and nothing '
      + 'else, so nothing of an order can sway its answer' },
  { file: 'tools/lib/social-direct.mjs',
    why: 'the director is given the piece\'s filed brief, its words and '
      + 'what the review saw, by its caller; not the order itself' },
  { file: 'tools/lib/film-bar-door.mjs',
    why: 'the bar talk is about one finished film and the lines of the '
      + 'bar, both handed to the seat; no order field bears on the ruling' },
  { file: 'tools/lib/social-order-wiring.mjs',
    why: 'the writer is given the order\'s confirmed brief (business, '
      + 'sector, goals, tone) from its records, not the order context' },
  { file: 'tools/lib/gen-loop-session.mjs',
    why: 'the review is shown the run\'s own first message, which '
      + 'carries the order context' },
  { file: 'tools/lib/gen-loop-scan.mjs',
    why: 'the loop\'s scan names the seat command in a pattern; it asks '
      + 'nothing' },
  { file: 'tools/lib/client-flow-commands.mjs',
    why: 'the read-back seat sees only the signed brief and its '
      + 'amendments, never the order context, by design' },
  { file: 'tools/lib/floor-run.mjs',
    why: 'shared helpers of the floor tools; they ask nothing themselves' },
  { file: 'tools/lib/cards-command.mjs',
    why: 'the card path\'s idea step reads the concept sheet only, by '
      + 'design: no order context, packs or lessons (4yg)' },
  { file: 'tools/lib/concept-talk.mjs',
    why: 'a seat hears the faults and turns of one talk on a document '
      + 'already made; it writes nothing for the order' },
  { file: 'tools/lib/concept-distinct-paid.mjs',
    why: 'the blind pairwise judge sees two concepts\' fields and no '
      + 'order context, by design (4rf)' },
  { file: 'tools/lib/reference-consumers.mjs',
    why: 'a list of paid calls the references check scans for' },
  { file: 'tools/lib/bar-fresh.mjs',
    why: 'the blind bar test: a fresh model sees only the site and the '
      + 'client\'s own words, and no order context, by design (4qn)' },
  { file: 'tools/lib/bar-judge.mjs',
    why: 'the blind bar comparison: sets are shuffled and stripped of '
      + 'every mark of their maker, so no order context may reach it' },
  { file: 'tools/seat-sees-website-live.mjs',
    why: 'a live proof run of one page for a made-up client; it '
      + 'delivers nothing and its asks are the recording seat\'s' },
  { file: 'tools/web-orders-live.mjs',
    why: 'a live proof run for made-up clients; it delivers nothing' },
  { file: 'tools/web-reach-bake-live.mjs',
    why: 'a live proof run for a made-up client; it delivers nothing' },
  { file: 'tools/lib/door-ab-run.mjs',
    why: 'the door A/B measurement runs on test answers, not an order (4vh)' },
  { file: 'tools/lib/live-run-exec.mjs',
    why: 'the live harness asks on the owner-held gap rows, not an '
      + 'order (4sm)' },
  { file: 'tools/lib/live-run.mjs',
    why: 'the live harness plan; its calls are in live-run-exec.mjs, '
      + 'off any order' },
  { file: 'tools/lib/pool-exam-run.mjs',
    why: 'a pool exam case sits through the knowledge door; no order '
      + 'exists (4tz)' },
  { file: 'tools/lib/people-door.mjs',
    why: 'the picture writer gets the prompt its caller built for one '
      + 'AI character; it is not given the order itself (4vy)' },
  { file: 'tools/lib/social-genfilm-ports.mjs',
    why: 'the film prompt writer is given the prompt its caller built '
      + 'from the confirmed brief and the one character; the order is '
      + 'only an id here, never the order itself (4vy)' },
  ...['cursors-beat', 'effects-beat', 'interface-beat', 'logo-beat',
    'mockup-beat', 'pack-beat', 'shaders-beat', 'templates-beat',
    'props-judge', 'scenes-judge', 'effects-imagery-judge'].map((n) => ({
    file: `tools/${n}.mjs`, why: LIB })),
];
