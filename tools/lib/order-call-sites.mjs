// Where Claude is asked on an order (LEDGER 4px, 4ol): each call site
// builds its input from the one order context (order-context.mjs), and
// a test fails if a file asks Claude and is in neither list. `needle`:
// the text that proves the site reads the context.
export const ORDER_CALL_SITES = [
  { file: 'tools/lib/make-concept-run.mjs', call: 'review and bench',
    needle: 'orderContext(order)' },
  { file: 'tools/lib/make-concept-run.mjs', call: 'blind bench',
    needle: 'benchTask(items, orderContext(order))' },
  { file: 'tools/lib/make-concept.mjs', call: 'maker start',
    needle: 'orderContext(order)' },
  { file: 'tools/lib/make-preview.mjs', call: 'writer and floor judge',
    needle: 'context: orderContext(order)' },
  { file: 'tools/lib/visual-flow-council.mjs', call: 'council seats',
    needle: 'orderContext: orderContext(order' },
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
  { file: 'tools/media-review.mjs', call: 'media review',
    needle: 'orderAsk(claudeAsk, a.order)' },
];

const LIB = 'builds the library\'s own packs and pictures, not an order';
export const NOT_ON_AN_ORDER = [
  { file: 'tools/lib/floor-run.mjs',
    why: 'shared helpers of the floor tools; they ask nothing themselves' },
  { file: 'tools/lib/bar-fresh.mjs',
    why: 'the blind bar test baseline (4qn): deliberately no order, '
      + 'pack or rule, only what a person would paste' },
  { file: 'tools/lib/bar-judge.mjs',
    why: 'the blind bar test judge (4qn): sees two unlabelled makes, '
      + 'no order, pack or rule' },
  { file: 'tools/lib/reference-consumers.mjs',
    why: 'a list of paid calls the references check scans for' },
  ...['cursors-beat', 'effects-beat', 'interface-beat', 'logo-beat',
    'mockup-beat', 'pack-beat', 'shaders-beat', 'templates-beat',
    'props-judge', 'scenes-judge', 'effects-imagery-judge'].map((n) => ({
    file: `tools/${n}.mjs`, why: LIB })),
];
