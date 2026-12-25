# S4 scout SE: how made films were built, and a costed pipeline

Since ruled (history below, not an order): films use Muse Video 2 or
Happy Wan only, with no generation upscaler and nothing past 1080p;
pictures are Nano Banana 3, Flux 3.1 and Muse Image 2 via fal; no
generated music in client pieces yet; no native reader checks Arabic.

Read on 2026-12-06 from public pages; addresses are given. Prices are
US dollars, list prices that day, unless named. "Not found" means the
page did not say. Figures marked "mine" are my arithmetic or guess,
not a source's. Nothing here says a service or a use is lawful,
certified or accepted by any regulator. Companion: `s4-se-film.md`
(rankings, the studio gap, what may not be made).

## The question

(2) How were the best made films of the last eighteen months built?
(5) Which services can the product call to enlarge film, add
frames, repair faces, make sound to picture and mix? Then: a
proposed pipeline, its cost for 30 seconds and 2.5 minutes, and how
close it gets to a studio trailer.

## How close: the answer first

- Shot by shot, the best pipeline now makes single shots that sit
  inside released work next to live action (a streamed series, a
  festival short, a Super Bowl spot). That is shown by sources.
- A whole trailer at a studio superhero trailer's level is not
  shown by any source: no maker reports one, the one feature made
  wholly this way drew "artificial look, choppy editing" from
  viewers, and the Film Grand Prix at Cannes Lions 2026 went to
  live action (adweek.com; creativereview.co.uk).
- Where it falls short, with grounds: many named characters acting
  together and the same face over sixty shots (makers call
  consistency "the trick"); exact action (300-400 generations for
  15 usable clips); hero faces and hands at cinema size (no
  independent test of enlarged 720p-1080p film); sound (separate
  work every time, no audio input in Omni).
- What the pipeline can honestly promise: an original, stylised,
  short film, 15-150 seconds, finished by a person. Mine.

## 2. The made films (nine, with the makers' accounts)

"Ordinary tools" = finished by artists in conventional film tools.

1. Kalshi NBA Finals ad, 30 s, June 2025. One person, two days
   (the company says three from idea to air); under $2,000 of
   compute. Veo 3; Gemini wrote the shot list and prompts, five at
   a time ("more than that and quality slips"); 300-400 generations
   gave 15 usable clips; he cut it himself. Steps named: script,
   shot list, takes, choose, edit. Sound, grade, enlargement: not
   described. Ordinary tools: the edit only. Sources: npr.org/
   2025/06/23/nx-s1-5432712/ai-video-ad-kalshi-advertising-nba-
   finals (people, days); businessinsider.nl (300-400; search
   summary only, page not opened).
2. Coca-Cola "Holidays Are Coming", Nov 2025. Three AI studios
   made versions (search report). Five AI specialists sorted more
   than 70,000 clips in 30 days; prompted stills first, then image
   models animated them; then "colour tweaks and quick clean-up".
   Failures: public backlash; the maker claims craftsmanship "ten
   times better" than 2024. Ordinary tools: small. Source:
   thewrap.com/coca-cola-ai-christmas-ad-2025/. A headline
   elsewhere says 100 staff: team size disputed.
3. Svedka, "Shake Your Bots Off", Super Bowl LX, 8 Feb 2026.
   Silverside AI. Look first on paper, pencil and industrial
   design; then ComfyUI workflows built as separate controllable
   parts (characters, world, choreography) so nothing is locked;
   a crowd-sourced dance added in hours. Under a month against
   about six months. "As many brains and hands as any traditional
   production, all in post." Models named: none. Vendor case
   study: comfy.org/customers/svedka-silverside.
4. Artlist Big Game spots, Feb 2026. In-house team, five days (a
   trade headline says three); three concepts by three sub-teams
   at once; its own toolkit of many models; live action, animation
   and AI mixed. Vendor blog: artlist.io/blog/super-bowl-ads-2026-
   artlist/. Steps beyond that: not given.
5. Hell Grind, May 2026, a feature. 15 people, about two weeks,
   $500,000, of which $400,000 compute (Wikipedia, citing Yahoo and
   AV Club). Higgsfield's Soul Cinema and Soul Cast for the look and
   cast, Seedance 2.0 for film; 15-second clips generated and
   regenerated; prompts averaged about 3,000 words each to hold
   shot-to-shot consistency; "a feeling of a slot machine".
   Humans: story, editing, choices. Failed: viewers found an
   artificial look, choppy edit, weak story; only the first
   episode of about 22 minutes was out at one report (notebookcheck
   .net). Ordinary tools: the edit. A showcase for the maker's
   platform.
6. Critterz, feature, OpenAI-backed. Under $30m, a nine-month plan
   against three years; GPT-5, image models and Sora, human voice
   cast, human writers. Failed: Sora was shut down in March, the
   film missed its in-festival Cannes slot; what replaced Sora is
   not disclosed (thenextweb.com/news/critterz-misses-cannes-
   openai-sora-shutdown). Lesson for us: a supplier can vanish.
7. House of David, season 2, 2025 (Prime Video). 350-400 AI shots,
   up from about 70. Used as previs first, then "up-res" to
   final; a stack of image generators, up-res tools and video
   generators, 10-15 core tools (Runway, Luma, Google, Adobe by the
   maker's list; Midjourney, Magnific, Topaz, Kling in another
   report). One sequence in "a couple of weeks" against four or five
   months (vendor story). Failed/hard: "character consistency and
   environmental consistency was the trick." Ordinary tools: heavy:
   live cast and camera, virtual production, a VFX studio.
   Sources: thewrap.com/house-of-david-season-2-showrunner-pro-ai-
   shots/; runwayml.com/customers/how-house-of-david-used-runway-
   to-become-amazons-latest-hit-series.
8. El Eternauta (Netflix), building collapse, 2025. Netflix says
   ten times faster than usual VFX; two shots of a second or two;
   done with its own VFX division. Tools and steps: not given
   (petapixel.com/2025/07/18).
9. ANCESTRA, 8-minute short, Tribeca, June 2025. More than 200
   people, a live crew and cast, VFX artists, editorial, sound and
   music. Steps: a model described the maker's own photographs in
   detail and those became prompts; an image model was fine-tuned
   to the look; key concept art; images animated by Veo; a virtual
   3D body with a moved camera gave a draft shot whose motion Veo
   copied; reference films drove other motions; blended with live
   action. Failed: the model alone could not give control, so new
   abilities were built. blog.google/technology/google-deepmind/
   ancestra-behind-the-scenes/ (vendor, with the maker).

Reading across (mine, from the nine):
- Generations per kept shot run 20 or more (Kalshi 23); the Coke
  ad's 70,000 clips is a different order. Hell Grind compute works
  out near $4,200 a finished minute (400,000 / 95).
- Every case separates the look (stills, character, place) from
  film, and the film from the cut and the sound. None came from one
  request.
- Three of nine (House of David, Eternauta, Ancestra) were finished
  with ordinary VFX, editorial and sound artists in large part; the
  ads were thinner on ordinary tools. No source gives a percentage.
- A Runway festival Grand Prix film (2026): its workflow: not found.

## 5. Enlargement, repair and sound: what can be called

| Need | Service | Price | Evidence |
|---|---|---|---|
| Enlarge | Topaz Precision via fal | $3.10 a min to 4K | vendor |
| Enlarge | Topaz Astra 2 via fal | $3 / 10 s to 1080p; $5 / 10 s 4K | vendor |
| Enlarge | Topaz Starlight Precise 2.6 | $1.20 / 10 s to 1080p | vendor |
| Enlarge | FLUX 3 Video Upscaler | from $0.14 a s, 1080p | vendor |
| Enlarge | ByteDance upscaler (fal) | $0.0072 a s, 1080p | vendor |
| Enlarge | Real-ESRGAN (fal) | $0.0008 a megapixel | vendor |
| Enlarge | Topaz on Replicate | $0.22 / 5 s, 720p to 4K | vendor |
| Frames | Topaz API (frame family) | credits, $0.12 each | not read |
| Faces | CodeFormer (fal) | $0.0021 a megapixel | see below |
| Faces | GFPGAN (Pixazo) | $0.0031 a request | see below |
| Sound fx | MMAudio, Mirelo (fal, WaveSpeed) | MMAudio $0.001 a s | vendor |
| Sound fx | ElevenLabs effects | $0.12 a min or 40 credits a s | vendor |
| Music, voice | ElevenLabs | per scout SB note | see that note |
| Mix | none found | not found | none |

Sources: fal.ai/learn/tools/video-to-video-upscalers (24 Aug 2026);
developer.topazlabs.com/getting-started/pricing; replicate.com/
topazlabs/video-upscale; pixazo.ai; sonilo.com comparisons.
- Independent evidence of quality: none found for any of these. The
  one test read (fal's guide) is the seller's, on one 15-second
  draft. Cinema-screen judgement needs our own test.
- Terms: not read for any of them. fal's agency clause (scout SB,
  s.6 xii) applies to every service reached through fal: ask in
  writing, or call each maker direct.
- Faces: CodeFormer's licence (NTU S-Lab) and a Replicate page that
  says "not for commercial use" make it a poor default; GFPGAN is
  reported Apache 2.0 (unchecked). Real repair of hero faces in
  every case read was by artists. A video face-repair API with
  evidence: not found.
- Frames: no frame-addition price read. Mine: skip it; MiniMax
  states 24 fps natively; the others' rates were not read.
- Mix: no service read mixes film. A cinema mix (5.1 or Atmos in a
  SMPTE package) is an engineer's work. Mine: for online film, the
  product loudness-normalises and checks peaks with its own code.

## Proposed pipeline (mine, ordered)

1. Rights and brief. A named person at the client approves the
   idea, any real face or voice and the label. No known character.
   Cost: people; no service.
2. Look and cast. Stills of characters, places, product at high
   resolution, with 2-3 reference sets per character. Image model
   per scout SB (Nano Banana Pro $0.134 a picture 1K-2K).
3. Shot plan. A written board: one line per shot, 3-6 s, camera,
   sound. Text model; trivial cost.
4. Draft takes. Many cheap takes per shot (FLUX 3 draft $0.06 a
   second HD, or Omni 360p $0.023). A person or a scored review
   keeps one to three per shot.
5. Final takes. Re-render the kept shots at the best size (FLUX 3
   4K $0.41 a s; or Omni 1080p $0.104; or Wan 1080p $0.20).
6. Enlarge. Topaz Precision to 4K, only where the final was below
   4K ($3.10 a minute).
7. Repair. A person checks every face and hand shot; regenerates
   or masks. Tools: model re-takes, an editor's tools.
8. Cut. A person cuts to the beat; real type for titles, never
   generated lettering; one outside check on continuity.
9. Sound. Music (ElevenLabs Music $0.15 a min), voice (per SB),
   effects to picture (MMAudio, Mirelo), mixed and loudness checked.
10. Grade and deliver. One look across shots, one output file
    (web) or a DCP made by a partner; SynthID and any label stay.
11. Record: provider, model, version, seed, take count, cost (4ar).

## What each costs for 30 s and 2.5 min (arithmetic mine)

Assumptions, mine: shots average 3 s on screen; each take is 6 s so
it can be trimmed; so a 30 s film has 10 shots and 60 take-seconds a
round; 2.5 min has 50 shots and 300 a round. Stills: 3 a shot plus
20 for the look, at $0.134. Sound allowance is a guess because
sources differ. Labour is not priced: no day rate was found.

Tier S, "four takes a shot, all at final quality" (4 rounds):
- 30 s: 60 x 4 = 240 s. Omni 1080p x $0.104 = $24.96; Wan 1080p
  x $0.20 = $48.00; FLUX 3 FHD x $0.24 = $57.60.
- 2.5 min: 300 x 4 = 1,200 s. Omni $124.80; Wan $240; FLUX $288.
- Stills: (30 + 20) x 0.134 = $6.70; (150 + 20) x 0.134 = $22.78.
- Enlarge, two candidate passes, Topaz Precision 4K: 60 s x
  $3.10 / 60 = $3.10; 300 s = 5 min x 3.10 = $15.50.
- Sound allowance: $5 and $25.
- Totals (Omni route): 30 s = 24.96 + 6.70 + 3.10 + 5 = $39.76,
  about $40; 2.5 min = 124.80 + 22.78 + 15.50 + 25 = $188.08,
  about $190. Wan route: about $63 and $303.

Tier T, "about twenty takes a shot" (Kalshi ratio, 18 drafts and
2 finals), FLUX 3 draft HD and 4K final, no enlargement needed:
- 30 s: drafts 60 x 18 = 1,080 s x 0.06 = $64.80; finals 60 x 2 =
  120 s x 0.41 = $49.20; stills $6.70; sound $5; total $125.70,
  about $126.
- 2.5 min: drafts 300 x 18 = 5,400 s x 0.06 = $324; finals 600 s x
  0.41 = $246; stills $22.78; sound $25; total $617.78, about $620.
- Each extra draft round costs 60 x 0.06 = $3.60 (30 s) or $18.00
  (2.5 min). Mine.

Reference points from sources: Hell Grind compute near $4,211 a
minute (400,000 / 95): 30 s about $2,105, 2.5 min about $10,530
(mine, one case, includes a platform's margin). Kalshi: under
$2,000 compute for 30 s on an older, dearer model.

What the arithmetic says (mine):
- Compute is small beside labour; the rule of two attempts (4k)
  does not hold for film; a film tier needs its own cap per piece.
- Cost is almost linear in take-seconds, so the cap should be set
  in take-seconds, not in films.
- A person-day for editing, repair, grade and mix is the real
  price; the cases took one person two days (ad) to five people
  thirty days (Coca-Cola) to fifteen people two weeks (feature).
- A re-price is needed monthly: prices fell (Gen-4.5 25 to 12
  credits a second in June, per a third-party guide).

## Decisions that are the owner's

- A film tier with its own budget (take-seconds), per piece and per
  month, and which services are paid for it.
- Who finishes: a staff editor and film-editor, or a partner studio,
  with day rates (money; contacting real people).
- Whether the product may offer "a trailer" at all, and the words
  it uses: "cinematic film" yes; "studio-quality" no, on this
  evidence.
- Whether a route with a studio suit or letter against it
  (MiniMax, Seedance) may be used for clients.
- The label policy for made film, and who at the client signs.
- The consent rule for any real face or voice.
- A one-day blind bake-off on our briefs, both modes, with Gulf
  readers, before any model is fixed.

## What remains unknown

- Terms of every enlargement, repair and sound service read.
- Independent quality evidence for enlargement and repair; any
  cinema-screen test; a face-repair API fit for hero shots.
- Arabic speech in film models; UAE availability of every route.
- Wage and day rates for finishing; a DCP maker's price.
- Kling 4.0 API price; Seedance 2.5 native size; FLUX 3 character
  references; what Critterz now uses; the Runway festival film.
- Team size and takes for Svedka and Artlist; models used.
