# Production plan (`production-plan`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2027-03-01
- Author: `film-producer`
- Status: signed off
- Built from: `creative-brief` v1, `video-brief` v1 (signed off),
  `arabic-brand-sheet` v1 (signed off), `brand-guidelines` v1
- Sign-off: `creative-director`, 2027-03-03

## Piece
- Piece id: c0231
- Kind: video
- Brief line: Show a villa living room going from stuffy to cool in 30
  seconds so a household books an air-conditioning service in April,
  before the June peak. Four files, three edits, one extra hook shot.
- Leading piece: no
- Declares: `piece-is-generated`

## Destinations

| Destination id | Placement | Language |
|---|---|---|
| D1 | Instagram Reels, vertical, 30 s, 9:16 (master) | ar |
| D2 | Instagram Reels, vertical, 15 s, 9:16, hook B | ar |
| D3 | Instagram Reels, vertical, 15 s, 9:16 | en |
| D4 | YouTube Shorts, vertical, 15 s, 9:16 | ar |

## Routes

- Villa living room, heat to cool: generated. 1 master wide, 2 inserts
  (vent, thermostat); 3 shots, 2 calls each at most, because a room with
  no people is a shot a model holds.
- Technician checks the unit: filmed by a person. A real technician in
  the real uniform is the proof; a model must not invent the uniform or
  the van.
- Hook B, the first 3 seconds, a hand fanning a face: generated. One
  alternate, 1 shot, 2 calls at most, tested on D2 against D1.
- Titles, phone line and end card: drawn in code. Arabic lettering and
  the number are set by the renderer, never asked of a model.
- Voice-over in Arabic and in English: generated. One step each, one
  read each, two scripts timed separately.
- Music bed: one licensed library track. No generated music until the
  music plan covers client work.

## Edit and motion

| Kind | Where | Rows |
|---|---|---|
| edit list | edit decision list of c0231 | n 1 to 14 |

## Title sheet

Title sheet of c0231, rows T1 to T3, languages ar and en.

## Mix sheet

Mix sheet of c0231, rows M1 to M3.

## Steps

- Piece estimate: 5000000
- Steps:

| Step id | Kind | Provider | Estimate | Request sheet |
|---|---|---|---|---|
| room-master | generate | video-provider-a | 1800000 | RS-c0231-room |
| room-wide | generate | video-provider-a | 1200000 | RS-c0231-wide |
| room-inserts | generate | video-provider-a | 600000 | RS-c0231-ins |
| hook-b | generate | video-provider-a | 800000 | RS-c0231-hookb |
| voice-ar | generate | voice-provider-a | 300000 | RS-c0231-var |
| voice-en | generate | voice-provider-a | 300000 | RS-c0231-ven |

## Right size

- D1: per platform-specs, delivery-ceilings (row: vertical short); asked
  1080 x 1920, the master, no upscale.
- D2: per platform-specs, delivery-ceilings (row: vertical short); asked
  1080 x 1920, cut from the master, hook B first.
- D3: per platform-specs, delivery-ceilings (row: vertical short); asked
  1080 x 1920, cut from the master, English voice.
- D4: per platform-specs, delivery-ceilings (row: vertical short); asked
  1080 x 1920, the D2 cut, no second export size.

## Rights

- Technician on camera: consent. Signed consent for paid use, kept in
  the account folder. Reference: CONSENT-tech-2027-03.
- The flat where the technician is filmed: release. Khalid arranges the
  tenant's release. Reference: Not known: signed on 2027-03-08.
- Generated voices and library music bed: licence. The providers'
  commercial licences cover paid use; the plan holds their terms.
  Reference: LIC-voice-a-2027, LIC-music-a-2027.
- Brand typeface in the titles: licence. Held by the client. Reference:
  LIC-font-daleel.

## Who does what

| Task | Done by | Owner |
|---|---|---|
| Film the technician plate | person | Khalid, owner |
| Cut, titles and mix | agent | `film-editor` |
| Read the Arabic titles and voice script | agent | `arabic-editor` |
| Release the finished files | person | Khalid, owner |

## Shoots

Not applicable: the owner films the plate; no shoot is booked.

## Plan score

- Gate 0: passed. One change is named: more April bookings for AC
  service before the peak; a film beats a still because the cool-down is
  the proof.
- History: first scored 7.4 and returned. The lines below are the score
  after the changes they quote.
- Lines:
  - hook, 9. Evidence: three hooks: A "Your living room at 3 pm" over the
    fanned hand (chosen: a moment the household knows), B the hand alone,
    C "Book before June". B is tested on D2 against D1 by 3-second hold.
  - story, 9. Evidence: second 0 stuffy room; 3 thermostat high; 8 vent
    weak; 12 the turn, the technician arrives; 18 unit checked; 24 room
    cool. First frame: fan in hand; pay-off: hand at rest, same sofa.
  - message, 9. Evidence: "Book your AC check in April" is the pay-off
    line in both languages; titles and caption repeat it and add nothing.
  - brand, 9. Evidence: title T1 puts Daleel's name on frame 1 of all four
    files; uniform and van on the filmed plate; the service claim is the
    line in `video-brief` v1.
  - platform, 9. Evidence: D1 30 s Arabic master, D2 15 s Arabic with hook
    B, D3 15 s English for English readers, D4 the D2 cut; all 9:16,
    titles inside the safe zone, readable with sound off.
  - cost, 9. Evidence: the six step lines sum to the estimate of 5000000;
    each AED 1,000 of production needs 1,000 / 121.80, about 9 extra
    one-off jobs; a still was cheaper and cannot show the cool-down.
  - risk, 9. Evidence, each with owner, signal, fallback and date:
    tenant withdraws (Khalid; no release on 03-08; film the technician at
    a unit on Daleel's own premises, 03-09); a generated shot fails twice
    (`film-editor`; second call rejected; hold the filmed plate longer,
    same day). Minimum cut: D2 from the plate and titles.
- Average: 9.0
- Verdict: to sign-off

## Open items

| Item | Owner | Due |
|---|---|---|
| Tenant signs the location release | Khalid, owner | 2027-03-08 |

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `social-media-manager` | Hold four Reels and Shorts slots | 2027-03-04 |
| `account-manager` | Tell Khalid the filming day | 2027-03-04 |
