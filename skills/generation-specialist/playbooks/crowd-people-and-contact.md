# Playbook: two to five people, contact and crowds

Verified: 2026-12-10

## Trigger

A piece shows two to five people together, people touching (a
handshake, a hug, a hand on a shoulder), a group moving, or a crowd.
Gap G17; route file `docs/benchmarks/routes/g17-*.md`. Built on
[AI characters](ai-characters-across-shots.md),
[people and consent](people-and-consent.md) and
[make a full film](make-a-full-film.md).

## Inputs

One sheet for each AI character, each with its identity id; the shot
list from the production plan; where a crowd is needed, a clip from the
client or a licensed clip with its licence row. All people are AI
characters; no real person is shown without the consent rows.

## Choosing

- One or two people in frame: the safe range.
- Three to five: only far apart enough to read, or made in two halves.
- Contact: by cuts (reach, cut, met, reaction), never one generated take.
- A crowd: the client's or a licensed clip first; generated only from far.
Near alternative: a composite of real extras; fits a hero crowd and
needs a shoot day and releases.

## Steps

1. Count the people the story needs in one frame and cut the number:
   one or two in a shot is the safe range; three to five in a shot only
   with the characters far enough apart to read; a crowd only from far.
   Done when each shot row states people in frame.
2. Contact is made by cuts, never as one generated take. For a
   handshake: shot A, a hand reaches (character one, in frame); cut on
   the movement; shot B, the hand is met (character two, close on the
   hands, or the two hands only, from a start still); then a reaction
   from each. For a hug, a hand on a shoulder or a pat: the approach,
   the cut, the reaction, the held end. Done when no shot holds more
   contact than a hand about to touch.
3. Each character in a shot is named, with their own sheet and reference
   in the references, one job each; two characters never share one
   picture of a face. Cut-away pairs are matched in light, lens and
   screen direction (the axis the plan marks).
4. A group of up to five walking: make the shot in two halves (three
   and two) with a locked still of each half and join them by a cut or
   a wipe on a foreground object, or shoot wide and far so no face
   needs to read. Check that every face is distinct and no limb merges.
5. A crowd, in this order:
   - the client's or licensed crowd clip, with titles and grade added;
   - a wide generated crowd from far, faces blurred into light, with
     the camera behind or above, short (a few seconds);
   - a crowd of generic figures rendered in Blender for far shots;
   - near cheering faces are not promised.
   For small additions to a supplied clip (a banner, a few people,
   light), use the video-edit mode of the model on the route
   ([choose the model](choose-the-model.md)).
6. Check hands, fingers, the contact point, and faces at first,
   middle and last frame of every shot. Merged limbs or a swapped face
   send the shot back to its still; it is not patched.
7. Sound carries the contact: a hand-clasp or a cheer is placed in the
   mix, in step with the cut (route `g13-*.md` in `docs/benchmarks/routes`).

## Decision points

- The brief says "five friends laughing round a table": offer three
  shots of two or three people each, cut on a laugh, and a wide with
  no faces read; say why in the note to the client.
- A sports or event crowd for a named venue: the real venue footage
  leads; a generated crowd in a real venue is a place claim too.
- A client asks for a close hug in one take: say it is cut, and offer
  the version; do not try five times on it.
- Reference accounts that show clean contact are shot real; do not
  quote them as a target for a generated take.

## Hard subjects: crowds over five, animal falls, vehicle rolls

These are physics a model gets wrong at the payoff. Plan the implied
version first; the payoff itself is not promised.

1. A crowd over five (a market, a stadium, forty people "part" in
   frame): split by depth. Three to five distinct figures near, each on
   a sheet; the mass behind as far figures in silhouette or blurred
   light; or two plates joined (a far crowd plate and a near group
   plate) by the compositor. Count faces in the plan: a shot row says
   "near 4, far mass". A model asked for forty faces repeats faces and
   shares limbs. Done when no row asks for more than five readable
   faces.
2. An animal fall (a rider and a camel, a horse): never the impact. Make
   the start (the stumble, the legs buckling) in one plate, cut to dust
   and the rider's reaction in a second, and keep the animal unhurt in
   the last frame. A fall is also a welfare matter: no shot makes an
   animal's injury the payoff. Done when the row has a cut point and
   a reaction shot.
3. A vehicle roll: the geometry of a truck changes as it turns. Show
   the approach and the crest, cut to the dust cloud and one wheel in
   sand; or have the Blender route simulate the roll and hand the
   plate to the compositor ([blender](../../blender/SKILL.md)). Done
   when no frame needs the body to rotate through the air.
4. One attempt per version: the implied version first; if the client
   wants the full payoff, one attempt as a separate row; never a third.
   Accept rows name the first, middle and last frame, limb count and
   body count, vehicle shape against the first frame.

## Output

People-in-frame counts, the cut-on-action pairs, character sheet ids,
the crowd source rows and licence rows, and the drift rows.

## Failure modes

- A contact take of one generation.
- Five faces from one prompt with no sheets.
- A crowd shown near, with faces that melt.
- A licensed crowd with no licence row.

## Effort

An hour to plan the cuts; ten minutes a shot to check. Proof PT17 is
the first test and is expected to fail at first.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
