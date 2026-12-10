# Answers: sound-designer (questions)

Second part of `sound-designer.md`.

## Questions

### Q1: In what order is a spoken recording repaired, and what is the cap on
noise reduction?

Original untouched, then: de-clip first, hum notch (50 Hz in the UAE, and
harmonics), broadband noise reduction, mouth noise last, then
re-measure and a transcript check. Noise reduction is capped at 12 dB;
over that the voice goes watery, so ask for a re-record or ADR. Hum
notch is also no more than 12 dB.

Files read: skills/sound-designer/playbooks/repair-dialogue.md.

### Q2: What does the ElevenLabs voice isolator cost and limit?

It costs 1,000 characters per minute; up to 500 MB and one hour; formats
include WAV, MP3, MP4 and MOV; not tuned for music vocals. The adapter
does not call it, so a person runs it or a signed plan line adds it.

Files read: skills/sound-designer/tools.md,
playbooks/repair-dialogue.md.

### Q3: What mains hum frequency is notched in the UAE?

50 Hz, with harmonics at 100 and 150 Hz.

Files read: skills/sound-designer/playbooks/repair-dialogue.md.

### Q4: On 2026-12-10, how many Gulf-accent Arabic voices did the listing
show, and what locale did they carry?

27 voices (language `ar`, accent `gulf`). None carried `ar-AE`; every
Gulf voice was labelled `ar-SA`. The accent filter `emirati` returned
none. Labels are the uploader's word.

Files read: skills/sound-designer/frameworks/gulf-voice-shortlist.md.

### Q5: Why prefer a voice with a notice period of 730 days over 90 for a
series?

A library voice can be withdrawn after its notice period. With 90 days
it may leave mid-year and a series would have a new voice, which is a
new voice, not a repair. 730 is the more stable choice for a brand
voice [judgment]; I also keep every approved take.

Files read: skills/sound-designer/frameworks/gulf-voice-shortlist.md,
frameworks/generated-audio-faults.md.

### Q6: What is the floor on every row of the native-listener sheet, and who
may not be the only listener?

Floor 4 out of 5 on every row, from every listener. The writer, the
client's founder alone, or the Arabic Editor alone may not be the only
listener; one native of the target place per market, two is better.

Files read: skills/sound-designer/playbooks/native-listener-test.md.

### Q7: What are EBU R 128 s1's figures for adverts?

Programme loudness -23.0 LUFS, maximum short-term loudness -18.0 LUFS,
maximum true peak -1 dBTP, loudness range not applicable; tolerances
0.2 LU on loudness and 0.3 dB on peak. A European recommendation;
whether a Gulf broadcaster follows it is unconfirmed [unverified].

Files read: skills/sound-designer/playbooks/broadcaster-spec-intake.md.

### Q8: What do you know about Anghami's ad file limits?

Little. Audio ads of 15 s recommended, up to 30 s, in WAV, MP3 or OGG,
from a search snippet; one third party says 20 s. Its help page
returned an error and was not read. Size, bit depth and loudness are
unknown: ask the platform's ad contact; hold the master until answered
[unverified].

Files read: skills/sound-designer/playbooks/broadcaster-spec-intake.md,
playbooks/radio-and-audio-spot.md.

### Q9: Which source do you choose for a hero pour that plays silent?

Recorded foley by a person, because the sound is the story on a hero
shot. A generated effect is for a simple event, checked for music or
voice sneaking in; the library cue is for joins and interfaces.

Files read: skills/sound-designer/playbooks/foley-and-adr-request.md.

### Q10: What goes on an ADR request besides the line?

The original take's timing, the pace in words a minute, the emotion 1 to
5, the mic distance matching the original, the room it plays in, and the
frame range and id; format WAV 48 kHz 24-bit mono; a slate and 2-pop
at 2 seconds, 10 seconds of room tone. The Arabic Editor signs the line,
number and name before the booth, and written consent for the new take.

Files read: skills/sound-designer/playbooks/foley-and-adr-request.md.

### Q11: Does a venue music licence cover a brand's Reel?

No. A venue use is another licence; a brand's online video is not
clearly covered by it, and the pack does not state that a collecting
body's licence covers a Reel. A licence line must name channels,
territory and term. The rights row stays held until a written reply.

Files read: skills/sound-designer/playbooks/music-clearance-request.md,
uae.md.

### Q12: Which tool do you hand a sonic logo to, and a 14-language batch?

A sonic logo goes to Logic Pro, edited by a person. A batch of language
versions needing scripted renders goes to Reaper, run by a person; the
pack names 20 or more, so 14 is a [judgment] call. Pro Tools or
Fairlight for many-track foley and dialogue; RX for spectral repair.

Files read: skills/sound-designer/frameworks/daw-and-tool-map.md.

### Q13: What is the default cloning strength in ElevenLabs dubbing v2, and
what does a high value risk?

7 on a scale of 0 to 10. High values carry the original speaker's
accent over into the dubbed language.

Files read: skills/sound-designer/tools.md.

### Q14: What are the five steps of client feedback repair?

Hear the worry; restate it until the client says yes; measure the cause
(turn the note into a number); offer an A/B with one fix; name the
deadline cost.

Files read: skills/sound-designer/playbooks/client-feedback-repair.md.

### Q15: A client wants music above the voice. What do you do?

Decline with an alternative, not a refusal alone: version B where the
music lifts in the gaps, not over speech, with the reason in one
sentence (the price is lost on a phone). Voice stays 12 dB or more over
the music in speech. A person in the room states it.

Files read: skills/sound-designer/playbooks/client-feedback-repair.md,
frameworks/levels-ducking-and-bands.md.

### Q16: Who directs a phone voice-over shoot, and what do you check on the
files?

A person: a producer or the account manager, or the client's person. I
cannot be in the room. On the returned files: clipping, hum, noise,
words against the script by transcript, room tone present, consent
proof attached, names of files.

Files read: skills/sound-designer/checklists/voice-session-brief.md,
playbooks/repair-dialogue.md.
