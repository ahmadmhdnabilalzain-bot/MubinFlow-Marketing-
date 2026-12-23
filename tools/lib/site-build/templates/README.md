# Page designs by trade

A design is a starting point the agents choose and change. It is never
sold and never shown to a client as a template.

One file a design, in `designs/`, rendered by the real site builder
(`build.mjs` calls `composeSite`). The form is `schema.mjs`:

| field | what it holds |
|---|---|
| id, name, idea | the design and its one idea |
| trade | a leaf id of `packages/field-library` |
| why, not | why it suits the trade in the UAE; when not to use it |
| direction | type: precision, editorial or cinematic |
| ground, palette, accent | colour, as `themeOf` takes it |
| hero | stage, split or type |
| scene | a block that draws from colours alone, with its props |
| cta, lead | the action and the opening, en and ar |
| sections | layout, optional slot markup, en and ar lines |
| css | the design's own stylesheet (the seat's CSS rules apply) |

Lines: the first is the heading, `- ` a list item, `### ` a question,
anything else a paragraph. Sample words say they are samples.

Slot markup may hold only `div`, `span`, `figure`, `aside`, `header`
with `x-` classes and the slots `{{h}}{{lead}}{{more}}{{list}}`. The
section then has the class `own`. Scenes that need a client picture
(`sdf-solid`, `env-scene`) cannot be used: a design has no pictures.

Check: `node --import tsx --test tools/site-templates.test.mjs`.
