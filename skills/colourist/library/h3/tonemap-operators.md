# Tone-map operators: HDR to SDR, compared on numbers

Verified: 2026-12-14

When you need X, read from the line of Y:
- The FFmpeg chain that does HDR to SDR: "The chain".
- What each operator does to a given brightness: "The run".
- Which operator for which brief: "Choosing".
- When to stop tone-mapping and trim by hand: "Depart when".

## When to use

Use when an HDR or HLG source (a phone clip, an HDR10 master) must
become an SDR file for a platform or client who cannot show HDR. The
trim method inside Resolve and Dolby Vision is
`dolby-vision-and-hdr-trims.md`; tags on the result are
`container-tags.md`.

## The chain

FFmpeg's `tonemap` filter works on single-precision float and linear
light, so the picture is linearised first and converted afterwards by
another filter such as `zscale` [S7013]. The documented form:
`zscale=transfer=linear,tonemap=clip,zscale=transfer=bt709,
format=yuv420p` [S7013]. The working form used here:

    ffmpeg -i hdr.mp4 -vf "zscale=t=linear:npl=100,format=gbrpf32le,\
    zscale=p=bt709,tonemap=hable:desat=0,\
    zscale=t=bt709:m=bt709:r=tv,format=yuv420p" \
      -c:v libx264 -crf 18 -color_primaries bt709 -color_trc bt709 \
      -colorspace bt709 -color_range tv sdr.mp4

`npl=100` sets the nominal peak so that 100 nits is 1.0 in the float
stage; the primaries step `p=bt709` brings BT.2020 into Rec. 709
before the operator; the last line writes the SDR tags
(`container-tags.md`). `desat=0` stops the filter desaturating bright
pixels so the choice of operator, not a side effect, is what you see.
Source: FFmpeg zscale and tonemap documentation [S7013].

The operators and the vendor's description of each [S7013]:
- none: no tone map, only desaturates overbright pixels.
- clip: hard clips out-of-range values; "perfect colour accuracy for
  in-range values", distorted above.
- linear: stretches the whole reference gamut as a linear multiple.
- gamma: fits a logarithmic transfer between the two tone curves.
- reinhard: keeps overall brightness with a simple curve; flattens
  detail and degrades colour accuracy.
- hable: keeps dark and bright detail better than reinhard, "at the
  cost of slightly darkening everything".
- mobius: smoothly maps out-of-range values while holding contrast and
  colour for in-range material.

Resolve's own DRT choices are a different family (`resolve-colour-
management.md`); ITU-R BT.2390 describes the roll-off (a "knee") that
an HDR to lower-range display transform needs [S7012].

## The run

Environment: FFmpeg 6.1.1 with libzimg, Python 3.13. A test strip of
nine neutral grey patches, 1, 10, 50, 100, 203, 400, 1000, 2000 and
4000 nits, encoded in PQ on BT.2020 as 16-bit RGB, converted with the
chain above (`npl=100`; the tonemap peak left at its default gave the
same numbers as `peak=10`, a 1000 nit master, so patches over 1000
nits clip). Each cell is the 8-bit
grey code read from the SDR output, 0 to 255, display code with gamma
near 2.4. The reading is a relative comparison; a real clip's values
shift with its own peak.

| Operator | 1 | 10 | 50 | 100 | 203 | 400 | 1000 |
|---|---|---|---|---|---|---|---|
| none or clip | 38 | 98 | 192 | 255 | 255 | 255 | 255 |
| linear | 14 | 38 | 73 | 98 | 132 | 175 | 255 |
| gamma | 38 | 88 | 128 | 150 | 177 | 207 | 255 |
| reinhard | 39 | 98 | 169 | 200 | 225 | 243 | 255 |
| hable | 25 | 66 | 124 | 158 | 193 | 225 | 255 |
| mobius | 38 | 98 | 185 | 216 | 236 | 248 | 255 |

What the table says:
- With no operator, everything from 100 nits up is the same white
  (255): an HDR diffuse white of 203 nits clips along with the sun.
  That is why "just convert it" fails on HDR phone clips.
- Mobius leaves 1 to 10 nits as the clip would (38 and 98) and lifts
  203 nits to 236: shadows and mid tones keep their relationships,
  highlights roll off. Reinhard acts similarly but lifts 50 nits less
  accurately (169 against 192).
- Hable puts 10 nits at 66 against 98: the whole picture goes darker,
  which matches the vendor note "slightly darkening everything".
- Linear is darkest of all: at 203 nits it reads 132, almost half the
  scale; it is a reference, not a delivery choice.

## Depart when

An operator is a start. Stop and trim by hand (a node or a power window
and a curve) when: skin leaves its band (`../../frameworks/skin-tone-
range.md`), a brand colour moves out of tolerance (`../../playbooks/
keep-the-product-true.md`), or a highlight the client cares about (a
logo on a lit sign) loses detail. Resolve says the same of its own
conversion: it is a starting point and every shot needs a trim pass
[S7010].

Trap: judging operators on a still of one shot. Run the test strip,
then three real frames (a face, a bright sky, a dark interior).

Not run: `libplacebo` (listed in this FFmpeg build; needs a GPU),
`tonemap_opencl` and `tonemap_vaapi` (hardware filters in the
documentation) [S7013]; no GPU here, so nothing is claimed about them.

## Choosing

- A brand film with a product colour that must hold: mobius (colour
  accuracy for in-range material [S7013]), then a hand trim for the
  highlights.
- A night street or interior with detail in both shadow and lights:
  hable, brightened afterwards by 0.3 to 0.5 stop if the darkening
  matters [judgment].
- A documentary clip with a bright sky and no brand colour: reinhard
  is acceptable and quick.
- A quick preview for the client: none or clip shows what the failure
  looks like; never deliver it.
- Not suited: linear for delivery; any operator with `peak` guessed
  from a clip that has an HDR highlight the master peak does not
  cover; automatic frame-by-frame peak on a short ad, which can pump [judgment].
