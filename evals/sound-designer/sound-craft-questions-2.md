# Questions: sound-designer, sound craft depth (2 of 2)

Answer from the pack alone. Each shows the expected answer and file.
"(expert)" marks the deepest third; "(selection)" asks which approach.

### Q25
What are the EBU R 128 programme target, tolerance and true-peak limit?

Expected: -23.0 LUFS, plus or minus 1.0 LU only where not reachable (live),
0.2 LU for meter error, true peak -1 dBTP (R 128 of 2023).

File: library/sound-craft/mastering-chain.md

### Q26 (expert)
How is loudness range computed, and what gate does it use?

Expected: 10th to 95th percentile of short-term (3 s) loudness, with a
relative gate of -20 LU.

File: library/sound-craft/mastering-chain.md

### Q27 (expert)
When does loudnorm with linear=true revert to dynamic mode?

Expected: when the target LRA is below the source LRA, or the gain would
push the true peak over TP; it needs the four measured values.

File: library/sound-craft/audio-open-tools.md

### Q28
What does a mono file read against the same signal as dual-mono stereo?

Expected: 3.0 LU lower (-22.1 against -19.1 LUFS); loudnorm dual_mono.

File: library/sound-craft/podcast-and-audiobook-chain.md

### Q29 (selection)
A mono one-voice show, a music-led show and an Atmos master: which
format fits each?

Expected: mono MP3 for the one-voice show; stereo for the music-led
show; an ADM BWF or IMF with binaural modes only if the platform asks.

File: library/sound-craft/podcast-and-audiobook-chain.md

### Q30
How many channels does a 7.1.2 bed and its objects give in the guide
read, and where is loudness measured?

Expected: a 10-channel bed and up to 118 objects, 128 in all (guide
version 3.0, 2018); loudness on the 5.1 re-render.

File: library/sound-craft/atmos-binaural-and-downmix.md

### Q31
What are the four binaural render modes, and where are they stored?

Expected: Off, Near, Mid, Far, per bed channel or object, as
program-level metadata in the master.

File: library/sound-craft/atmos-binaural-and-downmix.md

### Q32 (expert)
A 5.1 fold at 0.707 on centre and surrounds: what did it do to loudness?

Expected: +6.0 dB over one channel (two ears, three uncorrelated
sources per ear), true peak -6.6 dBTP on the run; measure every fold.

File: library/sound-craft/atmos-binaural-and-downmix.md

### Q33
Which cinema reference figure is in the pack, and is it confirmed?

Expected: -20 dBFS RMS pink noise per screen channel at 85 dBC; not
confirmed (the standard is paywalled); a -27 dBFS voice is about 78 dBC.

File: library/sound-craft/cinema-calibration.md

### Q34 (expert)
Where do the loudness fields sit in a bext chunk, and how are they
stored?

Expected: five 16-bit words from byte 412 of the chunk data (version 2),
each value multiplied by 100; time reference is two 32-bit words.

File: library/sound-craft/file-metadata.md

### Q35 (expert)
What does FFmpeg do to bext and iXML on a copy and on a re-encode?

Expected: -c copy drops both; -c copy -write_bext 1 keeps bext, drops
iXML; a loudnorm re-encode drops bext and time_reference.

File: library/sound-craft/file-metadata.md

### Q36
Which WCAG success criterion is audio description at Level AA?

Expected: 1.2.5 (prerecorded); 1.2.3 at Level A allows a media
alternative; extended description is technique G8.

File: library/hearing-accessibility/audio-description.md

### Q37
How many words fit a 4.2 s description gap?

Expected: (4.2 - 0.4) x 2.5 = 9 words, rounded down.

File: library/hearing-accessibility/audio-description.md

### Q38 (expert)
Which duck reached an 8 LU gap for a description line, and what is the
rule?

Expected: threshold 0.005 ratio 20, programme -30.3 under a -22.2 line
(an 18 dB duck); rule: programme 12 LU under the line, measured per line.

File: library/hearing-accessibility/audio-description.md

### Q39
What annual tariff range is published for a cafe, and what is its
status?

Expected: AED 1,500 to 6,000 by seating (law-firm summary, unconfirmed
against the Guide); collection postponed on 30 November 2026, no date.

File: library/sound-craft/uae-rights-tariffs.md

### Q40 (selection)
A cafe plays a playlist; an agency film uses a track. Which rights does
each need?

Expected: the cafe: a venue tariff (status on hold); the film: sync and
master licences, priced apart from the tariff.

File: library/sound-craft/uae-rights-tariffs.md

### Q41
Which Creative Commons terms bar a track from client work?

Expected: BY-NC (the work is commercial); ND (a cut is a derivative);
SA unless cleared; CC0 and CC BY are the starting points.

File: library/sound-craft/music-sources.md

### Q42 (expert)
How can a CC0 effect cause a claim on a video?

Expected: Content ID: someone used it raw in a registered song; keep the
licence record and a dispute plan.

File: library/sound-craft/music-sources.md

### Q43 (selection)
A sonic logo: a free CC BY track, or a commissioned cue?

Expected: a cue the client commissions (or generate, once the plan covering
client work is
in place): a free track is available to anyone and exclusivity matters;
CC BY fits a bed with a credit line.

File: library/sound-craft/music-sources.md

### Q44 (expert)
What did Demucs htdemucs do on the synthetic file, and what follows?

Expected: ran on CPU (MIT code, repository unmaintained, pin it); the
vocals stem was near silent and the stems did not sum to the mix (+2.8
dB); measure the sum, do not judge quality on synthetic input.

File: library/sound-craft/stem-separation-and-alignment.md

### Q45 (selection)
Lip-sync word timing, or a quick cut map: forced aligner or silencedetect?

Expected: a forced aligner (WhisperX, Montreal Forced Aligner; not run
here) for word times; silencedetect for cuts, starts within 1.2 ms, ends
approximate.

File: library/sound-craft/stem-separation-and-alignment.md

### Q46
By how much did pyin read pure tones off, and what is in tune?

Expected: a constant +5 cents; within plus or minus 15 cents of a step is
in tune.

File: library/sound-craft/chant-and-singing.md

### Q47 (selection)
Which fits a hero film with a Fairlight-cut picture: the agent's FFmpeg
pass or the client's engineer?

Expected: the client's engineer (Fairlight in Resolve here) with the
session sheet; FFmpeg and Python fit a spot, a social cut or a batch.

File: library/sound-craft/daw-handover-reference.md

### Q48
What is the Reaper trial, and who pays for a licence?

Expected: 60 days of full evaluation; licences are tiered and the price is
read on the day; it needs the owner.

File: library/sound-craft/daw-handover-reference.md
