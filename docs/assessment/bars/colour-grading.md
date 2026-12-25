# Senior Grading Artist Capabilities

A Senior Grading artist (or Senior Colour Finishing Artist) goes far beyond
applying a LUT: they **own colour and tone from first ingest to final
delivery: a managed pipeline, a look that serves the brand, skin and
product that stay true, and a file that survives every platform**.

## Colour Science, Tools & Display
* **Managed colour pipeline (ACES / OCIO):** Reading every clip in its
  own space, converting once into a named working space and once out
  to the delivery space, in Resolve colour management, ACES or Blender
  OpenColorIO (working space, display, view); never two stacked
  conversions or an untagged hand-off.
* **DaVinci Resolve node-based finishing:** Building serial and
  parallel node trees (primaries, curves, qualifiers, windows,
  tracking) with the scopes open, and knowing which features are
  Studio only (noise reduction, 10-bit, above 60 fps). Here Resolve
  runs only where the host passes it; the default is a Blender engine.
* **Cross-tool fluency (Baselight, Lumetri, CapCut):** Knowing what
  each is for: Baselight for high-end layered finishing, Lumetri in
  Premiere for editor-side correction and LUTs, CapCut for quick
  creator looks with thin scopes; handing over by CDL, LUT and EDL.
* **CDL, LUT & versioned hand-off:** Writing ASC CDL (slope, offset,
  power, saturation) and 3D `.cube` LUTs with their space named,
  numbered versions, a round-trip proof between engines, and files
  that rebuild the grade on another machine.
* **Scopes & measurement:** Judging by waveform, RGB parade,
  vectorscope and histogram first and the eye second; sampling the
  source frame, never a screen grab; ffprobe and signalstats for the
  data behind the tags.
* **Display calibration & viewing conditions:** A calibrated reference
  display (D65, set gamma, known luminance) in a dim, neutral room,
  per BT.1886 and BT.2035, plus phone checks at half and full
  brightness. A person must calibrate and view; the agent cannot
  watch a screen.

## Look, Matching & Skin
* **Correct, match, then look:** Three passes in that order, never one
  move doing all three; the look last, switchable and strength-
  numbered; log, HDR and display-referred sources treated differently.
* **Shot matching & scene continuity:** Choosing a hero shot per scene,
  matching exposure, balance and saturation to it in mired and per
  cent of range, keeping a motivated change of light, and sending a
  take problem back rather than forcing the grade.
* **Secondary grading (windows, qualifiers, tracking):** Isolating a
  face, sky, garment or product with soft windows and hue-chroma keys
  that do not flicker, in Resolve power windows or Blender masks;
  knowing when the engine in use cannot do a local grade.
* **Look design from brand and sector:** Turning palette, sector and
  reference frames into numbers (white point, contrast, saturation,
  tone push) as a CDL plus at most one LUT, tested on a face, a
  product and a dark shot, and versioned for a series.
* **Skin tone integrity across the Monk range:** Naming each person's
  shade (Monk Skin Tone Scale, not Fitzpatrick), and judging hue
  against the skin line, level against a band, chroma, per person;
  correction never changes who someone is.
* **UAE dress, light & gold:** Keeping fold detail in white kandura and
  ghutra and edge detail in black abaya and sheyla, hard midday sun
  and dust haze, mixed daylight and warm LED interiors, and gold that
  stays gold.
* **Brand & product colour fidelity:** Treating a product's colour as a
  claim: a reference captured under a named light with a neutral,
  hue, saturation and luma measured against it, and a brand hex
  checked on screen.

## Visual Craft, Production Partnership & AI Footage
* **Retention and hook through the grade:** Making the first 1 to 3
  seconds and the cover frame read at a glance on a phone in glare:
  contrast, separation of subject from background, caption legibility,
  without crushing skin or the product.
* **Brand visual consistency across media:** One brand look carried
  from video to stills, thumbnails, carousels and web heroes (Figma,
  Canva, Adobe), with the same reference frames and white point.
* **Shoot partnership and camera advice:** Briefing the shooter on
  lighting, white balance, a grey card or chart, exposure and camera
  profile so the grade starts from clean footage, and on what a
  UAE midday or mall interior will do to faces.
* **AI-generated footage grading:** Grading models' output as
  display-referred SDR; naming waxy skin, banding, flicker, drift and
  plastic colour; curing only what a grade can cure; refusing the rest
  to the maker with shot, measure and fix. Never shipping raw output.
* **Variants, repurposing & same-day turnaround:** One graded master for
  16:9, 9:16 and 1:1 exports with safe areas respected; fast event
  and launch grades from a stored look; no second grade per platform.

## Delivery, Localisation, Compliance & Operations
* **HDR / SDR decision:** Choosing SDR BT.709 or an HDR master (PQ or
  HLG, BT.2020) by destination, source, screens and time; never
  tagging an SDR grade as HDR or tone-mapping twice; a separate SDR
  grade where HDR is built.
* **Platform re-encoding & colour tags:** Tagging BT.709 primaries,
  transfer, matrix and limited range; diagnosing a shift after upload
  (range, matrix, tags) before touching the grade; grading for what
  YouTube, Instagram, TikTok and LinkedIn leave after the encode.
* **Deliverables to spec & final QC:** Legal-range peaks and floor
  (EBU R 103), clipped and crushed shares, 10-bit masters, broadcast
  or cinema masters where asked, and a probe of the master before it
  leaves.
* **Arabic and bilingual localisation:** Keeping thin Arabic strokes
  legible on graded backgrounds, one look across Arabic and English
  variants, and seasonal accents (Ramadan, National Day) that never
  move skin or a flag.
* **Compliance & claim-safe colour:** Never grading to imply a result:
  clinic and skincare skin, before-and-after pairs on one grade,
  fresher-looking food; UAE advertising rules and media permits
  through the compliance route; no claim of approval.
* **Client-in-the-room handling:** Presenting looks, A/B options and
  notes live, separating taste from fault, and getting a recorded
  approval. The agent has no room; the app's release and sign-off
  steps carry a person's decision, and a person runs any live session.
* **Consistency proof & records:** A before-and-after sheet at the same
  crop, a per-scene table of luma, balance, saturation, skin angle
  and flicker, open issues with owners, and a signed version trail.

## Sources
Built from a standards page and adjacent postings, not job specs.

Gap in the evidence: job specs found for a grading artist role in the UAE
or Gulf were ZERO genuine senior postings. Bayt, GulfTalent, Indeed,
Glassdoor, Naukrigulf and Monster Gulf could not be read (403, 401 or
a script shell). No count of specs is claimed.

Read:
- https://www.coloristsociety.com/role-of-the-colorist : role page;
  the core of the first three groups.
- https://www.acescentral.com/ : ACES, the pipeline bullet.
- https://www.itu.int/rec/R-REC-BT.2020 : metadata only.
- https://www.blackmagicdesign.com/products/davinciresolve/training :
  Resolve training route.
- https://www.linkedin.com/jobs/view/senior-video-editor-at-kayali-
  4489907781 : Dubai senior editor; flags hand-off to a specialist
  colour-grading; colour correction, codecs, platform specs.
- https://www.linkedin.com/jobs/view/video-editor-ai-content-creator-at-
  fujairah-national-group-4496876471 : colour in short-form; AI review.
- https://ae.linkedin.com/jobs/view/video-editor-at-blue-ocean-
  corporation-4468906700 : colour theory, brand guidelines.
- https://www.linkedin.com/jobs/view/post-production-artist-fixed-term-
  at-huda-beauty-4493600763 : colour accuracy on product, QC to specs.
- https://www.linkedin.com/jobs/view/videographer-editor-at-visioneers-
  4458995408 : grading as one duty among several.
- docs/direction/2026-12-10-owner-direction-58.md : the owner's shape
  and his visual-craft floor, applied here to grade and colour.

Not read: FilmLight (Baselight) pages, Adobe Lumetri help, CapCut help
(tool use above is general and unverified here; the repo's video-
editing tool-map holds the Lumetri and CapCut names), Netflix partner
pages, VES, UAE Media Council. Calibration targets (D65, BT.1886,
BT.2035) come from the repo's video-editing pack, not a page read here.
