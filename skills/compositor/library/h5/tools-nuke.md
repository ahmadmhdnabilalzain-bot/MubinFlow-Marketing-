# Nuke: node graph, channels, Python, hand-off

> Advice only: not a service we sell.
> Nuke is not ours and no step waits for a person; kept to read a
> returned script.

Verified: 2026-12-14

When you need X, read from the line of Y:
- Read or write a Nuke script handed to or from a person: "Graph".
- Script a repeat job: "Python".
- Keying, spill, ID mattes: "Keying and ID mattes".
- Whether to use it at all: "Choosing".

## When to use

Nuke is paid for commercial use; this agency does not own it. It is a
hand-over route (LEDGER 4bv): the agent teaches it to manual depth so
a brief to a Nuke artist is exact and the returned script can be read.
Needs the owner: any licence. Nothing was run in Nuke here: no licence
and no install. Everything below comes from the vendor pages named, and
is marked as read, not run.

## Graph

- A script is a graph of nodes. Read down the tree: the main stream
  runs through the left input (B, the background) of a Merge; the
  element is on the right (A) [judgment: the usual convention].
- Rule: one stream per input, a Read at the top, a Write at the end;
  label each Write with the shot, version and colour space.
- Layers and channels: one file can hold many layers (rgba, depth,
  motion, mattes). A Shuffle selects them; a multi-layer EXR carries
  them in one file [S7211].
- Rule: premultiply once. Merge expects premultiplied inputs for
  over; unpremultiply before a colour correction and premultiply
  after (`frameworks/alpha-colour-and-bit-depth.md`).
- Colour: Nuke works in linear light with a colour-managed viewer;
  view with the delivery transform and compute in the working space
  (`frameworks/cinema-delivery-exr-acescg.md`).
- Trap: a Merge with the wrong operation (plus for over) gives a white
  edge. Check the operation on every Merge in a script you receive.

## Keying and ID mattes

- Keylight is a colour-difference keyer: pick the screen colour; the
  matte comes from screen gain and screen balance; the despill uses a
  despill bias taken from skin or hair [S7213].
- Use the views: Screen Matte (the key alone), Combined Matte, and
  Intermediate Result for multipass keying, where a second Keylight
  uses "Add To Inside Mask" [S7213].
- Cryptomatte: pick objects by ID from a render, with motion blur,
  transparency and depth of field kept [S7210]. Ask a 3D artist for
  it on a product render, so no hand roto is needed.
- Deep: a deep EXR keeps several samples per pixel; flatten after
  merge [S7212]. Only for 3D with overlapping volumes.

## Python

- Nuke has a Python API: command line, node graph, channels,
  callbacks, and a farm concept [S7214].
- Use: batch a repeated job (every shot gets the same Write, the same
  naming and colour space); read a script to list its Reads and
  missing files.
- Rule: a script is data. Never run a script from a vendor or the
  web before reading it; it can run code on open.
- Could not run: no Nuke here; only read [S7214].

## Hand-off to Nuke

- Brief an artist with `playbooks/hand-off-to-nuke-and-after-
  effects.md`; add this list: working space, frame range with handles,
  shutter and lens notes, clean plate, matte notes, naming, and the
  gate per `playbooks/accept-returned-work.md`.
- Accept a script only with its renders, and open it to read its
  colour setup and every Merge.

## Choosing

- A hero film shot, a long matte job, a 3D render with passes: the
  craft is Nuke's; we have no Nuke route, so Blender or change it.
- Fits a short social clip: do not use Nuke; the free route is
  enough (`tools-fusion.md`, `tools-natron.md`).
- Fits a studio that already has seats: ask for the script back.
- Does not fit: a job with no money for an artist and no free route.
- The graph and node names are a vendor's, not standards.
