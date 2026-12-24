# Masters and deliverables to spec

Read when someone asks "what do I hand over": a social master, a
broadcast or cinema file, an outdoor screen file, an archive. The
bytes are the Film Editor's; the colour is yours. Sizes and codecs
for each destination are in platform-specs; read them before you
write a number here.

## Levels and range (all masters)

- Legal-range peaks at or under 94 per cent with the floor at 2 to 5
  per cent; out-of-gamut counted above 1 per cent [S2]. Full-range
  data tagged limited, or the reverse, is a fault to probe first.
- SDR tags: BT.709 primaries, transfer and matrix, limited range
  [S3].

## Bit depth and codec of the grade master

- A 10-bit 4:2:2 intermediate keeps gradients (sky, wall) that an
  8-bit one bands. Apple ProRes 422 is a 10-bit 4:2:2 intermediate
  codec; ProRes 4444 supports up to 12 bits per channel [S28]. Ask
  the Film Editor for a ProRes 422 HQ or equivalent master when the
  film has gradients or generated shots, and an H.264 or H.265 file
  only as the platform upload copy [judgment].
- Generated footage is usually 8-bit: a 10-bit master of it does not
  add detail; it only stops new banding from the grade (generated-
  footage-faults).
- A mezzanine master is made once, from the grade, and every
  upload copy comes from it.

## By destination (check the specs before you promise)

- Phone and social: BT.709 SDR, limited; ask for the upload copy and
  probe it.
- Web hero: BT.709 SDR, tagged; poster still in sRGB; two browsers.
- Broadcast TV: we make no broadcast master (5ay); work only to a
  station's own sheet if the client brings one.
- Cinema (advice only, not a service we sell): a DCP is a Studio output
  in Resolve [S23]; its own render
  in P3, gamma 2.6, 48 cd per square metre, never a retagged SDR file
  ([cinema and HDR finishing](cinema-and-hdr-finishing.md)); ask for the
  cinema's spec and measure the master against it (the client's own
  screening stays theirs).
- HDR wall: plays the SDR master at SDR white; no HDR master from
  model-made SDR pictures (hdr-and-wide-gamut).
- Outdoor screen: the screen's own gamut and brightness; ask the
  media owner's spec; the system does not test on site; say so.
- Archive: the 10-bit master plus CDL, LUT and project
  (version-and-hand-off).

For TV and outdoor, this pack holds no verified spec: the
destination's own sheet rules (platform-specs and out-of-home name
what they hold). Never claim a master "passes" a broadcaster's or a
cinema's check; say "to the spec supplied, probed".

## Resolution

Every piece is graded and delivered at the best upload size of its
network (packages/delivery-profiles). Films are 1080p or 720p only,
never 4K, whatever
YouTube allows (LEDGER 4dc). A social cut is not graded at cinema levels or
sized for a cinema file.

## One delivery table

Write one line per master (space; transfer; range; white; check;
owner), never one file for three screens:

- Cinema: P3 with DCI white; gamma 2.6; full range in the package;
  48 cd/m2; advice only, not a service we sell.
- Lobby wall: BT.709; BT.709 transfer; limited range; SDR white;
  probed, wall spec asked for; file owner Film Editor.
- Social 9:16: BT.709; BT.709 transfer; limited; SDR white; probed,
  crop checked; file owner Film Editor.

The colourist owns the numbers in each row; the Film Editor owns the
file; the client's authorised user releases.

## Probe before it leaves

Run the probe (tools.md): `color_primaries`, `color_transfer`,
`color_space`, `color_range`, and `signalstats` for floor and peak.
Compare with the stored copy of the grade. Done when the master names
BT.709 for the three, range `tv`, peak at or under 94 per cent, and
the numbers are in the pass.

## Failure modes

- An 8-bit master for a gradient-heavy generated film.
- A broadcast file made from a platform copy.
- A cinema or outdoor master with no spec in hand.

## Worked example (fixture)

Tharwa Advisory brand film with a smooth studio gradient: ask for a
ProRes 422 HQ master (10-bit) and an H.264 upload copy; probe shows
BT.709 on three tags, range `tv`, peak 93 per cent. A cinema file is
not requested, so none is promised.

## Choosing

- Social and web only: one SDR BT.709 limited-range master at the
  platform's upload size, 1080p at most. Not a cinema master.
- A broadcast or cinema destination with a sheet: the sheet's numbers.
  Not this pack's starting points.
- An outdoor screen: ask for the screen's peak and its spec; the grade
  must survive its brightness. Not a phone-class grade.
- An archive: the highest bit depth the grade master has, with the CDL
  and LUT. Not an upload copy.
- A deliverable list with a size and codec: from the platform-specs
  pack. Not memory.

Traps: promising a figure before reading the spec; no probe before the
file leaves.

Reopen if: a destination's spec changes.
