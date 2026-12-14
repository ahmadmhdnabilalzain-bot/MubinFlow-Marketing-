# Resolve colour page: node trees, mixers and layers

Verified: 2026-12-14

When you need X, read from the line of Y:
- What a node is and what feeds it: "Nodes and inputs".
- Serial, parallel and layer structures and their maths: "Structures".
- Isolate a subject and treat the rest: "Outside nodes".
- Where grades sit above and below the clip: "Grade levels".
- Keep a tree readable and fast: "Tidy and cache".
- Which structure fits which brief: "Choosing".

## When to use

Read it when you write the build sheet for a grade that the host will
build in Resolve, or when you read a tree that came back
(`../../playbooks/resolve-node-finishing.md` sets the order of the
agency's own nodes; this file is the reference under it). Source: the
DaVinci Resolve 20 Reference Manual, July 2025, chapters 143 to 146
[S10703]. Nothing was run: Resolve is not installed here and has no
daemon to start. Key names below are the manual's macOS ones; menu
labels move between versions [unverified].

## Nodes and inputs

- Every Corrector node has two inputs and two outputs: RGB in and out,
  and a key (alpha) in and out [S10703]. A node has an effect only when
  its RGB input and output are connected.
- A serial chain passes the output of one node to the next, so the
  order is the order of operations. The manual's own example: a clean
  sky key pulled from node 1's data keys worse if a desaturating node
  sits first, because the qualifier then samples less colour [S10703].
- The manual says most colourists spread operations across several
  nodes, "whether they need to or not", to sandbox volatile decisions
  that may be revised later; one node can hold several operations if
  you want a simpler tree [S10703].
- Add: serial after the selected node (Option-S), append at the end
  (Option-K), parallel (Option-P), layer (Option-L), outside
  (Option-O); windows come with a node as Node + CPW, LPW, PPW or PCW
  [S10703].

## Structures

Serial: one stream. Rule: put correction and balance first, the look
last, and every key-pulling node before any node that removes the
colour it samples. Trap: reversing a secondary and a desaturate gives
a worse key without any error message.

Parallel mixer: several correctors take the same input image, and the
mixer averages their adjustments equally, regardless of position
[S10703]. Rule: use it for overlapping soft tints that should blend
as if mixed optically, and for secondaries that must not disturb each
other's keys. Trap: it gives no priority; two overlapping windows will
average, not override. Parallel nodes are added by adding a corrector
beside the selected one; make a serial node first if a row of them
should hang off the selected node's output.

Layer mixer: the lowest input wins where adjustments overlap, and the
layers combine with a composite mode (the timeline's modes, such as
Add) [S10703]. Rule: use it when one adjustment must override another
(the manual's example: a skin-tone node overriding a cool, high-contrast
look), or when a mode is the look (Add of a blurred high-contrast copy
gives a glow). Strength is set by each node's Key Output Gain in the
Key palette, default 1.00; 0.50 halves that layer's effect [S10703].
Trap: input order is priority; rearranging the connections changes
the picture. A parallel mixer converts to a layer mixer, and back
(you lose composite modes) from the right-click menu [S10703].

Starting point for the agency's tree: serial correction nodes, one
parallel block for secondaries, one layer mixer only for a glow or a
skin override, the look in one switchable node last
(`resolve-node-finishing.md`). Depart when the host's Resolve cannot
build a node you named: say so in the pass and use a serial order.

## Outside nodes

A window or qualifier limits a correction to a region; an Outside node
is a corrector with Key Input Invert enabled, created with Option-O,
which applies its correction to everything the first node did not
touch [S10703]. Its RGB and key outputs connect to the new node
automatically. Rule: grade the subject and its surround as two nodes
that share one key, so the edge cannot gap. Trap: grading the inverse
by hand with a second window leaves a seam when the two edges differ.

## Grade levels

A clip's grade can sit at four levels: pre-clip, the clip's own node
layers, post-clip, and the timeline grade, which applies to every
clip. The manual: all node layers are applied in sequence, pre-clip
first, then the numbered layers, then post-clip [S10703]. A group
has its own pre-clip and post-clip graphs; the project setting "Post
Group Node Stack Layer" (General Options, Color) makes the last
layer run after the group's post-clip graph [S10703].
Rule: put the input conversion and the exposure balance pre-clip, the
shot's own work in its nodes, the look and output limits in the
timeline grade (one place to change a whole film).
Trap: a timeline-level look also touches titles and graphics that were
added on that timeline; say what it covers in the pass.

## Tidy and cache

- Label every node; labels travel with a saved still [S10703]. Use
  Enable/Disable All Nodes (Option-D) and the viewer's Bypass Color
  and Fusion Effects to see before and after. Disabled nodes are not
  rendered.
- Compound nodes nest a set of nodes into one; double-click to open,
  and a compound's own adjustment is lost if you decompose it unless
  you copy it first [S10703].
- Render cache: Smart mode caches nodes automatically; User mode
  caches only nodes you flag (right-click, Node Cache, On), together
  with everything upstream of them [S10703]. Rule: cache before a
  heavy node (noise reduction, a tracked mask), not after.
- Copy a node between clips with Option-drag; ripple does not carry a
  change to the same node on other clips unless done by hand [S10703].

## Choosing

- One film, many shots, one look: serial per-shot nodes, a timeline
  look node. Not a layer mixer for the look: it adds input order to
  track for nothing.
- A product shot with a hero colour and a neutral surround: window or
  qualifier plus an Outside node. Not a second window.
- A skin override under a heavy stylised look: layer mixer, skin node
  on the lower input. Not a parallel mixer: it averages and the skin
  stays tinted.
- A glow or halation: a layer mixer in Add with a blurred copy at
  reduced Key Output Gain (`../h3/looks-catalogue.md`). Not a plug-in
  that is Studio only unless the edition is Studio.
- A look a person must re-edit months later: labelled nodes, one per
  job. Not one node with everything in it.
