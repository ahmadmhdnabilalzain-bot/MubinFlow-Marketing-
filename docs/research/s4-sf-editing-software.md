# S4 scout SF: editing software an agent can drive

Read on 2026-12-06 from public pages; addresses are given. Prices are
US dollars unless named, list prices that day. "Not found" means the
page did not say. "Mine" marks my arithmetic. Many maker pages
(helpx.adobe.com, blender.org, autodesk.com, forum.blackmagicdesign
.com) refused my fetcher (HTTP 403); where I used a search summary
or a third party I say so: (M) maker page read, (S) search summary
only, (T) third party. Nothing here says a use is lawful, certified
or accepted by a regulator; it says what a text asks and who must
check it. No client is named.

## The question

The owner's rule (LEDGER 4av): FFmpeg is not enough and a consumer
editor is not acceptable. Which software of the standing of Premiere
Pro or DaVinci Resolve can a program drive end to end, on what
machine, under what licence?

## The answer first

- One product is both first rank and drivable by program on a server:
  DaVinci Resolve Studio (Python, `-nogui`, Linux). Its licence text
  for server or many-client use was not public: ask in writing first.
- Resolve 21.1 (Sept 2026) moved Python scripting to Studio only.
- Adobe's terms bar unattended automated use unless a Sales Order
  permits it, and hosted or third-party use of Media Encoder.
- Avid and Flame have no way in without a person at the screen. Nuke
  and Baselight run headless, for compositing and grading only; Nuke's
  EULA bars service to third parties; Baselight is by quote.
- Blender is the only one with no licence barrier to server use of its
  output: a real editor and film-editor, but below Resolve. The reserve.
- A render machine in the UAE region: about $1 an hour (mine, from a
  third-party price file). The licence, not the machine, is the risk.

## 1. DaVinci Resolve and Resolve Studio

Version: 21.1, readme "Updated September 08, 2026" (M, blackmagicdesign
.com/support/content/readme/59dd4eef1f4941c29fb8dc48b33f5c87).

**Scripting and the free version.**
- The readme says "We have moved the ability to script in Python to
  the Studio version" (M, 8 Sep 2026). Puget Systems (T, 10 Sep 2026,
  pugetsystems.com blog) says scripting left the free edition
  entirely; whether free keeps Lua: sources conflict. Plan on Studio.
- Languages: Python 3 and Lua. The maker's text is README.txt in the
  install's Developer/Scripting folder; I read a quoted copy for
  v21.0.4, updated 24 Jul 2026 (T, gist.github.com/X-Raym/
  2f2bf453fc481b9cca624d7ca0e19de8). Re-check against the install.
- External scripts need Resolve running and three environment
  variables (T copy of the README).

**What the interface reaches** (T copy of the README, v21.0.4):
- Project, media pool: bins, import, clip properties, markers, proxies.
- Timeline: create from clips with in and out, tracks, markers,
  compound and Fusion clips. Import of AAF, EDL, XML, FCPXML, DRT,
  ADL, OTIO; export of AAF, DRT, EDL, FCP7 XML, FCPXML, OTIO, ALE,
  CSV, HDR and Dolby Vision files. FCPXML 1.3 to 1.7 unsupported.
- Colour: node graph, `SetLUT`, `SetCDL`, `CopyGrades`,
  `ApplyGradeFromDRX`, reset, versions, colour groups with pre and
  post clip graphs. Stills: `GrabStill`, galleries, `ExportStills`.
  "Matched looks": grab a still from a hero shot, apply its grade to
  other shots. Judging the match is the agent's job (bench of ED).
- Fusion: comps on timeline items, add, import, export, load.
  Fusion node-level edits go through the Fusion object (not read).
- Fairlight: insert audio, presets, voice isolation, track format,
  track lock. Loudness scripting: not found.
- Stabilise: `Stabilize` returns true or false. Smart Reframe is
  listed. Render: queue, settings, presets, start, stop, status.
- Not proven by me: scripted Fusion nodes, Fairlight loudness, the
  claimed MCP server (T, newsshooter.com, 7 Sep 2026).

**Headless, Linux, graphics card.**
- `-nogui` with scripting working: from the README copy (T). No
  maker web page found saying so. Test it before relying on it.
- Linux needs (M, 21.1 readme): Rocky Linux 8.6; 32 GB memory; a
  discrete card with at least 4 GB; OpenCL 1.2 or CUDA 12.8; NVIDIA
  Studio driver 580.119.02 or newer, or AMD's official driver.
- Docker: no maker statement found. A community image (T, github.com/
  fat-tire/resolve) ships no Resolve and calls activation in a
  container "untested and at your own risk".

**Licence and price.**
- Studio $295 once (M, blackmagicdesign.com/products/davinciresolve,
  no date). Monthly rental exists (M, help.cloud.blackmagicdesign.com/
  license-manager/); its price: not found (T: £25 in Sep 2025).
- Activation: a key on two computers at once (T, forum snippets;
  no maker page); a dongle was the older way; current status unclear.
- The EULA is in the installer; no public maker text found. Forum
  posts (T) say the free version may be used commercially and that
  the licensee may not rent or sublicense. Nothing found on servers,
  service bureaux, software acting for many clients or network
  rendering. **Ask Blackmagic in writing** (section 12).

**Fusion Studio** 21: $295 (M, blackmagicdesign.com/products/fusion/
compare), "activated using a DaVinci Resolve license", Lua and
Python, unlimited free render nodes, network rendering. A render-node
program by name: not found. It is the compositing reserve inside the
Resolve family.

**Blackmagic Cloud**: project libraries and storage; no rendering, no
developer API found.

## 2. Adobe Premiere and After Effects

Premiere 26.0 announced 4 Mar 2026 (M, community.adobe.com); UXP
changelog shows 27.0.0 (M, no date).

**Scripting.** UXP is the official route since 25.6 (M, developer.
adobe.com/premiere-pro/uxp/changelog). Logged: create sequence from a
preset path, export AAF, start a Media Encoder batch, MOGRT text,
export a frame. Lumetri, Warp Stabilizer, Essential Sound, import,
razor cut: no Adobe page confirms or denies; unproven. UXP runs
inside the app; nothing says it runs with no one at the screen.
ExtendScript is being replaced; no official end date (S). After
Effects has scripting and `aerender` (S; helpx.adobe.com refused me).

**Terms** (M, read as PDFs):
- Adobe PSLT for Creative Cloud, 2026v1, s1.2: "Customer must not
  install or access ... the On-premise Software for operations not
  initiated by an individual User (e.g., automated server processing
  or robotic process automation, whether deployed on a client or
  server) unless permitted in a Sales Order."
  adobe.com/cc-shared/assets/pdf/legal/terms/enterprise/pdfs/
  pslt-creativecloudanddocumentcloudsubstance3d-ww-2026v1.pdf
- Same, s28: After Effects render engines allowed "within its
  intranet". s30: Media Encoder not "as part of a hosted service", not
  "on behalf of any third party", not "on a service bureau basis".
- Software Additional Terms, 18 Jun 2024 (M): two computers a user,
  not at once; a virtual environment counts as a computer; barred:
  "host or stream the Software", remote access by third parties.
- Reading (mine, not legal advice): a product serving many clients
  by software is outside what is written. Needs Adobe's written yes.

**Price** (S, helpx.adobe.com plan page, no date): Creative Cloud
Pro $69.99 a month; Premiere alone $22.99 (a third party in Oct 2026
agrees). After Effects alone, and Teams prices: not found.

**Cloud interfaces** (M, developer.adobe.com/audio-video-firefly-
services): templated graphics render, Reframe, Translate and Lip Sync,
Dub, Text to Speech, Text to Avatar; none edits a timeline. Frame.io
V4 API: review and assets only. Interchange: AAF, EDL, FCP XML (S);
OTIO in beta (T). Premiere ACES: none found; After Effects has OCIO
2.5.1 and ACES 2.0 from 26.5 (S). Windows and macOS only.

## 3. Avid Media Composer

2026.8 (M, resources.avid.com ReadMe). Windows or macOS; no Linux. The
partner Panel SDK works inside the app and Avid is "not actively
onboarding new partners" (M, connect.avid.com). 2026.8 widens the API
for sequence creation with OTIO (T, digitalproduction.com, 10 Sep
2026); headless use: not found. Ultimate $539.99 a year (S);
Enterprise "Talk to us" (M). Not drivable by program as published.

## 4. Foundry Nuke

17.1, 20 Aug 2026 (T). Prices (M, foundry.com/nuke, no date): Nuke
$3,839 a year; NukeX $5,219; Studio $6,379; Nuke Render $462 a year.
`-x` renders Write nodes with a render licence by default (M,
learn.foundry.com). Qualified Linux: Rocky 9; NVIDIA CUDA 12.8 or
later optional (M, foundry.com/products/nuke/requirements).
EULA, March 2026 (M, foundry.com/on-prem-eula): render licences are
for rendering "without a user, in a non-interactive capacity" (2.2),
so headless is allowed; but 3(e) bars use "to provide a service ...
to any third party" and "on any project other than a project produced
by Licensee". A product serving clients is, on my reading, that.
Indie bars render nodes and automation. Needs Foundry's written yes.

## 5. Autodesk Flame

2027.2, Nov 2026 (T). The Python API runs in the console inside the
app; no headless mode found (M, help.autodesk.com Flame-API). Rocky
Linux or macOS (T). Rental $5,215 a year (T, 2026). OTIO basic
sequences, AAF, XML, EDL; OCIO with ACES 2.0 (M summary). Runs on AWS
under the on-premises licence model (M, autodesk.com/flame-on-the-
cloud-faq). Automation terms: not found. Not drivable without a person.

## 6. FilmLight Baselight

Baselight 7, 21 Jan 2026 (M, filmlight.ltd.uk press page). FLAPI:
JSON-RPC 2.0 over WebSockets; Python, JavaScript, NodeJS, Java (M,
filmlight.ltd.uk/support/documents/filmlightapi/). Classes seen:
Scene, Shot, RenderSetup, Export, QueueManager; timeline and cut
calls: not confirmed. RENDER runs with no GUI on customer NVIDIA
hardware (M datasheet, 2021, out of date). Licence by quote; the API
is supported "within the standard licensed constraints". Price and
server terms: not found. Runs on AWS (M, aws.amazon.com/blogs/media).
The feature-film grading finisher: an enquiry, not a purchase.

## 7. Blender

5.3, released 10 Nov 2026; 5.2 LTS to July 2028 (M, projects.
blender.org developer docs release notes).
- Editor: the video sequencer is "a complete video editing system"
  (M, docs.blender.org video_editing): movie, image, sound, scene,
  mask, clip, text, adjustment strips; speed, multicam, transitions;
  colour modifiers (balance, curves, hue, white balance); audio
  pitch, echo, equaliser; proxies; FFmpeg encode.
- Film Editor (compositing): node based; keying; Stabilize 2D from the Movie
  Clip
  Editor; tracking; Open Image Denoise.
- Python: `blender -b file.blend --python x.py`; `bpy` sequence
  editor (M, docs.blender.org/api). No X server needed.
- Colour: OpenColorIO built in; ACES 1.3 and 2.0 views, ACEScg,
  AgX (M, render/color_management). Interchange: OTIO only in the
  5.3 manual, with effects "interpreted differently or omitted"; EDL,
  AAF, FCPXML not found.
- GPU: CUDA compute 5.0+, OptiX driver 575+, HIP RDNA1+ (M).
- Licence: "The GPL only applies to the Blender application and not
  the artwork you create with it" (M manual). Output free for any use
  (S, blender.org/about/license). GPL duties arise on distributing the
  program; hosted use: no maker wording found (blender.org refused my
  fetcher). Python scripts using the API must be GPL-compliant (S).
- Gap against Resolve: no pro grading surface, no Fairlight-class
  mixer, no AAF or EDL. Fine for a stylised short; not first rank.

## 8. Cloud services an application can call

- Shotstack: JSON edit API, templated; 20c a minute pay-as-you-go, 5c
  at volume (M). Creatomate: templates, $45 a month for 2,000 credits
  (M). JSON2Video: $49.95 for about 120 minutes (M).
- AWS MediaConvert: transcode, IMF input, UAE region since 26 Mar 2024
  (S); current price not readable. Frame.io: review and assets, about
  $13-15 a seat (T, sources conflict). Descript API: AI edits, $16 a
  seat (S). Cloudflare Stream: $5 per 1,000 stored minutes (M, 27 Oct
  2026). Mux, Cloudinary, Hybrik, Vantage: delivery or transcode.
  Runway API: generates, $0.01 a credit; edits no timeline.

No cloud service that professionals use finishes a timeline by API;
real finishing is Resolve, Baselight, Flame, Nuke or Blender on a
rented machine. Template APIs suit end boards and resizes. Terms for
use for clients: not found for any. Sources: shotstack.io/pricing;
creatomate.com/pricing; json2video.com/pricing; aws.amazon.com/
mediaconvert/pricing; developers.cloudflare.com/stream/pricing.

## 9. One render machine, rented

On-demand, an hour, third-party price files unless stated; indicative.

- AWS UAE (me-central-1): g6.xlarge (L4 24 GB) 0.99 Linux, 1.17
  Windows; g5.xlarge (A10G) 1.23 / 1.42; g6e.xlarge (L40S 48 GB) 2.28.
- AWS us-east-1 g4dn.xlarge (T4) 0.53 / 0.71 (not in the UAE region).
- Azure UAE North: 1/6 A10 0.65 / 0.93; full A10 4.58 / 6.23.
- Lambda A10 1.29; RunPod RTX 4090 0.89; Paperspace A4000 0.76,
  Windows VMs allowed. Windows on Lambda and RunPod: not found.

Sources: instances.vantage.sh (T, undated); prices.azure.com (M);
lambda.ai/pricing; runpod.io/pricing; Paperspace docs (29 May 2026).
Google Doha lists no GPUs (S). AWS GRID drivers sit under NVIDIA's
GRID EULA (M); Azure A10 v5 includes a GRID licence (S).
Mine: a 12-minute trailer-class finish with 40 hours of machine in a
month costs about $40 at 0.99. The software licence, not the
machine, is the cost and the risk.
Open: whether a Resolve Studio key works on a cloud machine
(a third party says VMs often burn a separate activation; no maker
statement) and whether a dongle can be used at all.

## 10. Can an agent drive it end to end today?

For Resolve Studio on a Rocky Linux machine with an NVIDIA card:

| Step | By program? | Basis |
|---|---|---|
| Conform many clips | yes: import, build, EDL/XML/OTIO | API list (T) |
| Cut | yes | timeline calls |
| Grade shot by shot | yes: nodes, LUT, CDL, stills, groups | API list (T) |
| Match looks | yes to apply; judging is the agent's | bench of ED |
| Stabilise | yes; result true or false | API (T) |
| Composite | partly: Fusion comps load; node-level unproven | gap |
| Mix sound | partly: presets, isolation; loudness not found | gap |
| Render | yes: queue, preset, start, status | API |

A person is still needed for: a first test that `-nogui` plus scripts
run on the chosen image; Fusion node authoring if the API does not
reach it; Fairlight loudness; licence activation; any taste check the
owner wants. I ran nothing: none of this is tested.

## 11. Ranked recommendation

1. **DaVinci Resolve Studio** on Linux, as the editor, film-editor and
   finisher, driven by Python. Reason: the only first-rank product
   with a published program way in, a headless flag, Linux, a Fusion
   page, Fairlight and ACES in one licence at $295. Condition: write
   to Blackmagic first (below). Do not buy before the answer.
2. **Reserve: Blender 5.3 plus FFmpeg**, with OpenTimelineIO as the
   timeline carrier. Reason: GPL, output free, scriptable, ACES, no
   licence barrier to server use. Weaker as a finisher. It also
   keeps the product alive if Blackmagic refuses or changes terms
   again, as the September 2026 change shows it can.
3. **Add-on for effects: Nuke Render or Fusion Studio**, only after a
   written yes from Foundry (EULA bars service to third parties);
   Fusion Studio ($295, free render nodes) is the nearer fit.
4. **Baselight RENDER** for grading at feature level: enquire, no
   price. Not first because cost and terms are unknown.
5. **Not recommended now:** Premiere and After Effects (terms bar
   unattended and hosted use; Windows only), Media Composer and Flame
   (no program way in). Template services serve end boards only.

Interchange: carry the cut as OpenTimelineIO 0.18.1 (Apache 2.0; T,
pypi.org/project/OpenTimelineIO, 9 Nov 2025). Adapters for AAF, EDL,
FCP XML, FCPX XML exist, community supported (M, opentimelineio.
readthedocs.io); effects and retimes are lost (T). Colour: OpenColorIO
2.6.0, 1 Oct 2026, ACES 2.0 configs since 2.4.2 (T, pypi.org/project/
opencolorio). Keep one ACES config for all tools.

## 12. Decisions that are the owner's

- Which software the money goes to: Resolve Studio ($295 once, or
  rental) and a render machine (about $1 an hour), after the
  written answers. The lead recommends this order.
- Authorising the lead to write to Blackmagic, Adobe and Foundry
  (contacts real people). Questions, in this order:
  1. Blackmagic: may Resolve Studio run unattended on a server we
     control, driven by our software, to make clients' films for
     our own customers? Per machine or per client? Activations in a
     virtual machine; dongle on a cloud machine; is `-nogui` with
     external scripting supported; is a container allowed?
  2. Adobe (only if wanted): a Sales Order for non-user-initiated
     use; hosted service; third-party work.
  3. Foundry: render licences for work made for third parties.
  4. FilmLight: price and terms for RENDER and the API.
- Accepting that a supplier can change terms (the 21.1 change).

## 13. What remains unknown

- The Resolve EULA on servers, many clients, activation counts; whether
  Blackmagic supports `-nogui` with scripts; free-version Lua.
- Scripted Fusion nodes; Fairlight loudness; headless containers.
- UXP reach in Premiere; ExtendScript end date; After Effects price.
- Nuke Python version; Baselight timeline calls and price; Flame 2027
  price; Avid headless use; Blender hosted-use wording and EDL/AAF
  add-ons; MediaConvert price; Oracle and Google UAE GPU prices.
- All quality: no test of mine; no independent test of an agent
  finishing a trailer in any of these was found.
