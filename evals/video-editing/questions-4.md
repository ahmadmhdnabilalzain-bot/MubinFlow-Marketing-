# Questions (continued, round 6)

### Q59
Name the four stages of a cut and what is frozen at each.

Expected answer: Assembly (nothing frozen), rough cut (the story sentence
and the claims), fine cut (the order and the words), picture lock (every
cut point and the total length). [judgment]
File: `cut-stages.md`

### Q60
A client asks for a one-frame trim after picture lock. What does it touch,
and what are the cheaper routes?

Expected answer: Sound sync, caption and title timecodes, music joins,
grade keys, every export and the check report. Cheaper: replace a shot
with one of equal length, change only a title or caption, take the frames
from a non-essential gap, or unlock and re-lock as a new version with a
change log. [judgment]
File: `cut-stages.md`

### Q61
When do you roll a cut, ripple it, and lift against extract?

Expected answer: Roll to move where a cut falls with total length and later
positions unchanged; ripple to tighten or extend and move everything after
it; lift to remove while holding sync (a gap stays); extract to remove and
close the gap, after checking other tracks. [judgment][S45]
File: `cut-stages.md`

### Q62
What is the difference between montage, parallel editing and cross-cutting,
and the test for using one?

Expected answer: Montage compresses time with short shots; parallel
editing alternates two lines to compare or build; cross-cutting cuts two
simultaneous actions toward a meeting. Test: remove it; if the viewer
loses nothing, it is decoration. [judgment]
File: `cut-stages.md`

### Q63
What does the sound-off procedure require of every claim, number and name?

Expected answer: A visible carrier (a caption, title or clear picture):
100 per cent of the list, checked by string comparison of the transcript
against the title sheet and captions; the hook readable in the first 2
seconds. [judgment]
File: `variants-and-sound-off.md`

### Q64
What may a hook variant change, and what must stay the same?

Expected answer: Only the first 3 (at most 5) seconds, one element per
variant. The claim, offer, proof, call to action, length (within 0.5 s),
music, loudness, colour, end card and legal lines must not change.
[judgment]
File: `variants-and-sound-off.md`

### Q65
How are variants named and delivered?

Expected answer: The final file's pattern with a variant token such as
`hkA` before the version; each exported with the same encode and loudness
within 0.5 LU of the control, with a variant table of what changed.
[judgment]
File: `variants-and-sound-off.md`

### Q66
What does the pack say about rhythm figures in a long piece?

Expected answer: They are a floor for change, not a call for
interruptions; do not add cuts or zooms to reach them where the content
holds the viewer; a shot of 20 s or more can be right. [judgment]
File: `long-form.md`

### Q67
How do you fix a dense stretch in a long interview?

Expected answer: Count new ideas per minute; cut the least necessary idea or
give it its own chapter, add an example or picture after about 90 s of
explanation, and place a lighter passage between dense ones; do not speed
the speech up. [judgment]
File: `long-form.md`

### Q68
A narration line says "our two-person roastery". The stock shows a large
factory. What do you do?

Expected answer: Reject it: a cutaway that contradicts the words is a
misleading claim in picture; use the client's own footage and log the line,
cutaway, source and licence. [judgment]
File: `broll-and-archive.md`

### Q69
List the tags a clip in the library needs.

Expected answer: Subject, campaign, platform, orientation, language and
status, plus source, creator, date shot, licence id, expiry and people in
shot with consent ids. [judgment]
File: `broll-and-archive.md`

### Q70
What must be on record for public-domain music?

Expected answer: Evidence that both the composition and the recording are
in the public domain in the territory, who checked and when; if uncertain,
treat it as not cleared. [judgment]
File: `music-direction.md`

### Q71
Where do the version name's status and date go, and how many approved
versions exist?

Expected answer: After the version token (client, id, format, ratio,
language, version, status, date); status is draft, review, approved,
delivered or superseded; one current approved version per destination,
never overwritten. [judgment]
File: `media-management.md`

### Q72
Give the fields of a licence record.

Expected answer: Id, asset, licensor, scope, territory, duration, media,
paid use, editing rights, attribution, expiry, restrictions, evidence,
checked by and date; an asset without a complete record does not go in the
cut. [judgment]
File: `media-management.md`

### Q73
How do you show the file sent is the file approved?

Expected answer: A checksum and frame count of the approved render recorded
at approval; the file sent has the same checksum; a re-encoded file is
compared by frame count, duration, sampled-frame difference scores and
loudness, and any difference is a new version. [judgment]
File: `export-and-delivery.md`

### Q74
What inputs reveal a truncated export?

Expected answer: A duration shorter than the approved cut, audio and video
streams of different length, a probe decode error, frozen or black runs
the cut does not have, silence at the tail. [judgment]
File: `export-and-delivery.md`

### Q75
When is HEVC used, and where do you look up the destination's rule?

Expected answer: Only where the destination or broadcaster spec asks for
or accepts it, found in platform-specs or the broadcaster's own spec;
otherwise H.264. [S19][S47][judgment]
File: `export-and-delivery.md`

### Q76
Which three release-safeguard items does the final check add, and what is
the last of the ten final-review questions?

Expected answer: The product shown as it is; nothing private or
confidential on screen; claims in words and on screen match the claims
log. The last question asks whether the company would be comfortable
having the content publicly associated with its name; it is held for
machine check. [judgment]
File: `final-check.md`

### Q77
What do you keep and what do you cut when removing filler words?

Expected answer: Cut "um", "uh", "er" and meaningless "like" or "you
know"; keep qualifiers, negations, numbers, names and "so" or "like" with
meaning; keep one in four so speech sounds human; the before-and-after
transcript differs only in the listed fillers. [judgment]
File: `dialogue-cleanup.md`

### Q78
What peak level do stems keep before the mix bus, and why is social
delivery stereo or mono?

Expected answer: Peaks at or below -6 dBFS (headroom, gain raised at the
end); phones and earphones play two channels or one; surround only when a
spec asks, with a checked fold-down. [S20][judgment]
File: `mixing-and-loudness.md`

### Q79
When does a frame carry two languages and when does the piece become two
files, and what is the file token?

Expected answer: One frame only if each line has 7 words or fewer, at most
4 lines, the shared hold (longer reading time plus 0.5 s) fits its slot,
sizes meet the minimums, the box is in the safe zone and the speech is in
one language or none; otherwise two files or fewer words, never a shorter
hold. A file carrying both languages takes the token `bi`. [judgment]
File: `arabic-titles.md`

### Q80
A drawn silent advert is checked. Which items are `not applicable`, and what
replaces them?

Expected answer: Sound items (no audio stream), skin and wardrobe
continuity and jump-cut items (no camera footage) are `not applicable`
with their reason; replaced by palette values at sample pixels against the
brand hex, glyph and layout checks, and cue frames against the edit list.
[judgment]
File: `final-check.md`

### Q81
When is a still hold allowed?

Expected answer: When the edit list declares it and no more than the stated
number of consecutive frames have zero difference between them (about
half a second); longer holds need ambient motion; an undeclared run of
identical frames over 2 frames fails. [judgment]
File: `final-check.md`

### Q82
A music-led piece has no voice. What does the stem gap become, and what is
recorded as a synthesised sound's source?

Expected answer: The voice-to-music gap is not applicable; the lead bed is
the reference and the check is the accent-to-bed gap; the record holds the
code and its version, parameters, seed, cue list, render settings and
"synthesised in code, no third-party samples". [judgment]
File: `music-led-and-synthesised-sound.md`
