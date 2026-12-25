# What a message between agents must hold

`org/talk-content.json` is the only list: five points every message holds,
and each kind's own. `tools/lib/talk-content.mjs` turns it into the ask,
the schema and the refusals. An ask takes it in like this.

| You need | Call |
| --- | --- |
| The words that ask a seat | `askOf(kind)`, added to the task |
| The schema a door forces | `shapeOf(kind)` |
| What a reply lacks | `holes(kind, reply, { questions })` |
| Ask until it is whole | `fullAsk(ask, kind, task, opts)` |

Kinds: `task`, `work`, `question`, `answer`, `change`, `approval`,
`decision`, `disagree`, `blocked`.

- Each point is a field named by its `id`, any length. Nothing is cut.
- `change` holds `changes`, `answer` holds `answers`: one entry each.
- A decision's `changes` and an approval's `conditions` are that same list,
  never a line of text; with none, "None: " and why.
- Pass `from`, `to` (`maker`, `reader`, `manager`) and `ruled` in `opts`:
  the data says who may send which kind. After a decision no one disagrees
  upward; they ask a question.
- A field left empty, or saying only "none" or "as above", is a hole.
  "None: " followed by the reason is not.
- A hole goes back to the sender as a whole sentence, at most three
  askings. After them the message is not passed on and the talk stays open.

## For the manager's ruling and the maker's answer

- A ruling is a `decision`; what it changes is in its `changes`.
- "This is not clear to me" after a ruling is a `question`.
- A reader's no is a `change`; a maker's no is `disagree`, until a ruling.
- Work handed to the reader is `work`; a brief to a maker is `task`.

## Not held by shape

A field can be filled and still be vague. That is judged by meaning: the
receiver says, from the message alone, what it will do, point by point,
and what it cannot say is asked of the sender before any work or paid step.
This step is not built yet; it comes with the first road.
