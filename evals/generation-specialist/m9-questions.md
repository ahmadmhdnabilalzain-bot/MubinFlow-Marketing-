# Questions: generation specialist, unit M9 (watch, open image, tools,
alternatives)

Technical questions with keys (4gs). Core first, then expert; the
selection questions give a brief and ask which approach and why not the
others (4gx). Files are in `skills/generation-specialist/library/m9/`.

### GM1 (core)
What guidance and step count does the diffusers example use for Flux schnell,
and for Flux dev?

Expected answer: Schnell: guidance 0, 4 steps, prompt length at most 256 (it is
timestep-distilled). Dev: guidance 3.5, about 50 steps. [S10833] File:
`library/m9/sd-flux-workflows.md`.

### GM2 (core)
Under which licence are the Flux dev weights, and which Flux model is Apache
2.0?

Expected answer: Dev (and Fill, Canny, Depth, Redux, Kontext, Krea) are under
the non-commercial licence; schnell is Apache 2.0. [S10830] [S10831] File:
`library/m9/sd-flux-workflows.md`.

### GM3 (core)
In a diffusers inpaint mask, which pixels are filled?

Expected answer: White pixels are filled by the prompt; black pixels are kept.
[S10834] File: `library/m9/sd-flux-workflows.md`.

### GM4 (core)
What must CFG be when the single-file Flux checkpoint is loaded in ComfyUI?

Expected answer: 1.0. [S10835] File: `library/m9/sd-flux-workflows.md`.

### GM5 (core)
Why is a plan's model string checked against the vendor's changelog on the day?

Expected answer: A deprecated model may route to another model at another price
from a stated day, or shut down with no reroute; the plan would then bill or
fail differently. [S10837] File: `library/m9/release-watch.md`.

### GM6 (core)
Which two ElevenLabs model strings had removal dates in the watch table read on
2026-12-14, and when?

Expected answer: `music_v1` on 2027-01-31 and `eleven_text_to_sound_v2` on
2027-03-01. [S10839] File: `library/m9/release-watch.md`.

### GM7 (core)
What does `scripts/release-watch.mjs` measure, and what does it not?

Expected answer: It measures how old the pack's own Verified dates are, and
classifies a dated row as ok, ends-soon, ended or stale. It does not read a
vendor's page. File: `library/m9/release-watch.md`.

### GM8 (core)
What does the rejected-routes block of a generation plan hold for each asset?

Expected answer: The chosen model and host with its fact, two rejected routes
each with a checkable fact and a tried flag, and a reopen condition. File:
`library/m9/alternatives-in-the-plan.md`.

### GM9 (core)
When does the agency leave the generation route for another tool?

Expected answer: Only for a named gap: a missing feature, a licence the route
cannot give, or a look no hosted model holds after a test; or a client-paid
tool run by the client. Spend needs the owner. File:
`library/m9/tools-outside-the-route.md`.

### GM10 (core)
Which two pages could not be read for the tools-outside-the-route file, and
what is the rule?

Expected answer: Midjourney's terms (403) and Adobe Firefly; their terms and
prices are not stated. Runway's output terms were not read in full. File:
`library/m9/tools-outside-the-route.md`.

### GM11 (expert)
A plan uses `gemini-4-argon`. The job runs past 2026-12-15. What happens and
what do you do?

Expected answer: From that day requests route automatically to
`gemini-4-carbon` at its rates (the same family, a different model and price).
Rename the string, recost, and record the date in the watch table. [S10837]
File: `library/m9/release-watch.md`.

### GM12 (expert)
`lyria-realtime-exp` is in a music plan for the 20th. Is rerouting available?

Expected answer: No. It shuts down on 2026-12-15 with no automatic reroute;
calls fail. Use a model that is live on the day and say so in the plan.
[S10837] File: `library/m9/release-watch.md`.

### GM13 (expert)
The script lists 450 files older than 7 days. Does that mean 450 facts are
wrong?

Expected answer: No. It measures the pack's reading age only. Wrongness is
found by comparing the vendor's page; the age says which files to compare
first. File: `library/m9/release-watch.md`.

### GM14 (expert)
A paid job plans Flux dev on a rented GPU because outputs are 'free to use
commercially'. What is wrong?

Expected answer: The licence allows outputs for any purpose except as
prohibited, but the weights may be used only non-commercially; running them for
revenue-generating work or with direct impact on end users is not
non-commercial. A commercial licence is sold by usage (needs the owner). Also
content-filter and disclosure duties. [S10830] [S10831] File:
`library/m9/sd-flux-workflows.md`.

### GM15 (expert)
Dev's guidance of 3.5 is used on schnell. What is the symptom and the rule?

Expected answer: Burnt, over-saturated pictures; schnell needs guidance 0 and 4
steps. Set guidance and steps per variant. [S10833] File:
`library/m9/sd-flux-workflows.md`.

### GM16 (expert)
A Stable Diffusion community licence is read for a client with USD 0.8M revenue
inside a group with USD 3M revenue. Free?

Expected answer: Not safely: affiliates' revenue is counted by the licence
terms; check the group's total and hold if unclear (needs the owner). [S10832]
File: `library/m9/sd-flux-workflows.md`.

### GM17 (expert)
Luma lists Nano Banana and Kling in its credit table. What follows for a plan
priced from that table?

Expected answer: Luma resells models the route already holds; the price in the
plan is the host the job runs on, not a reseller's. Use Luma only for a
Luma-only feature, at the price on the day. [S10840] File:
`library/m9/tools-outside-the-route.md`.

### GM18 (expert)
Why does a rejected route marked 'lower quality' fail review?

Expected answer: It gives no checkable fact. State a price, limit, licence
line, score or date, and say whether a test was run. File:
`library/m9/alternatives-in-the-plan.md`.

### GM19 (expert)
The tiny test checkpoint failed to load in the diffusers run. What may the file
claim about Flux and SDXL pipelines?

Expected answer: Nothing about their output: the settings and files come from
documentation, and the file says no pipeline ran. File:
`library/m9/sd-flux-workflows.md`.

### GM20 (selection)
Brief: 8 quick concept boards for a pitch, no client logos, licence must be
clean. Which open model?

Expected answer: Flux schnell (Apache 2.0), 4 steps, guidance 0. Not dev
(non-commercial), not SDXL without a revenue check. File:
`library/m9/sd-flux-workflows.md`.

### GM21 (selection)
Brief: a single Ramadan still with Arabic lettering on a sign. Open Flux or
hosted?

Expected answer: Hosted, with the Arabic text test; open Flux and SDXL do not
hold Arabic lettering. Not open dev (licence and lettering). File:
`library/m9/sd-flux-workflows.md`.

### GM22 (selection)
Brief: a 60-clip programme over six weeks on one hosted model. How often is the
watch done?

Expected answer: Before the plan is confirmed and at the start of each week
while it runs; each row dated. Not once at the start, not at the end. File:
`library/m9/release-watch.md`.

### GM23 (selection)
Brief: a quick client note that names no model. Does it need the watch table?

Expected answer: No; the plan's own estimate step is enough. The watch is for
plans that name models and spend credits. File: `library/m9/release-watch.md`.

### GM24 (selection)
Brief: the client already pays for Topaz and wants a clip enlarged after lip
sync. Which route?

Expected answer: A person at the client runs it from the written brief; it is
the last step, after lip sync and format, and the file returns through the
accept rows. Not before lip sync, not run by the agent. [S10841] File:
`library/m9/tools-outside-the-route.md`.

### GM25 (selection)
Brief: a still of a real product label must be exact; a junior wants to use an
open model to repaint the label. Which route?

Expected answer: Do not generate the label: composite the real label or shoot
it. Not an open model (invents letters, licence work). File:
`library/m9/tools-outside-the-route.md`.

### GM26 (selection)
Brief: a studio owns Midjourney and the client likes its mood. Do you state its
prices in the plan?

Expected answer: No. Its terms page refused reading; prices and terms are not
stated. A person at the studio runs it from the brief; the terms are checked on
the day. File: `library/m9/tools-outside-the-route.md`.

### GM27 (selection)
Brief: a 6 s clip at USD 0.20 a second; should the plan add a rented GPU route?

Expected answer: No for one clip: cold start and set-up swamp the saving; list
it as a rejected route with the cost formula. File:
`library/m9/alternatives-in-the-plan.md`.

### GM28 (selection)
Brief: a plan names a model that ends in the middle of the job window. Which
action?

Expected answer: Replace it and recost before confirming; keep the old route in
the rejected block with the end date. Not run it and hope. File:
`library/m9/playbook-watch-and-plan.md`.

### GM29 (selection)
Brief: the planned open model has a revenue clause and the client's group
revenue is unconfirmed. Which action?

Expected answer: Hold the open route; continue on the hosted route at a lower
look target and say so; reopen when the revenue is confirmed (needs the owner
for a paid licence). File: `library/m9/playbook-watch-and-plan.md`.

### GM30 (core)
What does Flux Fill [dev] do, and under which licence are its weights?

Expected answer: It inpaints and outpaints against a mask (the diffusers
example uses a maximum sequence length of 512). Its weights are under the
dev non-commercial licence. [S10831] [S10833] File:
`library/m9/sd-flux-workflows.md`.
