# Questions: generation specialist, depth unit D12 (fourth set)

Technical questions with keys (4gs); a third are selection questions.

### GD97 (core)
How is light matched between a live cut and a generated shot?

Expected answer: By key side, hour and shadow length from the shoot note, not by
adjectives. File: `playbooks/match-generated-to-live.md`.

### GD98 (expert)
Who conforms the generated clip's frame rate?

Expected answer: The editor, as a declared re-time. File: `playbooks/match-
generated-to-live.md`.

### GD99 (selection)
Brief: a slow push-in between handheld live shots. Keep or change? Why?

Expected answer: Change the shot or place it where the cut already slows; it
reads as foreign. File: `playbooks/match-generated-to-live.md`.

### GD100 (core)
Why can a hash not show a re-encode matches the master?

Expected answer: A re-encode writes new bytes; the hash changes though the
picture is the same. File: `playbooks/match-reencoded-delivery.md`.

### GD101 (expert)
What is saved at delivery?

Expected answer: Master SHA-256, duration, frame count, rate, size, shot-cut
times, mid-frame stills, and the label frames. File: `playbooks/match-reencoded-
delivery.md`.

### GD102 (selection)
Brief: a platform re-encoded the ad and a partner asks if it is the master. Hash
or fingerprint? Why?

Expected answer: Fingerprint comparison of pictures, order and label; a hash
proves only a copy. File: `playbooks/match-reencoded-delivery.md`.

### GD103 (core)
What size does the photo request ask for?

Expected answer: 3000 pixels or more on the long side, RAW or the least
compressed. File: `playbooks/photo-request-and-clock.md`.

### GD104 (expert)
What does a side never photographed get?

Expected answer: It is not drawn; the shot is changed or the picture asked for.
File: `playbooks/photo-request-and-clock.md`.

### GD105 (selection)
Brief: a push-in on the front of a bottle only. Request all sides? Why?

Expected answer: No; one seen side may serve, so mark each side by status and
ask only for the missing ones. File: `playbooks/photo-request-and-clock.md`.

### GD106 (core)
How many photographs of each room are needed?

Expected answer: 8 or more, wide and corner angles, one hour, with the floor
plan. File: `playbooks/place-same-room-and-walkthrough.md`.

### GD107 (expert)
What goes first in the references of each shot of a room?

Expected answer: The locked wide photograph. File: `playbooks/place-same-room-
and-walkthrough.md`.

### GD108 (selection)
Brief: a property listing walk-through. Accept? Why?

Expected answer: Decline in one line; property businesses are not served (4gk);
offer a venue film. File: `playbooks/place-same-room-and-walkthrough.md`.

### GD109 (core)
What does each planned shot carry?

Expected answer: Its source row: shot, reason, report row and what it beats.
File: `playbooks/shot-plan-from-reports.md`.

### GD110 (expert)
A shot style failed on the client's own account. Repeat?

Expected answer: Not without a changed reason. File: `playbooks/shot-plan-from-
reports.md`.

### GD111 (selection)
Brief: copy a rival's best reel exactly. Do it? Why not?

Expected answer: Take the structure and reason only; a rival's picture or mark
is never a reference. File: `playbooks/shot-plan-from-reports.md`.

### GD112 (core)
What happens to a blocked asset?

Expected answer: It is held and spends nothing. File: `playbooks/stall-plan-no-
photographs.md`.

### GD113 (expert)
What may proceed while waiting?

Expected answer: Work true without the picture: voice, music, an invented
setting with no product, the empty plate. File: `playbooks/stall-plan-no-
photographs.md`.

### GD114 (selection)
Brief: no side of the tin arrives and the date is near. Invent it? Why not?

Expected answer: No; a real product is never invented; ask once, offer the fall-
back ladder. File: `playbooks/stall-plan-no-photographs.md`.

### GD115 (core)
Does the agent attend the client meeting?

Expected answer: No; it writes the note the Account Manager or Creative Director
carries. File: `playbooks/client-in-the-room.md`.

### GD116 (expert)
How does the note open?

Expected answer: With the number, not the fault. File: `playbooks/client-in-the-
room.md`.

### GD117 (selection)
Brief: a senior asks for a third try on the same prompt. Agree? Why not?

Expected answer: No; two attempts only; offer a changed shot or more pictures
with cost and date. File: `playbooks/client-in-the-room.md`.

### GD118 (core)
What are the Kling 4.0 prompt limits?

Expected answer: 26,000 characters English only, 11,000 non-English only, mixed
by a weighted sum. File: `frameworks/makers-video-kling-minimax.md`.

### GD119 (expert)
Does writing "4K" in a Kling prompt change the output?

Expected answer: No; resolution is a field. File: `frameworks/makers-video-
kling-minimax.md`.

### GD120 (selection)
Brief: a 25-second clip with a voice reference. Kling 4.0 or Veo? Why?

Expected answer: Kling 4.0 (to 30 s, 3 voices); Veo on Google Cloud is 4 to 8 s
only. File: `frameworks/makers-video-kling-minimax.md`.

### GD121 (core)
Where can Veo 3.1 be called today?

Expected answer: Google Cloud (GA models), not the Gemini key. File:
`frameworks/makers-video-google-grok.md`.

### GD122 (expert)
What durations does Veo 3.1 take on the Cloud page?

Expected answer: 4, 6 or 8 seconds; reference images only at 8. File:
`frameworks/makers-video-google-grok.md`.

### GD123 (selection)
Brief: a 12-second clip on a Gemini API key. Veo or Omni? Why?

Expected answer: Omni Flash; it takes 3 to 15 s and Veo is closed on that key.
File: `frameworks/makers-video-google-grok.md`.

### GD124 (core)
How long do Alibaba task ids and links last?

Expected answer: 24 hours; download at once. File: `frameworks/makers-video-
alibaba-flux.md`.

### GD125 (expert)
Why do cross-region Alibaba calls fail?

Expected answer: Model, endpoint and key must sit in one region. File:
`frameworks/makers-video-alibaba-flux.md`.

### GD126 (selection)
Brief: a 40-second clip with many references. Wan 3.0 or Happy Wan? Why?

Expected answer: Happy Wan; Wan 3.0 stops at 30 s and 10 reference images. File:
`frameworks/makers-video-alibaba-flux.md`.

### GD127 (core)
How many references does Seedream 5.5 take?

Expected answer: 10. File: `frameworks/makers-picture-seedream-soul.md`.

### GD128 (expert)
What fails with transparent output on Seedream?

Expected answer: JPEG with a transparent background fails. File:
`frameworks/makers-picture-seedream-soul.md`.

### GD129 (selection)
Brief: a new photoreal person from text only. Seedream or Soul? Why?

Expected answer: Soul 2.0; Seedream is for packs and edits. File:
`frameworks/makers-picture-seedream-soul.md`.

### GD130 (core)
Which licence limits the Bria RMBG 3.0 weights?

Expected answer: CC BY-NC 4.0; use the API for client work. File:
`frameworks/makers-finish-cutout.md`.

### GD131 (expert)
Why is Bria's own benchmark one view only?

Expected answer: A vendor in its own test. File: `frameworks/makers-finish-
cutout.md`.

### GD132 (selection)
Brief: a glass bottle cut-out. Bria, Photoroom or Leonardo? Why?

Expected answer: Photoroom or Leonardo with semi-transparency kept; Bria trailed
on semi-transparent items. File: `frameworks/makers-finish-cutout.md`.

### GD133 (core)
Which Arabic tags does ElevenLabs dubbing v2 list?

Expected answer: `ar` and one non-Gulf regional tag; none for the Gulf. File:
`frameworks/makers-finish-voice-sync.md`.

### GD134 (expert)
Why avoid the one-call dubbing endpoint?

Expected answer: It is deprecated; use the v2 project flow. File:
`frameworks/makers-finish-voice-sync.md`.

### GD135 (selection)
Brief: a Gulf-accent dub for a film. Tool or native re-record? Why?

Expected answer: Native re-record if the accent matters; the tool's Gulf accent
is untested. File: `frameworks/makers-finish-voice-sync.md`.
