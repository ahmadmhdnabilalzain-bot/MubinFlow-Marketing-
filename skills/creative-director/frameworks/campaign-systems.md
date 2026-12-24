# Framework: campaign systems at scale

Verified: 2026-12-10

## When to use it, and when not

Use it when one idea must live in more than about twenty live pieces:
many placements, languages, offers, products, cities or weeks, or when
the platform generates variants itself. Use it before the first piece
is made, because a kit built after the fact is a clean-up.

Do not use it for a one-off film, a launch with three assets, or an idea
that is not yet proven. A system around a weak idea produces a lot of
weak work quickly. Test the idea first
([testing](../playbooks/creative-testing.md)).

## The parts

A campaign system has a master idea and five modules. Each module is
fixed, flexible or free, and the kit says which.

1. **Master idea.** One line, plus the device that carries it
   ([direction](../playbooks/creative-direction.md)). Fixed.
2. **Key visual system.** Not one key visual: the rules that make any
   frame recognisable. Grid and safe zones, the hero crop of the
   subject, light and colour grade, where the logo and the offer sit,
   the frame count. Fixed rules; flexible content.
3. **Copy patterns.** Three to six sentence shapes with slots, for
   example "[Product] [verb] [proof] in [time]". Each pattern says its
   job (hook, proof, offer, call to action), its length per placement
   and its Arabic equivalent written as a pattern, not a translation
   ([type](typography-arabic-latin.md) for line breaks). The copywriter
   writes the patterns at scale; you set the system.
4. **Motion language.** The verbs of movement (what enters, how fast,
   what never moves), the sound logo, the first-second rule, the
   end card. Fixed for brand recognition ([motion
   design](../../motion-design/SKILL.md)).
5. **Templates.** Layered files with locked and open layers, built by
   the designer (the graphic designer
   owns the build). Locked: logo, grid, grade, legal line. Open: image,
   headline, offer, price, language.
6. **Variation rules.** What may change and by how much (below).

Fixed means a person cannot change it; flexible means chosen from a
list; free means the maker decides inside the brief. If everything is
flexible there is no system, only a mood board. [judgment]

## Variation rules

1. **Vary one variable at a time per test cell** (hook, offer, image,
   or language), never all four; otherwise results cannot be read
   ([measurement](../../measurement/SKILL.md), test statistics).
2. **Set the drift limit.** Three fixed distinctive assets must be on
   every piece ([assets](distinctive-assets.md)). A piece missing one
   fails review, whatever its performance. Done when the kit lists the
   three.
3. **Cap the live set.** Fewer, better: a system can make 400 variants;
   budget only reads 10 to 30 of them. Cap live variants at what the
   budget can read, a rule of thumb being enough spend per variant to
   reach a decision (state the test's sample need from
   [measurement](../../measurement/SKILL.md)). Beyond that, extra
   variants only add review cost. [judgment]
4. **Retire by rule.** A variant leaves when it fatigues or fails its
   threshold, not when someone tires of it; the rule is written in the
   kit.
5. **Language is a variant dimension, not a layer.** Pieces use the
   languages the client chose for the order (5bf). Where those are both,
   the Arabic and English versions are authored in parallel from the same
   pattern; the Arabic layout is its own check, not a flipped English file
   ([UAE angle](../uae.md)).

## Naming and versions

Every file name carries what a person needs to find and retire it
without opening it. Pattern (one line, kebab-case, no spaces):

`<client>_<campaign>_<pattern>-<variant>_<placement>_<lang>_v<n>`

for example `rimal_fresh-roast_proof-a_reels-9x16_ar_v3`.

- Placement and ratio come from the platform, not the designer's
  taste.
- The version number changes only when the content changes; a
  re-export is the same version. A changed version retires the old one
  in the same register entry.
- One register (a sheet) lists every live asset: name, variable tested,
  date live, owner, rights end date, review decision. Done when the
  ad account's ad names match the register character for character, so
  results join to creative without guessing
  ([UTM](../../measurement/SKILL.md)).
- A version is signed once. A resize is not a new idea but is a new
  check (safe zones, Arabic line breaks).

## Dynamic and feed-based variants

These are variants made by software from your parts. You approve the
parts and the rules; you cannot approve every output. So approve the
space of outputs.

- **Catalogue and feed ads** join a template to product rows. Fix:
  grid, logo, price style, badge rules. Test the worst row, not the
  best: the longest product name in Arabic, the product with no
  second image, the price with four digits and a discount. Done when
  the worst ten rows are rendered and signed.
- **Overlays from data** (price, discount) are claims. A price shown
  must match the live price at the moment of delivery; the feed owner
  is named in the brief. A stale overlay is a consumer-protection
  problem, not a design fault
  (`free-delivery-and-dated-claims.md` in
  [compliance](../../compliance/SKILL.md)).
- **Language switch** by feed row is allowed only when the row's text passes the
  attested-usage check, not machine output alone (the Arabic editor).

## Reading what the platforms generate (read live; dated 2026-12-10)

Platforms now remix your assets. Treat each switch as a decision, with
an owner and a record.

**Meta Advantage+ creative.** Meta says enhancements adjust images and
videos to versions the audience is likelier to engage with, some may be
on by default, you can turn them off, and the media and text may be
adjusted "while maintaining the core message" [S57]. The list includes
generative items: add animation, music, video effects, overlays, image
and video touch-ups, background generation, translations, video
subtitles, text generation (up to 5 variations of primary text and
headline), text improvements and enhance media text [S57][S58].
Meta says ad images created or significantly edited with its generative
creative features may carry AI info on the "About this ad" screen or
beside the Ad label [S57]. Visual touch-ups, which crop and expand
static images, auto-generate new pixels to fill other ratios [S57].

What this means for a kit:
1. Open the enhancements card and the preview of every ad, before
   launch, and record what is on. Done when the ad's setup page is
   saved to the register.
2. Turn off by default any enhancement that touches a fixed asset:
   background generation, overlays, touch-ups that re-render a logo or
   a face, music, translations of Arabic, text improvements on an ad
   whose price, date or legal line must stay exact. [judgment]
3. Turn on, on a test cell only, the enhancements that save work
   without touching fixed assets (for example, text options), and
   compare. Result: "to measure in the first real job".
4. Where Meta generates text, the claims rules still bind: only approved
   claims may appear. Supply only approved text options.
5. Any generative item that makes a real-looking person or scene means
   the AI-label question applies
   (`ai-generated-content.md` in [compliance](../../compliance/SKILL.md)).

**Google Demand Gen.** The campaign takes a set of assets and Google
assembles ads across YouTube, Discover, Gmail and the Display Network.
Specifications read on 2026-12-10 [S59][S60]:
- Text: headlines up to 40 characters, 1 to 5 (at least one at 30
  characters or fewer to serve on Display); descriptions up to 90
  characters, 1 to 5; business name up to 25 characters [S59].
- Images: 1.91:1 at 1200 x 628 (minimum 600 x 314), 1:1 at 1200 x 1200,
  4:5 at 960 x 1200, 9:16 at 1080 x 1920 for Shorts; 5 MB maximum;
  logo 1:1 up to 150 KB [S59][S60].
- Video: 16:9, 9:16 or 4:5, and 1:1, recommended 10 to 60 seconds, up
  to three per ratio; under 10 seconds is not eligible for in-stream
  [S59][S60].
- Google can use existing ad content to create optimised assets
  [S60]. Treat that as the same decision as the Meta enhancements:
  find the switch, record it, and keep fixed assets locked.
- A 30-character headline is short in English and shorter still in
  Arabic with diacritics-free copy; write the Arabic headline to fit,
  not by cutting a longer line.

Verify both pages again before a launch; these specs change.

## Worked example: Rimal Roastery (fictional)

Master idea: "The roast date is on the bag" (freshness you can verify).
Fixed: the roast-date stamp device on every piece, the cream and charcoal
grade, the end card with the five-day promise. Patterns (3): proof
("Roasted [date]. At your door by [date]."), reason ("[Origin]: [taste
note], roasted this week."), offer ("[Offer] on your first [bag]. Roasted
to order."). Variables for the first cell: hook only (pattern order).
Live cap: 12 variants for AED 35,000 of media. Names follow the pattern
above; 12 rows in the register, each with rights end date. Meta
setup: text options on (approved lines only), background generation and
translations off, record saved.

## One idea, several audiences (worked: Baraka Dairy, fictional)

Baraka Dairy sells across the UAE (2.9 million households reached) to
three audiences: Emirati families, Arab residents and English-speaking
residents. Idea so far: "Iftar starts when the last chair is filled."
Production AED 1,800,000.

**The three tests, in writing.** Method: ask each test as a yes or no,
write the finding. Swap: would the line work with a rival dairy's
name? Yes. Remove the brand: warm, names no product. Remove the
month: "the last chair" works at any family meal, so it is not a
Ramadan idea. Finding: not yet ownable. Offer a mechanism to choose:
a ritual (a pitcher set down at the moment the last guest sits) or a
product rule (one chilled pack sized for a full table). The client
and the strategist decide; no prize draw.

**Dub or recast.** Method: if a mouth is on screen, recast; if only a
voice, record native. Dubbing fails because lips, cadence and idiom do
not move. Where a mouth is on screen, make a version per audience on
the same set-up; where only a voice is heard, a native voice-
over per audience from copy written natively. Captions per audience.
Made once: the empty table, the pitcher, the light, the music bed.
Made per audience: every spoken scene.

**Speech and casting matrix.** Method: one row per audience, with who
reads it.

- Emirati families: the client's own Emirati people and voices, or no
  Emirati character; never a generated Emirati person or voice.
- Arab residents: formal Arabic (a dialect only if the client asks), a
  mixed Arab cast; no creators (we sell none).
- English-speaking residents: English copy written natively, a mixed
  cast.
Each Arabic version carries the Arabic gate record (4me). The Gulf
reader checks the Emirati version; the English version is read by the
copywriter's own checks.

**Hero share.** Method: take a share inside 60 to 70 per cent, then
contingency 10 per cent, then split the rest and prove the sum.
60 to 70 per cent of AED 1,800,000 is 1,080,000 to 1,260,000. Take
62 per cent: AED 1,116,000. Contingency 10 per cent: AED 180,000.
Rest: 1,800,000 - 1,116,000 - 180,000 = AED 504,000: system and kit
140,000; Emirati version 130,000; Arab-resident version 100,000;
English version 84,000; captions and Arabic reading 50,000. Sum:
140+130+100+84+50 = 504. Check: 1,116,000 + 504,000 + 180,000 =
1,800,000.

**Piece counts.** Method: multiply audiences x phases x formats, add
the masters, state the product. 3 audiences x 5 phases (before, first
ten days, middle ten, last ten nights, Eid) x 3 formats (16:9 film,
9:16 film, 4:5 still) = 45 live pieces, plus the 60 s master in 3
audience versions: 48 deliverables. Cap the live set at what the media
can read.

**A recitation under the film.** Stakeholders want a recorded Quran
recitation as the music bed "for atmosphere". Decline: sacred text is
not a bed under a dairy film; use an original score or a rights-
cleared piece with no religious text. Ask the client and counsel; no
legal view from us.

**Test plan.** Method: fix the idea and every distinctive asset; vary
hook and offer only; one metric per audience; baseline from own data;
a read date and a decision rule. Emirati baseline from the client's
own data. Arab residents: the 20-month-old research gets a small
refresh ([testing](../playbooks/creative-testing.md)). The English
audience has no baseline: a holdout or geo split is set up now and no
lift is claimed.

**Escalate to the managing director:** the media split (CFO), the
choice of ownable mechanism, any talent or creator contract, the
recitation request, and counsel's contest position.

**Answers.** CMO "one film with subtitles": no, recast where mouths
show; one shared system. Arab-resident team lead: an audience film
inside the system; we sell no creator work. CFO "80 per cent performance": the
long-and-short evidence is evidence, not law ([long and
short](long-and-short.md)); the split
goes to the managing director. Counsel: no prize draw; a non-contest
mechanic.

## What to check first when results are bad

1. Is the control still clean: did a platform enhancement change a fixed
   asset between cells?
2. Is the winning variant winning on a variable you did not mean to
   vary (a crop, an enhancement)?
3. Is fatigue the cause: frequency up, hook rate down for the same
   variant?
4. Is the kit too loose: look for pieces that lost a fixed asset.
5. Only then judge the idea.

## Failure modes

- A "system" of one template with the logo moved. Detect: ten variants
  look identical to an outsider and give no learning.
- Drift from many hands. Detect: the register shows a fixed asset
  missing; audit with [consistency](../playbooks/consistency-governance.md).
- Naming drift. Detect: the ad account has names the register lacks.
- Enhancement switched on by default. Detect: the setup page was never
  saved.
- A resized piece shipped unchecked. Detect: Arabic text clipped at a
  placement's edge.

## Choosing

- Master idea plus kit: fits a client with three or more assets and
  several placements. Near alternative, a single key visual: why not,
  one image cannot carry sizes, languages and seasons.
- Fixed, flexible or free per module: write it per client; if all is
  flexible there is no system.
- Dynamic and feed-based variants: fit a catalogue; fix the grid and
  the legal line, open the image and price.
- One idea for several audiences: fits a brand with distinct buyers;
  vary the proof, never the idea.

