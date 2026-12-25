# Pictures: a client's phone photographs, made good

For whoever asks a client for photos, and whoever prepares them. Read
`concept/frame.md` first: the frame decides the crop. A snapshot is
never shipped as it came. Marks: [tried] we ran it; [case]; [craft].

## Ask for these shots, by name (R2)

Send the list in plain words; it takes them ten minutes. [craft]
1. Wipe the lens. No flash. Outdoors in open shade, or the first or last
   hour of sun; indoors beside a window with the lamps off.
2. Hold the phone level and step back: leave space all round the thing,
   because we crop.
3. The whole thing once; then three details, close: the part that is
   handled, the part that wears, the name on it.
4. Hands at work, not a person posing. Faces only with consent.
5. The whole set in one place and one light, the same day.
6. Send the files themselves (as a document, by e-mail or a link), not
   as chat pictures: chat sending shrinks them. [tried] a 1920 px file
   fills a 1440 px screen once and no more; a detail cut from it is
   about 500 px wide, too small for anything but a small place.

## What we then do

1. Crop for the frame. Cut away the street, the sky and the wall until
   the thing fills the picture; a wide band or an upright slice, not the
   whole snapshot. [tried] band 1890 x 790 from a 1920 x 1203 street
   photo; an upright slice of the same photo for the phone.
   Choose the upright slice by eye for its own subject; the middle of
   the wide crop is rarely it. [tried]
   Lettering in a photo that is not the client's (a supplier's name, a
   plate, another firm's truck) is a question to the client: whose is
   it, may it show? Never painted out or changed on a guess.
2. Crop to the detail before the whole where the files are large
   enough: a stitch, a coupling, a hinge. [case] forge-automotive 2-5.
3. Straighten: uprights upright, horizon level.
4. One grade over the whole set, so eight photos read as one hand.
   [tried] `eq=saturation=0.82:contrast=1.08:brightness=-0.03` with a
   small `colorbalance` and a light `unsharp`, by ffmpeg. On four unlike
   pictures a stronger grade halved the colour spread. Grade the photos
   only, never the page ground; match brightness by hand first.
5. Let the picture's cluttered edge fade into the ground, away from
   the subject: `mask-image:linear-gradient(transparent,#000 22%)`.
   Words sit on the ground above it, never on a dimmed photo (C1).
   [tried]
6. Lifted out on to one plain ground, with room round it, where the
   background cannot be cropped away. [case] bennos-light 3-4, kombu,
   rivian. The picture maker's edit does it (T10.7); check shape, label
   and count against the photo. Not tried by us with a phone photo yet.
7. Small cut-outs at different depths make one scene of several plain
   photos. [case] casa-momo 7-8.
8. Never enlarged past its own pixels (C50). Too small for a full
   screen: a smaller place, or a reference for the picture maker.
9. Another firm's name, a number plate, a stranger's face: cropped out
   or the photo is not used.

## Seen side by side

`docs/verification/clean-pool/raise/weak-strong.jpg`: one street photo
of a tanker, one set of words. Left, as it came, dimmed under a centred
headline. Right, steps 1, 4 and 5 and the frame of `concept/frame.md`.
The photo is a public-domain stand-in, not a client's.

Goes wrong: the best of eight snapshots stretched across the first
screen; a flash photo beside a daylight one; a filter instead of a
grade; asking "send some photos" and using what comes.
