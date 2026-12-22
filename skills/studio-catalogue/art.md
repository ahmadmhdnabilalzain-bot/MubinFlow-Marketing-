# Studio catalogue: Motion art

Generated from the families of packages/studio by `npm run gen`. Do not edit
by hand. How to write a composition is in [the catalogue](SKILL.md).

## story-art

Use for: A whole story drawn as one motion piece from a direction: a cast, a
carrier, a lock, type that acts and one camera.
Never for: Footage, people, or a list of features.
Languages: en.

Properties:

- `plan` (text, required): The film as JSON: direction, words, wordmark.

Worked example (frames 0 to 29):

```json
{
  "id": "example",
  "component": "story-art",
  "from": 0,
  "to": 29,
  "props": {
    "plan": "<1146 characters of path data>"
  }
}
```

## story-room

Use for: Large dim shapes of the cast’s colours, far behind it.
Never for: Anything to be read.
Languages: en.

Properties:

- `colours` (text, required): Hex colours, comma separated.

Worked example (frames 0 to 29):

```json
{
  "id": "example",
  "component": "story-room",
  "from": 0,
  "to": 29,
  "props": {
    "colours": "#2fd3b0"
  }
}
```
