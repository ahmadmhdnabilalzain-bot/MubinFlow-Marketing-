# Creative technology, interactive and installation

**Advice only: not a service we sell.**
The parts on motion and flash limits also bind the websites we build.

Verified: 2026-12-14

Read when the idea needs code, sensors, screens, AR or an installation.
The direction job is to choose the simplest technology that keeps the
idea true, and to price the risk. Build detail belongs to the web
developer agent; here it is direction.

## What a top practitioner holds

Technology is a means of showing one thing. A creative director asks
three questions: what is the human moment, what is the failure mode,
and what happens at the moment it breaks.

## Method 1: the human moment first

- Rule: write the interaction as a sentence a child could repeat
  ("wave and the lanterns light"). If it needs a manual, simplify.
- Starting point: one gesture, one result, under 3 seconds of delay
  [judgment].
- Trap: stacking sensors to look advanced. Every sensor is a failure
  point on a mall floor with 20,000 people.

## Method 2: pick the lightest stack

- Web AR or a plain web page beats an app: no download, one scan.
- The WebXR Device API gives browsers VR and AR sessions on supported
  devices and needs a secure (https) context [S8506]. Support differs
  by phone and browser, so state a fallback (a video or a filter).
- Rule: always ship a non-AR path that tells the same story.
- Depart when: a hero installation can afford custom hardware and an
  on-site technician for the whole run.

## Method 3: safety and access

- Flashing: nothing may flash more than three times in any one second
  unless below the general and red flash thresholds [S8502].
- Moving or looping content that starts alone, lasts over 5 seconds
  and sits beside other content needs a way to pause, stop or hide
  [S8501]. In a public installation provide a physical stop point.
- Rule: write the reduced-motion version before the full one.

## Method 4: operations

- Soft-launch 48 hours before the public day; keep a spare unit and a
  named on-site technician; write a 3-step reset card for staff.
- Plan power, network and heat: electronics in a hall at 45 C
  outdoors fail; get the venue's power and wifi facts on the day.
- Data: if the piece collects faces, voices or numbers, stop and
  follow [compliance](../../../compliance/SKILL.md) (data
  protection, consent) before any build.

## Choosing

| Brief | Fit | Not this, because |
|-------|-----|-------------------|
| Launch, scan from print | Web AR or filter | App needs a download |
| Mall hero, 2 weeks | Touch or gesture | Face tracking: consent |
| One-night event | Projection, lights | Heavy custom build |
| Educational | Simple touch screen | AR novelty without lesson |

## Worked example

Brief: Marsa Homes (invented developer) wants a sales-centre piece.
Idea: a table model that lights the district as a visitor touches a
plot; a web page shows the same on a phone. Moment: touch, light.
Failure mode: sensor drift; fallback: a tablet with the same map.
Gate: 3-second response, reduced-motion page, no personal data stored.
