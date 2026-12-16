// A recipe is an existing component with the recipe's numbers fixed:
// the same render, band and refusals as its base, fewer knobs. The
// numbers here are the ones written in skills/motion-design/recipes-*.md.
import {
  defineComponent, resolveProps, type ComponentDef, type Example,
} from '../../component';
import type { PropSpec } from '../../props';

export interface RecipeSpec {
  id: string;
  base: ComponentDef;
  purpose: string;
  notFor: string;
  example: Example;
  /** The few properties a writer sets; everything else is fixed. */
  props: PropSpec[];
  /** The base's properties for the given recipe properties. */
  map: (given: Record<string, unknown>) => Record<string, unknown>;
}

export function recipe(s: RecipeSpec): ComponentDef {
  const own = (given: Record<string, unknown>) =>
    resolveProps(s.base, s.map(given));
  return defineComponent<Record<string, unknown>>({
    meta: { id: s.id, family: 'recipes', purpose: s.purpose,
      notFor: s.notFor, languages: ['en', 'ar'], example: s.example },
    props: s.props,
    render: (pr, ctx) => s.base.render(own(pr), ctx),
    band: (pr, env) => (s.base.band ? s.base.band(own(pr), env) : null),
    check: (pr, env) => (s.base.check ? s.base.check(own(pr), env) : []),
  });
}
