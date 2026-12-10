# Digest 2: three further documents on AI video tools

Short names: **LM** = Learnmonade deck, **GUIDE** = AI Video Creation Guide (A-Z), **SURV** = Bougueffa et al. survey. Page numbers: LM and GUIDE are PDF pages; SURV uses the journal page numbers (173-208; PDF page 1 = journal p.173). SURV references (journal p.202-208) are bibliography only and were not digested.

## Documents

1. **LM**: "Transform Video Creation With AI: 5 Must-Have Apps", Learnmonade (Hong Kong e-learning vendor). Marketing deck, 25 pages, undated. Names five low-cost apps (Lumen5, Synthesia, Runway Gen-2, Wisecut, Fliki), shows two same-prompt comparisons and a price table. Gen-2 is a superseded model; the deck is weak evidence of what is best today.
2. **GUIDE**: "AI Video Creation Guide (A-Z): From Idea to Image to Video (Step-by-Step Workflow)". Unattributed how-to, 4 pages, undated. Free-tier workflow: ChatGPT, Nano Banana, Google Flow. Value is the prompt formulas, not the tools (it is a "for free" guide).
3. **SURV**: "Advances in AI-Generated Images and Videos", Bougueffa, Keita, Hamidouche, Taleb-Ahmed, Liz-Lopez, Martin, Camacho, Hadid. Int. J. Interactive Multimedia and AI, vol. 9 no. 1, pp. 173-208. Received 13 Nov 2024, published 28 Nov 2024. Academic survey of generation and detection methods, datasets and trends. Research view only, no commercial tool comparison; data stops at about mid-2024, so it predates current top models.

Sourcing caveat: none of the three gives per-model resolutions, fps, seeds, lip-sync settings or upscaler settings. Anything in LM or GUIDE that names a "best" tool is a vendor or author claim.

---

## 1. Workflow and sequence (GUIDE p.1-3)

Seven-step summary (p.3): define concept; generate image prompt with an LLM; create the image; add a motion prompt in the video tool; generate; edit and enhance; export.
- Step 1 concept (p.1): state purpose (advert, reel, story, product showcase), audience, tone (cinematic, luxury, futuristic, emotional). Example given: a luxury sneaker rising from a glowing box in a futuristic setting.
- Step 2 (p.1): LLM writes a structured image prompt in the order Subject, Environment, Style, Lighting, Camera angle, Details.
- Step 3 (p.1): paste into the image tool, choose style (realistic, 3D, cinematic), set resolution "High" and quality "Ultra" (those labels are the guide's; exact UI not verified), generate **3-5 variations**, pick the most balanced composition with a clear subject.
- Step 4 (p.1-2): upload the still into the video tool, add a motion prompt, choose duration (**5-10 s recommended**), set motion intensity, generate.
- Step 5 (p.2): background music, sound effects and text overlays in an editor (CapCut, Canva named).
- Step 6 (p.2): export MP4; "1080p or 4K"; aspect 9:16 (Reels), 16:9 (YouTube), 1:1 (feed). For our brief: pick 1080p unless the client asks for 4K, and the guide's own 8K/4K prompt words are decoration, not delivery specs.
- Final note (p.4): quality comes from repeated refinement of prompt and motion instructions; use cases listed are social ads, product marketing, brand storytelling, education.

NEW versus digest 1: a minimal, product-ad-oriented image-then-video chain with a named image model (Nano Banana) and video tool (Google Flow). Digest 1 had the Nano Banana to Veo route but no prompt formulas by ad type.

## 2. Prompt formulas (GUIDE p.2-3)

Image prompt order (p.1): Subject, Environment, Style, Lighting, Camera angle, Details. Example: a cinematic 3D render of a luxury sneaker emerging from a glowing box, neon lights, futuristic environment, ultra-realistic textures, dramatic lighting, soft shadows, reflective floor, wide angle shot.

Five named formulas, each with a use case:
1. **High-converting ad** (p.2): Subject + Transformation/Action + Environment + Lighting + Emotion + Camera movement + Style + Detail level. Uses: product adverts, brand promotions, e-commerce creative.
2. **Viral reel** (p.2): Hook visual + Fast motion + Trend element + Camera style + Lighting + Loop effect. Example: sneaker spinning mid-air, dynamic transitions, handheld camera style, seamless loop.
3. **Luxury brand** (p.3): Minimal subject + Premium environment + Soft lighting + Slow motion + Texture focus + Elegant camera angle. Example: watch on marble, soft golden light, minimal background, slow camera movement, texture and reflections. Uses: luxury, hospitality, jewellery, fashion.
4. **Cinematic storytelling** (p.3): Character or product + Scene + Emotion + Lighting + Camera angle + Depth + Atmosphere. Example: athlete preparing before a race, early light, subtle fog, low-angle, shallow depth of field.
5. **Motion prompt** (p.3): Camera movement + Subject motion + Environmental effects + Speed + Mood. Example: camera pans upward as the product rises, floating particles, smooth motion, cinematic tone. Companion example (p.2): camera slowly zooms in as the product rises from the box with glowing particles.

Best-practice list (p.3): clarity and precision; cinematic terminology; avoid cluttered compositions; control camera moves carefully; strong visual hook first for short-form.

Agent use: these map directly onto a per-ad-type prompt template (product, social hook, luxury, brand story). Pair each with digest 1's two-prompt rule (still brief vs motion brief) and the KEEP line.

## 3. Tools and models named, with what each is claimed best at

| Tool | Claim in source | Source | Status |
|---|---|---|---|
| Nano Banana | AI image generation; offers styles realistic/3D/cinematic, resolution and quality settings | GUIDE p.1 | author claim, version not given |
| Google Flow | image to video from an uploaded still plus motion prompt | GUIDE p.1-2 | author claim, no version |
| ChatGPT | scripts and image prompts | GUIDE p.1 | author claim |
| CapCut, Canva | enhancement: music, effects, text | GUIDE p.2 | author claim |
| Lumen5 | turns written content (blog, whitepaper) into short presentation-style videos with stock graphics, music, text highlights; "under 30 minutes"; branded templates; millions of licensed stock assets | LM p.2-4 | vendor claim; stock-led, not generative film |
| Synthesia | text to talking-head AI avatar video; "150+" stock avatars; script assistant; voiceover in "120+" languages, accents, tones; clone own voice plus custom avatar | LM p.5-7 | vendor claim; no free plan, so LM could not test it (p.21) |
| Runway Gen-2 | text to video, text+image to video, image to video, stylisation | LM p.8-10, 22-23 | vendor claim; model is old, see section 4 |
| Wisecut | auto-cut silences, long video to shorts, auto subtitles and translations, audio ducking (lowers music under speech); "hours to 10 minutes" | LM p.11-13 | vendor claim |
| Fliki | text/blog to video with AI voice; "1000+ voices in 75 languages"; stock library | LM p.14-16 | vendor claim; digest 1 cites Fliki's own article claiming 2,500+ voices in 80+ languages, so figures conflict |
| Sora | transformer-based diffusion; up to one minute, multi-shot visual quality; weak at realistic interaction in complex multi-element scenes | SURV p.192 | academic summary of OpenAI claims, Nov 2024 |
| Genie | generates interactive, action-controllable worlds from images, text, sketches | SURV p.192 | research |
| VideoPoet | LLM-style zero-shot video, with audio tokenizer, editing, style transfer, extension | SURV p.184 | research |
| Imagen Video, Make-A-Video, MagicVideo, EMU Video, LaVie, VideoCrafter2, Latte, VideoGen, NUWA, CogVideo, VideoGPT, ModelScope T2V, W.A.L.T, Phenaki, Text2Video-Zero | research systems; summarised in SURV Table IV (p.193) | SURV p.183-186, 193 | research, almost all not products |
| Midjourney, DALL-E 3, Stable Diffusion/SDXL, Imagen2, RAPHAEL | image generators; DALL-E 3 trained on 95% synthetic captions for prompt following, weak on spatial awareness and text rendering; SDXL weak on realistic people and skin-tone bias | SURV p.176-179 | research summary, 2023-24 |

No source in this batch is evidence that any named tool is currently "the best" for any media type; the only comparative data is in LM p.18-21 (below) and is anecdotal.

## 4. Same-prompt comparison and quality evidence (LM p.17-23)

- Test (p.18): one paragraph on benefits of diversity and inclusion fed to Lumen5 and Fliki. Lumen5 produced a titled slide-style video with stock footage (p.19); Fliki produced a stock-footage clip with voiceover (p.20). No quality scoring; the deck says only "what they can come up with". Takeaway for agents: both are template/stock assemblers, so they fit explainers and training videos but not brand films.
- Runway Gen-2 test (p.22-23): prompt "Person typing in a coffee shop" gave a short, soft, low-resolution clip with a visible grain and a faint watermark-style logo in the corner (the colour dots icon on p.23). Shows a short prompt gives generic output, in line with the prompt-contrast lesson in digest 1 (LU).
- Synthesia could not be tested because no free plan (p.21).
- **Prices (LM p.24, undated; treat as unverified and stale):** Pro plan per month: Lumen5 USD 19; Synthesia USD 22.5; Runway Gen-2 USD 12; Wisecut USD 10; Fliki USD 8. Free plan: yes for Lumen5, Runway, Wisecut, Fliki; no for Synthesia. None offers a pro trial. These are the cheapest tiers; the brief says use the best tier, so do not take these as budget guidance.

## 5. Consistency and control methods from the survey (SURV p.186-192)

Academic descriptions of mechanisms that underlie what commercial tools expose. Use as explanations for why the practice works, not as instructions.

- **First frame anchoring**: LAMP (p.187) conditions all frames on the first frame to keep content; ConsistI2V uses first-frame spatiotemporal attention and FrameInit (low-frequency noise from the first frame) to stabilise long video and camera moves (p.187); I2V-Adapter keeps the input image identity by cross-frame attention (p.187). Practical reading: the start image defines identity; keep it clean and high quality; mismatched later frames drift.
- **Last frame to next first frame**: DreamVideo's Two-Stage Inference extends length by using the final frame of one clip as the first frame of the next (p.188-189). Practical reading: chaining clips this way is a recognised long-shot method; expect error accumulation.
- **Reference image plus pose control for people**: Animate Anyone (ReferenceNet + pose guider, p.188) and MagicAnimate (appearance encoder, sliding-window long video, p.188) animate one reference person along a pose sequence. Stated weaknesses: unstable hands, unseen body parts, high cost.
- **Trajectory and region control**: Motion-I2V (motion field and sparse trajectory, p.187), DragNUWA (text, image and trajectory together, p.192), VideoComposer (motion vectors and depth, p.192). Practical reading: tools offering motion brush, camera path or reference-video motion transfer are the commercial equivalents.
- **Edit-first-frame-then-propagate**: AnyV2V (Fig. 9, p.190-191) and I2VEdit (p.190) edit the first frame with any image editor (style, subject swap, identity), then propagate through the clip with an image-to-video model. UniEdit and VideoSwap cover motion and subject-swap edits (p.191). Practical reading: fix the first frame, then regenerate, instead of repainting every frame.
- **Product-to-promo**: AtomoVideo (p.187) converts product images into promotional videos with stronger motion and consistency than earlier models (author claim). Matches the use case in GUIDE.
- **Text-to-image-to-video two-stage**: EMU Video and VideoGen (p.184-185) generate an image from text first, then video conditioned on text and image, because it improves quality and consistency. This supports the image-first workflow digest 1 recommends.
- **Cascaded resolution**: Imagen Video, LaVie, EDM-based models (p.184) generate low resolution then temporal interpolation then super-resolution, which is why delivered quality depends on the final upscale stage, not only the base model.

## 6. Failure modes (SURV p.173-175, 186-193)

| Failure | Cause or note | Source |
|---|---|---|
| Flicker and frame-to-frame inconsistency | main open problem for temporal consistency; fixes are temporal attention, first-frame anchoring, optical-flow propagation (FlowVid, Fairy) | SURV p.201, 190 |
| Poor realistic interaction, complex scenes with several active elements | stated limit of Sora-class models | SURV p.192 |
| Unstable hands, unseen parts, fast complex action | Animate Anyone, HiGen limits | SURV p.188, 186 |
| Weak text rendering and spatial layout in images | DALL-E 3, DALL-E 2 | SURV p.179 |
| Garbled or illegible text | no fix from the survey; matches digest 1 | SURV p.179 |
| Poor realistic people, lighter skin-tone bias | SDXL and LDMs; bias from training data | SURV p.179 |
| Longer clips drift or lose identity | autoregressive models accumulate error; ART-V uses reference-anchored masked diffusion to reduce drift | SURV p.186 |
| Complex prompts degrade quality | GLIDE, DALL-E 2, CogView limits | SURV p.174, 178-179 |
| Generic output from a one-line prompt | Gen-2 "typing in a coffee shop" | LM p.23 |

## 7. Durations, resolutions and numbers

- Clip length: GUIDE recommends 5-10 s (p.2), matching digest 1's generation window. Sora is described as up to one minute (SURV p.192, claim). Training clips in video datasets average about 5-18 s (SURV p.198 table).
- Export: GUIDE lists 1080p or 4K and ratios 9:16, 16:9, 1:1 (p.2). We use 1080p for delivery per the platform unless the client asks otherwise.
- Image variations: 3-5 per concept (GUIDE p.1).
- Pipeline resolution facts: Imagen starts 64x64 then 256x256 then 1024x1024 (SURV p.178); SDXL begins with 128x128 latents then refines (p.179). These explain why upscaling is built into models.
- Dataset facts of possible use for provenance work: InternVid has 85% of videos at 720p (p.197); VidProM holds 1.67M prompts and 6.69M videos from Pika, VideoCraft2, Text2Video-Zero and ModelScope (p.199), showing most public prompt data comes from older tools.
- Tool numbers in section 3 and prices in section 4 are vendor and undated.

## 8. Detection, provenance and risk (SURV p.173-175, 180-194, 201)

Relevant to an agency delivering brand films:
- Detection of AI images works by spatial artefacts, frequency artefacts, intrinsic dimensionality and semantic inconsistency (Fig. 3 and Table III, p.176, 181). Detectors generalise poorly to new generators and degrade with JPEG compression or blur (p.174, 182).
- Video detectors are scarcer; image detectors fail on video (Vahdati et al., p.193). Methods look at temporal defects, optical flow and motion (p.193-194).
- Ethics (p.173, 201): deepfake and disinformation risk; the authors call for ethical guidelines, regulation and access controls. Implication: label AI content where required, keep a prompt/model log, obtain consent for any real person's likeness, and do not use a real person's reference image for a pose or face-swap method without consent. Combine with digest 1 section 12.
- Future trends the authors predict (p.201): diffusion models dominate; zero-shot generation; interpretability; multimodal (audio plus video) generation, the least explored area because audio-video sync is hard (p.193, 201).

## 9. What is NEW compared with digest 1

1. Five ad-type prompt formulas (high-converting ad, viral reel, luxury, cinematic story, motion) with examples; digest 1 had only the 7-part director template and Melies motion samples.
2. A free-tier product-ad chain (LLM prompt, Nano Banana, Google Flow) with 3-5 variation rule and 5-10 s clip length; confirms Nano Banana as the image step again.
3. Template/stock and avatar tools named but, by this evidence, unsuited to brand films: Lumen5 (slides from text), Synthesia (talking head), Fliki, Wisecut. Wisecut adds audio ducking and silence cutting; Synthesia adds voice cloning plus custom avatar and 120+ languages; both vendor claims.
4. Fliki voice count conflicts across sources: 1000+ in 75 languages here versus 2,500+ in 80+ in digest 1. Both vendor claims; verify before use.
5. Academic mechanisms for consistency that justify practice: first-frame anchoring, last-frame to first-frame chaining, edit-first-frame-then-propagate (AnyV2V, I2VEdit), reference plus pose control (Animate Anyone, MagicAnimate), trajectory control (DragNUWA), text-to-image-then-video (EMU Video).
6. Failure list adds flicker, complex multi-actor interaction, hands, and long-clip drift, each with stated mitigation.
7. Detection and provenance: current detectors are weak on video, so reputational risk rests on our own audit trail.
8. No new lip-sync, upscaling, music or caption method in any of the three. Digest 1's "not covered" list still stands.

## 10. Items for the knowledge packs

- Product-ad template library by the five formulas; include a hook-first rule and a KEEP line.
- Product-to-promo recipe: clean product still, 3-5 variants, pick one, then motion prompt (camera + subject + particles/effects + speed + mood), 5-10 s.
- Use first-frame editing for corrections (change the still, regenerate), and chaining by last frame for longer takes; log drift per hop.
- Do not use stock-assembler or avatar tools for brand films; reserve for explainers or training, only if the client asks.
- Write all vendor numbers and prices with a "vendor claim, undated" tag and re-check before quoting.
