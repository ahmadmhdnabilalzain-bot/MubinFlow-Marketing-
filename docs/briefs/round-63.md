ROLE: WORKER

# Round 63: the social workflow in code (LEDGER 4ez)

Read CLAUDE.md, then LEDGER 4ez in full: it is the owner's workflow,
twelve steps, for a social-package client. An audit found that most
steps are a document an agent fills from memory, or missing. This
round builds each step as code with tests. Round 64 wires the parts
into the lifecycle and runs one stand-in client through all twelve.

## Rules for every unit

- No paid call and no live key, ever (LEDGER 4ev, 4eg). Every outside
  service sits behind an interface with two adapters: a recorded one
  used by tests, and a live one that is off unless a key is stored.
- Fixtures are written by you: small HTML pages, JSON answers and
  tiny media made with ffmpeg test sources (testsrc, sine). Never
  commit a downloaded page, picture or video.
- The stand-in client is invented: "Nursery Nook", a Dubai online
  shop for baby cribs, cots, changing tables and nursery furniture.
  Invent its rivals too (for example "Little Haven", "Cot & Crib
  UAE"), plus a toy shop and a Saudi shop as wrong answers. No real
  shop, person or account appears anywhere.
- TypeScript, the repo's style: lines at most 80, files about 300
  lines, functions about 30. British spelling. No claim of
  compliance or certification.
- A new package copies the layout of packages/web-read (package.json,
  tsconfig.json, src/, tests/, README.md, vitest). Run
  `pnpm install --frozen-lockfile` first; if you add a package,
  `pnpm install` and commit the lockfile change.
- Checks before you push: `pnpm -C packages/<yours> exec tsc --noEmit`
  and `pnpm -C packages/<yours> exec vitest run` for every package
  you touched, `node tools/check-lines.mjs`,
  `node --test tools/*.test.mjs`.
- Base `claude/r63-base`; push only to `claude/r63-<unit>`; no pull
  request. Time limit 3 hours.
- Report with send_message to session_013JoX2f6CmJZ8tHqNeYqcwr: files
  changed, what each step does now, test count, check results, and
  anything the brief got wrong.

## Shared shapes (copy exactly; round 64 joins them)

```ts
export type PieceKind = "reel" | "motion" | "carousel" | "picture";

/** What one post or reel is, measured. */
export interface PieceMeasures {
  kind: PieceKind;
  durationS: number | null;      // null for stills
  width: number; height: number;
  shots: number;                 // 1 for a still, slides for carousel
  cutsPerMin: number | null;
  transitionKinds: string[];     // "cut", "whip", "match", "zoom"...
  voice: "human" | "synthetic" | "none";
  music: boolean;
  lufs: number | null;
  textOnScreen: boolean;
  arabicText: boolean;
  hookChangeBy2s: boolean;       // picture or sound changes by 2 s
  sharpness: number;             // 0..1, from frames
  motion: number;                // 0..1, mean frame difference
  effects: string[];
  /** 0..10 from the judge, per dimension; see unit A4. */
  judged: Record<Dimension, number>;
}
export type Dimension = "visual" | "transitions" | "voice" |
  "effects" | "animation" | "hook" | "cover";

/** One piece of the month, as planned. */
export interface PieceSpec {
  id: string; kind: PieceKind;
  durationS: number | null; slides: number | null;
  hook: string; cover: string;   // cover: what the first frame shows
  languages: ("ar" | "en")[];
  voice: { gender: "female" | "male"; lang: "ar" | "en" } | null;
  music: boolean;
  beats: { t: number; picture: string; voice: string;
    text: string }[];
}
```

## Units (file sets do not overlap)

### A1 shop-read: the client's website in full (step 1)

Files: new packages/shop-read; packages/web-read may change.
- Read the whole catalogue, not a crawl of ten pages: sitemap
  product URLs first; a Shopify `/products.json` (paged) or a
  WooCommerce Store API answer where the site has one; else a crawl
  of the client's own host with a page limit of 2,000 and robots and
  1 request a second kept.
- Per product: name, URL, category, price and currency, sale price,
  availability (in stock, out of stock, pre-order), images, variants.
  Sources in order: JSON-LD Product and Offer, microdata, Open Graph
  product tags, then the page text. Record the source of each field.
- Offers: sale prices, discount banners, coupon text, free-delivery
  lines, with the page each was seen on.
- Social links: footer and header links to Instagram, TikTok,
  Facebook, X, YouTube, Snapchat, WhatsApp, and JSON-LD `sameAs`.
- Colours and type: use web-capture's brand tokens on the home page
  and two product pages; keep the colours that repeat.
- Output `ClientProfile` (you define it) and a markdown profile:
  what the shop sells by category, counts in and out of stock, price
  bands, current offers, channels, colours, with sources and the date.
- Tests on three fixture shops: Shopify-like, WooCommerce-like, plain
  HTML. Cover out-of-stock, a sale price, a missing price, a variant.

### A2 rival-find: the five rivals (step 2)

Files: new packages/rival-find; packages/public-provider may change.
- Input: the categories and product words of a ClientProfile (take a
  plain object; do not import A1), country "AE".
- Search behind a `SearchProvider` interface (recorded; live off).
  Queries are built from the client's categories, in English and
  Arabic, plus "Dubai", "UAE", and Instagram site searches.
- Same line of business: score each candidate by overlap of its
  product categories with the client's (read the candidate's site
  with a `SiteReader` interface; recorded in tests). A toy shop
  scores low for a furniture client even though both are "baby".
- UAE only: +971 phone, AED prices, UAE address or delivery page,
  .ae domain; record which signals were met. Two signals needed.
- Instagram: find each candidate's handle (site links, search); read
  the profile through public-provider; `verified` is required. Fix
  public-provider so the Instagram profile route returns `verified`
  when the provider gives it, with a test; if the provider cannot,
  say so in the report and mark the field "unknown", never true.
- Rank by niche score, then followers and posting in the last 90
  days. Return the top five with every score and its evidence, and
  the rejected ones with the reason.

### A3 ig-study: every post, every video watched (steps 3, 4, 5)

Files: new packages/ig-study; packages/viewer-frames, viewer-av and
video-tools may change.
- List every post of an account, paging to the end (no 30 or 50
  cap; a safety cap of 2,000 that is reported when hit). Posts,
  reels and carousels, each with date, caption, likes, comments,
  views where given.
- Download each media file behind a `MediaFetcher` interface
  (recorded: fixture files; live: off). Keep files outside git.
- Watch each video: shot boundaries (video-tools shot list or an
  ffmpeg scene filter), one frame per shot plus the first 2 s,
  loudness (ffmpeg ebur128), voice and music presence (behind an
  `AudioReader` interface), on-screen text (behind an `OcrReader`
  interface), and a description per shot behind a `Describer`
  interface (viewer-av's Gemini route is the live one; it must take a
  local file). Fill `PieceMeasures` for every post.
- Account findings: posting rhythm, mix of kinds, repetition (frame
  hashes and caption similarity across posts; a format used more than
  a third of the time is flagged), dull posts (low motion, no hook
  change by 2 s, no voice and no text), faults (blur, clipped audio,
  text cut off), gaps (kinds or topics not used).
- Visual report: markdown with a contact sheet of stills per post
  (an image made with ffmpeg tile) and the findings. One report for
  the client's own account and one per rival.
- Tests on a fixture account of 40 posts with 12 tiny fixture
  videos (two near-duplicates, one silent and static, one with a
  hook change at 1 s).

### A4 beat-gate: better than the client and every rival (step 6)

Files: new packages/beat-gate only.
- Input: `PieceMeasures` for our piece, for the client's recent
  posts and for each rival's, grouped by `PieceKind`.
- For each kind, the bar per dimension is the best of: the client's
  median, and each rival's top quarter. Our piece passes only if,
  on every dimension that applies to its kind, it is strictly above
  the bar, and its technical measures are no worse than the best of
  them (sharpness, loudness within -14 to -9 LUFS for social, size
  at least 1080 wide). Equal fails.
- `judged` scores come from a `Judge` interface: blind pairwise
  comparison of our piece against the bar's piece, each order once,
  per dimension (recorded in tests; live off).
- The gate is required: no measures for the comparison set means
  "cannot pass", never a pass. Output: pass or fail, per dimension
  the bar, ours, the piece that set the bar, and what to fix.
- Tests: equal fails; better on all passes; better on all but one
  fails; missing rival data fails; a still is not judged on voice.

### A5 package-plan: the month's mix, hooks and covers (steps 7, 8)

Files: new packages/package-plan only.
- Three packages: twice a week (9 a month), four a week (17), daily
  (30), as in skills/costing-analyst/examples/package-*.md.
- The mix per package across the four `PieceKind`s, starting from
  those examples, then moved by the study: kinds where rivals are
  weak or the client has a gap get more (take the findings as a
  plain object). Every package has at least one motion piece.
- For each piece: a `PieceSpec` with hook (the first 2 s, written to
  stop the scroll), cover (the first frame, readable at phone size),
  languages, voice, music and beats with times. Beats come from a
  `Writer` interface (an agent in production; recorded in tests);
  the code checks them: beats sum to the duration, a hook beat at
  t=0, voice words fit at about 2.5 words a second, carousel beats
  equal the slides.
- Tests: the three packages give 9, 17 and 30 specs; the study moves
  the mix; a beat list that overruns is refused.

### A6 spec-cost: shots, takes, cost and price (steps 9, 10)

Files: new packages/spec-cost; packages/media-gen may change.
- From a `PieceSpec`: a shot list per beat with size, angle, lens,
  move and seconds (use media-gen's storyboard where it fits), the
  model per shot from media-gen's route table, and takes per shot.
- Coverage: generated seconds are more than film seconds. Per shot
  class, a ratio (hero and product shots 3:1, people 4:1, plates and
  backgrounds 2:1) times the first-pass rate from takes-rate.ts. A
  30 s reel is never priced as six 5 s clips.
- Voice, music and sound effects lines per piece (ElevenLabs prices),
  pictures and carousel slides (picture prices), and edit hours per
  kind with an hourly rate that is an operator setting.
- Cost sheet per piece and per month, from the price tables in
  media-gen (Higgsfield, fal, ElevenLabs); a "from" price is marked
  as a floor on the sheet. Price = cost x 5, rounded up to the next
  AED 10, no minimum (LEDGER 4cl). USD to AED at 3.6725.
- Tests: a 30 s reel needs more generated seconds than 30; a still
  carousel has no video line; the x5 and rounding; a floor is shown.

### A7 money and revisions (steps 11, 12)

Files: packages/engine, packages/queue, packages/worker-service,
packages/marketing (orchestrator, rounds meter, billing services
only), apps/web (client piece page and its route).
- Payment gate: the queue and the orchestrator call `maySpend` before
  any unit that spends; unpaid means held with a reason. Previews:
  the client piece page shows a piece only when the month is paid.
- Revisions per piece: one minor revision (a change to part of the
  piece: voice gender, a word, music, a colour, a cut). A full
  rework (a new idea or new footage) is allowed once per piece and
  only for up to 25% of the package's pieces, rounded down, at least
  one. Anything more is a change order. Count these per month.
- Classify a request as minor or full with rules first and a
  `Classifier` interface for the unclear ones; an unclear request
  goes back to the client with the two choices, never guessed.
- Client piece page: approve, ask for a minor change (with a text
  box and quick choices such as "female voice"), ask for a full
  rework (shows how many are left), each with the count left.
- Tests in each package touched, including: second minor refused;
  rework allowed for 2 of 9, refused for the 3rd; unpaid month holds
  a spending unit and hides previews.
