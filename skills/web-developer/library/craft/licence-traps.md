# Licence traps: models that look free and are not for agency work

Verified: 2026-12-15

Read before you pick a model, checkpoint or tool that "has open
weights" for a client job: an image, a cut-out, a 3D model or a
video clip. Open weights are not a free commercial licence. Our work
is paid, so a licence that allows non-commercial use only, caps
revenue or limits territory is a stop until the lead says otherwise.
This page records what each text says on the date above; it is not
legal advice and gives no clearance. Licences change: read the
current text before use.

Rule: for each model on a job, write the licence name, the date you
read it, and the sentence that allows paid work, in the build notes.
No sentence, no model. [judgment]

## The five traps

| Model | What the text says | Trap |
| --- | --- | --- |
| FLUX.2 [dev] and [klein] 9B | Non-commercial licence | Paid work |
| BRIA RMBG 2.0 | CC BY-NC 4.0 weights | Cut-outs |
| Stable Diffusion 3.5 | Free below USD 1M revenue | Revenue cap |
| Hunyuan3D 2.0 and 2.1 | Territory excludes EU, UK, Korea | Territory |
| LTX-2 | Paid licence from USD 10M revenue | Revenue cap |

### FLUX.2 [dev] and FLUX.2 [klein] 9B

- The weights come under a FLUX non-commercial licence: [dev] under
  "FLUX [dev] Non-Commercial License v2.0"; the README table links the
  9B models to "FLUX Non-Commercial License v2.1" (its prose names the
  [dev] file) [S41135][S41136].
- It grants use "solely for your Non-Commercial Purposes". Its own
  definition says use for revenue-generating activity, or in direct
  interaction with end users, is not a non-commercial purpose
  [S41135]. A client job we are paid for is revenue-generating.
- The text also says outputs may be used for any purpose, including
  commercial. Do not lean on that line to run the model for paid
  work: the grant to use the model is a separate sentence, and it is
  limited. Ask the lead; a commercial licence is a purchase, so the
  owner decides. [judgment]
- Allowed instead: FLUX.2 [klein] 4B is listed under Apache 2.0 in
  the project's own README [S41136]. Check the model card of the
  exact checkpoint before use.

### BRIA RMBG 2.0 (background removal)

- The model card says the weights are open for non-commercial use
  only, released under CC BY-NC 4.0, and that commercial use needs an
  agreement with BRIA or its hosted API [S41137].
- Trap: a cut-out step buried in a pipeline or a ComfyUI graph. A
  product shot for a client is commercial use. Use a cut-out method
  whose licence you have read, or the vendor's commercial route if
  the owner buys it. [judgment]

### Stable Diffusion 3.5

- The Stability AI Community licence is free for individuals and
  organisations under USD 1M annual revenue, "regardless of the
  source of that revenue"; above it an enterprise licence is
  needed [S41138]. The licence counts the whole organisation, not
  the job or the client.
- Trap: a growing agency crosses the cap without noticing. Record
  the revenue test in the build notes, and ask the lead before use.
  [judgment]

### Hunyuan3D 2.0 and 2.1 (image to 3D)

- Both community licences say they do not apply in the European
  Union, the United Kingdom and South Korea, and that use of the
  works or their output outside the "Territory" is unlicensed
  [S41139][S41140]. They also require a licence from Tencent above 1
  million monthly active users on the release date [S41139].
- The UAE is inside the territory. The trap is where the 3D model is
  shown: a client site is public worldwide. Whether showing a
  generated model to a visitor in the excluded places is "use" is not
  settled by this page; do not choose Hunyuan3D for a public page
  without the lead's answer. [judgment]

### LTX-2 (video)

- The LTX-2 Community Licence Agreement is free to use, but entities
  with annual revenue of USD 10M or more need a paid commercial
  licence, and the test counts subsidiaries and affiliates together
  [S41141]. It also carries a use-restriction attachment that applies
  to outputs [S41141].
- Trap: the client's size. A client above the cap who runs the files
  is a different case from us running them; the text speaks of the
  entity that uses the model. Ask before promising it. [unverified]

## Tools and repos with traps

Same rule as models: read the licence file on the day, never copy
code into client work, and note the licence in the build notes.

- Webstudio: the core is AGPL-3.0-or-later and its animation
  package is proprietary under its own EULA [S46108]. Copying code
  from AGPL software can bind the client's site to the same terms.
- Plasmic: MIT outside `platform/`, AGPL-3.0 inside it [S46109].
  Check which folder a file sits in before reuse.
- Monkeytype: GPL-3.0 [S46110]. Copied code makes the client's work
  GPL.
- A repo with no licence file: all rights are reserved, so no one
  may copy or adapt it [S46111]. A tutorial starter template with
  no licence is reading material, not a base.
- A licence that allows reuse still asks for its notice; keep it.
  [judgment]

## Libraries on this page's side of the line

Spark (MIT) and mp4box.js (BSD-style) are permissive [S41129]
[S41134]; fonts are checked on their own
[Arabic fonts](../rich/fonts-arabic-english.md); glTF assets on
[open glTF assets](3d-gltf-assets.md).

## Failure modes

- "Open source" in a headline taken as "free for clients".
- A licence read once, months ago, for a model that was updated.
- A model reached only through a hosted tool whose own terms differ:
  read the host's terms too.

## Sources

[S41129] Spark. [S41134] mp4box.js. [S41135] FLUX [dev] licence.
[S41136] FLUX.2 README. [S41137] RMBG-2.0 card. [S41138] Stability
licence. [S41139] Hunyuan3D 2.0. [S41140] Hunyuan3D 2.1. [S41141] LTX-2.
