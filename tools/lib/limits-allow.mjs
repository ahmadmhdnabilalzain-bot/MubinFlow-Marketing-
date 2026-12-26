// The limits that stay in tools/lib (LEDGER 4za), each with its real
// reason: read by tools/no-small-limits.test.mjs. A line joins only when
// what breaks without it can be named.
const stays = (why, at) => at.map(([file, has]) => ({ file, has, why }));

export const ALLOW = [
  ...stays('the passage budget a call carries, as retrieve() holds it', [
    ['picked-pages.mjs', 'MAX_CHARS'],
  ]),
  ...stays('the search reader path carries no pool: a short list out and '
    + 'its own prompts in keep it from making or judging', [
    ['reader-prompts.mjs', 'list.length > 12'],
    ['usage.mjs', 'PROMPT_MAX'],
  ]),
  ...stays('provider maximum', [
    ['fal-scribe.mjs', 'MAX_AUDIO_BYTES'],
    ['rerank-client.mjs', 'slice(0, 1500)'],
    ['retrieval-corpus.mjs', 'embedText'],
    ['web-reach-alpha.mjs', 'FRAMES_MAX'],
  ]),
  ...stays('file format: a PNG header is 24 bytes', [
    ['social-genfilm-rules.mjs', 'bytes.length > 24'],
  ]),
  ...stays('file standard: skill front matter', [
    ['frontmatter.mjs', '64'], ['frontmatter.mjs', '1024'],
  ]),
  ...stays('phone load: a measured byte, frame or pixel budget', [
    ['social-motion-files.mjs', 'glbBytes'],
    ['social-motion-files.mjs', 'photoBytes'],
    ['social-motion-files.mjs', 'lottieBytes'],
    ['social-motion-files.mjs', 'riveBytes'],
    ['social-motion-files.mjs', 'clipBytes'],
    ['web-bake-mark.mjs', 'PHONE_MODEL_MAX'],
    ['web-reach-msdf.mjs', 'ATLAS_MAX'],
    ['web-reach-audio.mjs', 'chapters.length > CUES_MAX'],
    ['web-reach-audio.mjs', 'cues.length > CUES_MAX'],
    ['web-runtime/fx/checks.mjs', 'at most 12 pictures'],
    ['web-runtime/fx/fx-check.mjs', 'at most 12 pictures'],
  ]),
  ...stays('file format: filed JSON keeps lines under 80 characters; a '
    + 'long string is split and joined back whole on reading', [
    ['practice-gate.mjs', 'chunks(v)'],
  ]),
  ...stays('layout: wraps or cuts for the screen, nothing is lost', [
    ['site-harden.mjs', '78'], ['web-enums.mjs', 'next.length > 78'],
    ['floor-mend.mjs', 'lines[at].length > 80'],
    ['web-enums.mjs', 'w.length > 78'], ['workflow-gaps.mjs', 'wrapText'],
    ['pool-report.mjs', '78'], ['rules-sweep.mjs', 'const wrap'],
    ['logo-pair.mjs', 'w.slice(0, n)'], ['logo-pair.mjs', 'at(\'ours\')'],
    ['logo-pair.mjs', 'at(\'rival\')'],
    ['site-icons.mjs', 'name.length > 12'],
    ['captions-cues.mjs', 'words.slice(0, i)'],
  ]),
  ...stays('loop and batch bound, against a run without end', [
    ['concept-more.mjs', 'mine.length > MORE_LIMIT'],
    ['concept-more.mjs', '>= MORE_LIMIT'],
    ['social-motion-after.mjs', 'MAX_ROWS'], ['rival-scan.mjs', 'SCAN_MAX'],
    ['capacity-rate.mjs', '4000'],
    ['step-gates.mjs', 'PATCH_LIMIT'],
    ['prompt-set.mjs', 'jobs.length > SET_LIMIT'],
  ]),
  ...stays('owner rule: a quality or design rule, not a size', [
    ['concept-breadth.mjs', 'SCREEN_MAX'], ['ui-bans-rules-e.mjs', '150'],
    ['reframe-path.mjs', 'MAX_LOST'],
  ]),
  ...stays('not in the 4za audit, open: a count of choices for a reader', [
    ['client-questions.mjs', 'MAX_OPTIONS'],
    ['intake-plain.mjs', 'MAX_QUESTIONS'], ['craft-lines.mjs', 'MAX_CRAFT'],
    ['read-back.mjs', 'MAX_WORDS'],
  ]),
  ...stays('a short quote that points at the line, the line itself stands', [
    ['pool-proof-page.mjs', 'words.slice(0, 74)'],
    ['ai-word.mjs', 'o.line.slice'], ['arabic-tools-tier.mjs', 'f.excerpt'],
    ['briefing-gate.mjs', 's.slice(0, 60)'],
    ['seo-geo-g-content.mjs', 'f.text'], ['seo-geo-g-intl.mjs', 'f.text'],
    ['ui-bans.mjs', 't.slice(0, 87)'],
    ['card-text-rules.mjs', 'l.slice(0, 80)'],
    ['word-notes.mjs', 'l.trim().slice(0, 80)'],
    // the comment is kept whole; a lesson's field holds 160
    ['app-lessons.mjs', 'scrub(comment, terms)'],
    // the profile's `why` field holds 400; a longer one is refused there
    ['document-sheet.mjs', 'why.slice(0, 400)'],
  ]),
  ...stays('a provider or tool error body, quoted in an error message', [
    ['fal-scribe.mjs', 'const words ='],
    ['genfilm-proof-doors.mjs', 'r.stderr'],
    ['motion-gemini.mjs', 'const said ='],
    ['motion-gemini.mjs', 'raw.slice'], ['probe-jobs.mjs', 'last.slice'],
    ['live-run-exec.mjs', 'c.text'], ['comment-take.mjs', 'e.message'],
  ]),
  ...stays('our own tools: a report of ours, no order or client', [
    ['bar-fresh.mjs', 'FRESH_TASK_CAP'],
    ['cache-check-live.mjs', 'slice(0, 20)'],
    ['cache-check-live.mjs', 'length > 20'],
    ['pool-audit-contra.mjs', 'c.text'],
    ['pool-audit-rules.mjs', 'EXCLUDED'],
    ['pool-audit.mjs', 'a.text.slice'], ['pool-audit.mjs', 'jacc('],
    ['pool-exam-run.mjs', 'err.message'],
    ['pool-ingest-cli.mjs', 'faults.slice'],
    ['rules-sweep.mjs', 't.length > 400'],
    ['rules-sweep.mjs', 'words: pieces'], ['ledger-scope.mjs', 'CARD_MAX'],
  ]),
  ...stays('search index or ranking: which entries, no words cut', [
    ['hybrid.mjs', 'words.slice(0, k), dense'],
    ['hybrid.mjs', 'fuse([words'], ['knowledge-index.mjs', 'HEADING_MAX'],
    ['knowledge-pool.mjs', 'l.length > 12'],
    ['knowledge-search.mjs', 'text.slice(0, 20_000)'],
    ['knowledge-search.mjs', 'c.word'],
  ]),
  ...stays('reading a page: picks which lines are headings or copy', [
    ['leaders-parse.mjs', '.slice(0, 10)'],
    ['leaders-parse.mjs', 'hit.text'], ['leaders-parse.mjs', 'SKIP_HEAD'],
    ['leaders-parse.mjs', '!l.links'], ['leaders-study.mjs', 'WALL.test'],
    ['retrieval-corpus.mjs', 'Verified'],
    ['rival-scan.mjs', 'l.length > 15'], ['site-build/maker.mjs', '>= 25'],
    ['visual-flow-council.mjs', 'lit.length > 20'],
    ['visual-flow-council.mjs', 'p.length > 20'],
    // which lines are long enough to be missed, none refused
    ['client-docs.mjs', 'wordsOf(l).length > 2'],
    // under it the reader got an error page or an empty shell, not a page
    ['action-gaps.mjs', 'stdout.length > 600'],
  ]),
  ...stays('a search query: a long description is shortened to what a '
    + 'search carries; the order keeps it whole', [
    ['concept-rivals.mjs', 'MAX_WORDS'],
  ]),
  ...stays('untrusted web text: one short sentence an item, so that no '
    + 'passage of a researched page is carried into a prompt', [
    ['web-guide.mjs', 'MAX.text'],
  ]),
  ...stays('the contract maximum of heroTreatment: over it the text goes '
    + 'back to the writer, never cut', [['concept-expand.mjs', 'HERO_MAX']]),
  ...stays('the contract schema maximum for a concept\'s screens', [
    ['concept-expand.mjs', 'SCREENS_MAX'],
  ]),
  ...stays('a floor, not a cut: a quoted guide line long enough to count', [
    ['card-prompt-write.mjs', 'flat(l).length > 15'],
    ['prompt-record.mjs', 'flat(l).length > 15'],
    ['maker-write.mjs', 'l.length > 40'],
  ]),
  ...stays('picks short runs of a study to quote; the study is read whole', [
    ['study-lines.mjs', 's.length <= 120'],
  ]),
  ...stays('a stand-in writer at no cost: which guide lines it quotes', [
    ['card-prompt-write.mjs', 'l.length > 40'],
    ['card-prompt-write.mjs', 'lines.slice(0, 3)'],
    ['prompt-write.mjs', 'l.length > 40'],
  ]),
  ...stays('not a limit: a date, a hash or a binary file header', [
    ['social-order-wiring.mjs', 'toISOString().slice(0, 10)'],
    ['web-shader-kept.mjs', ".digest('hex').slice(0, 24)"],
    ['note-overlap.mjs', 'sha256'], ['order-consistency.mjs', 'sha256'],
    ['spend-rule.mjs', 'uae(Date.now())'],
    ['visual-flow-new-concepts.mjs', 'uae(Date.now())'],
    ['rules-assets.mjs', 'b.length > 24'],
    ['rules-assets.mjs', 'b.length > 10'],
    ['rules-assets.mjs', 'b.length > 30'],
    ['pool-reach.mjs', 'l.length >= 30'], // a line long enough to know
  ]),
  ...stays('the record\'s own field holds 300 (engine status-moves)', [
    ['contact-copy-road.mjs', "asks.join(' | ').slice(0, 300)"],
  ]),
];
