# Licence traps: tools and code that look free and are not for agency work

Verified: 2026-12-20

Read before you pick a tool, library or starter for a client job. Open
source is not a free commercial licence. Our work is paid, so a licence
that allows non-commercial use only, caps revenue or binds the client's
site to its own terms is a stop.

Rule: for each tool on a job, write the licence name, the date you read
it, and the sentence that allows paid work, in the build notes. No
sentence, no tool. [judgment]

Pictures are made by Nano Banana 3, Flux 3.1 or Muse Image 2, by
kind (4zm), with Nano Banana 3 where layers are lifted out; films by
Muse Video 2 or Happy Wan. No other generator is taught or used here.

## Tools and repos with traps

Read the licence file on the day, never copy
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
- A hosted tool whose own terms differ from the code's: read the host's
  terms too.

## Sources

[S41129] Spark. [S41134] mp4box.js.
