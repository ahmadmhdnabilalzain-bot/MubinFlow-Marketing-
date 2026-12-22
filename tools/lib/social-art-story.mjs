// Which stories the art film can draw, and the words it takes from one.
// The arc: separate systems, the client's question carried by hand, the
// systems becoming one, the answer in the client's app, the close. Only
// the approved words are used; nothing is added and nothing reworded.

const ARC = ['systems', 'chat', 'systems', 'app', 'end'];
const MORE = /^and many more$/i;

/** True when the story is the arc this form draws. */
export function artShape(story) {
  const shows = (story?.beats ?? []).map((b) => b.show ?? {});
  if (shows.map((s) => s.kind).join() !== ARC.join()) return false;
  const [apart, chat, joined] = shows;
  const names = apart.systems?.filter((x) => !MORE.test(x.name ?? '')) ?? [];
  // rows and notes are lists: a story that says them is drawn the other way
  return !apart.one && !apart.systems?.some((x) => x.note)
    && names.length >= 2 && names.length <= 8 && chat.messages?.length === 1
    && !!joined.one && !joined.one.rows;
}

/** The film's words, from the story and the brand. */
export function artScript(story, brand) {
  const [a, b, c, d, e] = story.beats;
  const names = a.show.systems.map((x) => x.name);
  const [head, ...rest] = String(brand?.name ?? '').split(' - ');
  return {
    meet: { line: a.words, systems: names.filter((n) => !MORE.test(n)),
      more: names.find((n) => MORE.test(n)) ?? '' },
    carry: { line: b.words, who: b.show.who,
      message: b.show.messages[0].text },
    join: { line: c.words, name: c.show.one.name },
    cross: { line: d.words, title: d.show.title, steps: d.show.items },
    close: { line: e.words, brand: head,
      product: brand?.product ?? rest.join(' - '), action: e.show.action },
  };
}
