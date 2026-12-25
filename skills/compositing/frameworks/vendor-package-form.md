# Framework: the vendor package

> Advice only: not a service we sell.
> We use no outside vendor. Films are 1080p at most (1920 wide): no
> 4K, 2K cinema or broadcast master (5ay).

Verified: 2026-12-11

## When to use

More than one desk vendor works the same film. One package, written
before any vendor starts, makes their work fit together. Every vendor
works to it; a vendor who cannot is refused or re-priced, never
allowed to keep a private pipeline. Playbook: [run many vendors](
../playbooks/run-many-vendors.md).

## The form (copy into the pass; fill every field)

```
Film: <id>             Package version: v<n>, <date>
Working space: ACEScg (AP1), scene-linear
Files in and out: OpenEXR, half float, lossless (ZIP or PIZ)
Bit depth: 16-bit half float; depth channels 32-bit float
Alpha: straight for cut-outs; premultiplied for emissive elements;
       stated per layer in the return note
Range: full for EXR; limited only inside the proxy
Frame rate: 24            Frame padding: 4 digits
Size: <w> x <h> per master; one composition per delivery size
Name: <film>_<shot>_<task>_v<nnn>.<frame>.exr
HDR master: <none, or transfer curve (PQ or HLG), primaries (BT.2020
       container; mastering display, such as P3-D65), peak nits,
       grade owner (the Film Editor, named)>
Plate decode: once, by <vendor or tool>, to linear
Proxy: H.264, labelled PROXY, one encode
Returns: shot folder, EXR sequence, proxy, return note, element ids
Credentials: kept or "Not known"; label list per shot
```

All fields are required. The form is read by the vendor and by an
automated check on every return.

## The return note (one per shot, per version)

```
Shot: <id>     Task: <task>     Version: v<nnn>
Frames: first <n> last <n> count <n>
Size / rate / colour tag / alpha type: <values>
Elements used: <E-ids from the licensed-element log>
Models used: <none, or tool and version>
Held for machine check: <ranges, or None>
Hours spent: <h>
```

## The integrity check (first on every return, before any look)

1. Frame count equals the cut's count for the shot.
2. Size and rate match the package.
3. Colour tag and alpha type match; no unexpected premultiply.
4. No missing, duplicate or black frame; names follow the pattern.
5. Depth and layers present where the task needs them.
6. Proxy matches the EXR on three frames (first, middle, last).
7. Credentials state and element ids listed.

A return that fails the check goes back at once and is not looked at.
A third return of the same shot stops the line: the lead and the
Creative Director decide (replace the shot, change the vendor, change
the cut in the edit pass).

## The delivery matrix (one row per delivery)

```
Delivery        Size        Source composition       Owner   Price
cinema master   2048 x 858  main                     V-A     in quote
HDR master      1920 x 1080 re-comp from main        V-A     extra
9:16 social     1080 x 1920 own composition          V-B     extra
LED wall loop   7680 x 1080 own composition (4 x 16:9)  V-A  extra
```

No 4K master is made or quoted (5ay): the HDR master is 1080p.

- 483 px is the width of a 9:16 window cut from a 2048 x 858 frame
  (858 x 9 / 16 = 482.6), a 2.24 times enlargement to 1920 lines: a
  cut to another shape is not a crop, it is a new composition, priced
  and owned.
- 7680 x 1080 is four 1920 x 1080 panels side by side and a ratio of
  7.11 to 1; it needs its own composition.
- Social deliveries stay at the network's size ([delivery profiles](
  ../../platform-specs/SKILL.md)); films are 1080p or 720p only, never
  4K.
- An HDR master is a grade, not a conversion: the vendor returns
  ACEScg EXR; the named grade owner sets the transfer curve, the
  primaries and the peak, and the vendor never picks them [judgment].
  A row with no HDR line is delivered SDR and says so.
- A re-composition is a new row of work with its own hours, measures
  and check; it is never free.

## Choosing

- One package for every vendor: fits any film with two or more desk
  vendors; no private pipeline.
- A vendor's own pipeline: only if it returns ACEScg EXR to the package
  and passes the integrity check; otherwise refuse or re-price.
- An SDR matrix: the default; an HDR master only where a named grade
  owner sets curve, primaries and peak.
Near alternative: a looser "send what you have" brief; fits a single
trusted vendor on a short job, not several, where mismatched colour
space costs a re-composition.

## Failure modes

- A vendor working in sRGB 8-bit "because it is faster".
- A matrix with the vertical and the LED loop as crops.
- An HDR delivery with no curve, primaries or grade owner written.
- A return looked at before it is counted.
