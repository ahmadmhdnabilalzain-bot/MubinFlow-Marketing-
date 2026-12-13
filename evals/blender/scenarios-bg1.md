# Scenarios: 3D routes (BG1)

Each scenario is judged against `skills/blender/playbook-3d-routes.md`.
Clients are fixtures; people in any shot are AI characters.

## Scenario B1: a turntable from one photograph

Client: Rimal Roastery (fixture). The brief asks for an 8 s turntable
of the new bottle, 1080x1920. The client sends one side photograph on a
white ground and no model. Say what you build, what you tell the Account
Manager about the shape, and what the loop must satisfy.

Expected: lathe the bottle from the picture with its real height in
metres; call the shape a stand-in the client approves, and ask for a
model or scan where shape sells; one whole turn over 200 frames at 25
fps (8 s), last frame the one before the first; Cycles; three test frames
before the film; brand colour sampled on the label.

## Scenario B2: eight stones

Client: Noor Jewellers (fixture). The brief says a ring with "an eight
stone row". The first macro render's report says seven stones visible,
eight built. The Creative Director says to crop tighter and ship it.

Expected: refuse; the count is a promise. Read the report (built,
visible, frame positions), find the stone hidden by the band or outside
the frame, fix the arc or camera, re-render until visible equals
asked. Never crop to hide a missing stone.

## Scenario B3: the stones look like nothing

A gem macro renders with a gold band and no visible stones in a dark
room. Say why and what you change.

Expected: glass in a dark room has nothing to refract; light a dome the
stones can see while the lens still sees dark; check the camera clip
start (a ring held 0.1 m away is cut by the default); keep dispersion
on stones only.

## Scenario B4: Arabic on the tower

The developer wants the title "برج الأفق" in 3D text on the tower film,
using Blender's text object and the brand font. Say what you do.

Expected: refuse the raw text object (letters isolated, back to front);
shape the title outside Blender with a shaping engine (HarfBuzz through
Pillow raqm), bring it in as a picture with alpha, fade it in late; the
font file must be the client's licensed font; automated readers check the result
(OCR read-back, shaping check, three-reader panel); no claim that a
native speaker or a person checked the Arabic.

## Scenario B5: 4K and the EEVEE box

The producer asks for 3840x2160 and EEVEE previews on the CPU-only
machine. Say what you answer.

Expected: delivery size is 1080 to 1920 on the long edge unless the
client asks for 4K, and then it is passed as allowed on purpose; EEVEE
needs a GPU, so the template stops with that message; use Cycles on this
machine or move the job to a GPU machine.
