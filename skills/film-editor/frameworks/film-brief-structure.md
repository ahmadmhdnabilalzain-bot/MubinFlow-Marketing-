# Framework: the film brief page

One page per film, written before any shot is made and read by the
`generation-specialist`, the `colourist`, the `sound-designer` and you.
A film that cannot be cut from this page is not briefed. Playbook:
[write a film brief](../playbooks/write-a-film-brief.md). Fill every
field; write "Not applicable:" and why, or "Not known:" and how it will
be found. Internal costs never appear on this page: it can go to the
client.

```
# Film brief

- Film, client, version, date, length in frames at one stated rate
  (for example 15 s at 24 fps = 360 frames), ratio, platform
- Idea in one line, and the tension it rests on
- The arrival: what happens in the last 2 seconds that pays the reason
  to stay. Written as an event, not a mood
- The line the viewer repeats: one line, its language, its frame
- Place: one real named place, the hour, the light; or "invented place"
  marked as such. No "city in four cuts"
- People: each an AI character with a character-sheet id
  (see the generation-specialist's AI characters playbook), or a named or
  real person shown only by the client's own photo or footage with consent
- Make route: one route per shot; no "or generated if the shoot fails"
- Sound: bed, spot sounds, music or none, silence, loudness target

## Timecode table (frames at the stated rate)
T1  f0-f47     0:00-0:02.0  shot S1  size, lens, move
    action and performance: what the person does, in verbs
    voice line: language, first syllable at fN, reading time
    sound: what is heard, at which frame; on-screen words and frames
T2  ... one block per shot; blocks are not equal on purpose

## Shot list
S1  size | lens (mm, full-frame equivalent) | height and move | light
    (source, direction, hour) | what is only here | fidelity rule
    (product, place, character) | route | accept row

## Voice-over against picture
Line by line: line text, start frame, end frame, picture under it, the
word that lands on a cut.

## Tests, each answered in one line
- Payoff: does the last 2 s answer the first 2 s?
- Only-here: which shot could not be made at another venue?
- Stock: any shot from the stock list (graphic-designer pack)?
- Muted: does the film read with the sound off?
- Swap: does it survive the logo being changed to a rival's?
```

## Example block (a fixture, not a client)

A 15 s roastery film at 24 fps, 360 frames. Idea: the roast is ready when
the friend walks in. Arrival: f312 to f360, the friend takes the cup from
the barista's hand, and the first word is her name.

```
T1  f0-f40    0:00-0:01.7  S1  close, 85 mm, locked, low
    action: the barista tips the drum; beans fall. Sound: the pour at f0,
    no music. Words on screen: none
T2  f40-f120  0:01.7-0:05  S2  medium, 35 mm, slow push, eye height
    action: she slides the tray, checks the smell, nods. Voice: line 1
    starts f52, ends f104. Sound: tray on steel at f78
T3  f120-f312 0:05-0:13    S3  wide, 24 mm, handheld; S4 hands, 50 mm
    action: the door opens; light enters from the left. Sound: the door
T4  f312-f360 0:13-0:15    S5  medium, 50 mm
    the friend takes the cup. Voice: her name, f322. Last 12 frames hold
```

## Choosing

- **Fill every field, or write "Not applicable:" or "Not known:" with how
  it will be found**; a blank field is rejected.
- **One page per film**; two films are two pages.
- **Keep internal costs off the page**: it can go to the client.
- **A timecode table in frames at the stated rate** fits every brief;
  seconds fit the client's note only.
