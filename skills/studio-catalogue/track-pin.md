# Studio catalogue: Track pin

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## track-pin

Use for: A label that rides a stored track over footage, such as a place name
on a moving car or a price tag on a product in the hand. It follows the track
frame by frame and hides where the track was lost.
Never for: Footage with no track made for it (run the tracker first); a track
lost inside the clip (shorten the clip or track again); labels that must stay
readable while the point leaves the frame.
Languages: en and ar.

Properties:

- `text` (text {text, lang}, required): The label, one line; it says which way
  it is read.
- `track` (text, required): The stored track as JSON: {width, height, fps,
  points: [[x, y] or null, ...]}, one point a frame, null where the track was
  lost (video-tools pinFile writes it).
- `trackFrom` (whole number, 0 to 100000, default 0): Track frame that is the
  first frame of the clip.
- `dx` (number, -1080 to 1080, default 0): Label centre right of the tracked
  point, px at 1080 wide.
- `dy` (number, -1920 to 1920, default -90): Label centre below the tracked
  point, px at 1080 wide (negative is above).
- `size` (number, 20 to 160, default 44): Text size in px at 1080 wide; a
  label wider than the safe zone is shrunk to fit it.
- `color` (colour #rrggbb, default "#ffffff"): Text and dot colour.
- `dot` (true or false, default true): Draw a dot on the tracked point.

Worked example (frames 0 to 59):

```json
{
  "id": "example",
  "component": "track-pin",
  "from": 0,
  "to": 59,
  "props": {
    "text": {
      "text": "Palm Jumeirah",
      "lang": "en"
    },
    "track": "<756 characters of path data>"
  }
}
```
