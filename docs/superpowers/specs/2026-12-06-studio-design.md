# The studio: motion graphics inside the product (design)

Owner's direction: `docs/direction/2026-12-06-owner-direction-28.md`
to `-30.md`; the lead's reading: `LEDGER.md` 4ab to 4ad.

## Intent

The product's own agents, run through the API with no one in a chat,
must be able to make video at the level the five leading companies
of a client's field would put on their own pages. Two samples made
by an agent animating from nothing, in code, were scored 2 out of 10
by the owner. The answer is not a better prompt. It is a studio the
product owns: proven building blocks, a renderer, and knowledge
generated from both, so that every agent composes from the same
high floor and the result does not depend on who is running it.

## Goals

- Everything a media agent needs to make a finished piece is in the
  repository and the render service: no tool or skill that exists
  only in a developer's session.
- A piece is described as data (a composition), not as animation
  code written afresh each time; the same composition renders to the
  same frames anywhere.
- A library of components, each built once to the level of the best
  tool that offers it, each tested by rendered frames.
- The agents' knowledge of the library is generated from the code,
  so the packs cannot drift from what the studio does.

## Not goals, and what would make it a failure

- Not a video editor for people; there is no interface.
- Not a generator of pictures: real footage, photographs and
  photoreal generated shots come from the client and from the
  generating services (`media-generation`); the studio dresses,
  animates, grades, letters and assembles them.
- A failure if an agent can still deliver a drawn stand-in for a
  product, or if a component looks like a template a viewer has
  seen a hundred times, or if a third party's code, templates,
  fonts or footage are copied without a licence that allows it.

## Approaches considered

1. **Agents write animation code per piece** (what the samples
   did). Flexible; the quality is whatever the agent manages that
   day, nothing accumulates, and nothing is tested. Rejected.
2. **Rent a template service.** Fast to start; the product then
   looks like every other customer of that service, pays per render,
   and cannot set Arabic or a brand's own motion as it wishes.
   Rejected as the base; a service may still be used for one job.
3. **A studio of the product's own on open-source foundations**
   (chosen). A composition format, a library of components, a
   renderer on a headless browser and FFmpeg, open-source libraries
   used under their licences, methods of proprietary tools rebuilt
   from what those tools publicly do. More work now; everything made
   is kept, tested and shared by every agent.

## The parts

- **Package** `packages/studio` (`@payroll/marketing-studio`).
- **Composition.** A schema: canvas (size, rate, length), fonts,
  sources (footage, photographs, sound, by file reference), tracks
  of clips, each clip a component id with typed properties and its
  in and out times, sound cues, and the safe zone of the
  destination. Words are data and carry their language and
  direction. A composition is validated before it is rendered and
  refused with reasons an agent can act on.
- **Components**, in families: type in motion (Latin and Arabic,
  one language or two), transitions, camera (push, parallax, depth,
  3D), picture (footage and photograph treatments, masks, product
  cut-outs placed in a scene), finish (grade, grain, bloom, light),
  data (counters, charts, maps), brand (logo reveals, lower thirds,
  end cards), sound (cue-synchronised effects, ducking, a beat
  grid). Each is a pure function of its properties and the time:
  the same frame number always gives the same picture.
- **Renderer**, behind one interface: composition to a seekable
  page, frames captured by a headless browser, encoded with FFmpeg
  with the sound mixed. HyperFrames (Apache-2.0) is the first
  implementation where it serves; a direct frame capture is the
  fallback. Remotion is not a dependency of the studio: its licence
  asks a fee of a company above a small size, which is the owner's
  decision.
- **Proof.** Every component has rendered-frame tests (stored
  hashes or a similarity floor for named frames), invariants (text
  inside the safe zone, contrast, nothing missing in any frame),
  Arabic cases, and a determinism test. A component with no
  rendered proof is not in the catalogue.
- **Knowledge.** `npm run gen` writes the component catalogue into
  the `motion-design` pack from the components' own metadata: what
  each is for, its properties, what it must not be used for, and a
  worked composition.
- **Licences.** Dependencies are MIT, Apache-2.0, BSD or ISC and
  pinned; anything else is reported and not used until decided.
  Third-party notices are kept in the package. For a proprietary
  tool, only its publicly visible behaviour is studied.
- **The bar.** A finished piece is still judged beside reference
  pieces of the top five of the client's field
  (`docs/standards/quality-bar.md`); the studio raises the floor, it
  does not replace the judge.

## Order of work

1. Pilot (S1): the package, the composition schema, the renderer
   interface with one implementation, the test harness, the
   generated catalogue, and one family end to end (type in motion)
   with a picture layer under it and an end card.
2. In parallel with the pilot: a survey of open-source code worth
   building in, with licences; a study of what the strong tools and
   the leading brands' work actually do, effect by effect; an audit
   of what the lead's session knows that the packs do not.
3. After the pilot is accepted: the other families, one worker
   each, from the study's list.
4. The render service behind the Media port, then a finished piece
   judged beside its references.

## Left to the builder

File layout inside the package; the test similarity measure; how a
component declares its metadata; the page runtime.
